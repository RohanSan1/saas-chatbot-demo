import { NextRequest } from "next/server";
import { retrieveRelevantChunks } from "@/lib/knowledge";
import { buildSystemPrompt } from "@/lib/buildSystemPrompt";

// ─── Rate Limiting ─────────────────────────────────────────────────
// Dual-layer: IP-based (primary) + session-based (secondary)
// Auto-cleans expired entries every 60s to prevent memory leaks

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const ipRateMap = new Map<string, RateLimitEntry>();
const sessionRateMap = new Map<string, RateLimitEntry>();

const IP_RATE_LIMIT = 30; // 30 requests per IP per minute
const SESSION_RATE_LIMIT = 20; // 20 requests per session per minute
const RATE_WINDOW_MS = 60_000;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_MESSAGES_IN_HISTORY = 50;

// Cleanup expired entries every 60 seconds
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of ipRateMap) {
    if (now > entry.resetTime) ipRateMap.delete(key);
  }
  for (const [key, entry] of sessionRateMap) {
    if (now > entry.resetTime) sessionRateMap.delete(key);
  }
}, 60_000);

function checkRateLimit(
  map: Map<string, RateLimitEntry>,
  key: string,
  limit: number
): { allowed: boolean; retryAfterMs?: number } {
  const now = Date.now();
  const entry = map.get(key);

  if (!entry || now > entry.resetTime) {
    map.set(key, { count: 1, resetTime: now + RATE_WINDOW_MS });
    return { allowed: true };
  }

  if (entry.count >= limit) {
    return { allowed: false, retryAfterMs: entry.resetTime - now };
  }

  entry.count++;
  return { allowed: true };
}

function getClientIp(req: NextRequest): string {
  // Vercel/Next.js sets x-forwarded-for on incoming requests
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return "unknown";
}

function jsonError(message: string, status: number, extra?: Record<string, unknown>) {
  return new Response(
    JSON.stringify({ error: message, ...extra }),
    {
      status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    }
  );
}

// ─── POST Handler ──────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, sessionId } = body as {
      messages: { role: "user" | "assistant"; content: string }[];
      sessionId: string;
    };

    // ── Input validation ──
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return jsonError("Messages array is required", 400);
    }

    if (!sessionId || typeof sessionId !== "string") {
      return jsonError("sessionId is required", 400);
    }

    // Validate message structure
    for (const msg of messages) {
      if (!msg.role || !msg.content || typeof msg.content !== "string") {
        return jsonError("Invalid message format", 400);
      }
      if (msg.content.length > MAX_MESSAGE_LENGTH) {
        return jsonError(
          `Message too long. Maximum ${MAX_MESSAGE_LENGTH} characters allowed.`,
          400
        );
      }
    }

    if (messages.length > MAX_MESSAGES_IN_HISTORY) {
      return jsonError(
        `Too many messages. Maximum ${MAX_MESSAGES_IN_HISTORY} allowed.`,
        400
      );
    }

    // ── Rate limiting (IP + Session) ──
    const clientIp = getClientIp(req);

    const ipCheck = checkRateLimit(ipRateMap, clientIp, IP_RATE_LIMIT);
    if (!ipCheck.allowed) {
      return jsonError(
        "Rate limit exceeded. Please wait before sending another message.",
        429,
        { retryAfterMs: ipCheck.retryAfterMs }
      );
    }

    const sessionCheck = checkRateLimit(sessionRateMap, sessionId, SESSION_RATE_LIMIT);
    if (!sessionCheck.allowed) {
      return jsonError(
        "Session rate limit exceeded. Please wait before sending another message.",
        429,
        { retryAfterMs: sessionCheck.retryAfterMs }
      );
    }

    // ── API key check ──
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      return jsonError("Server configuration error", 500);
    }

    // ── RAG retrieval ──
    const latestMessage = messages[messages.length - 1].content;
    const chunks = retrieveRelevantChunks(latestMessage, 6);
    const systemPrompt = buildSystemPrompt(chunks);

    // ── Build NVIDIA NIM messages ──
    const nvidiaMessages = [
      { role: "system" as const, content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    ];

    // ── Call NVIDIA NIM API with streaming ──
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);

    const response = await fetch(
      "https://integrate.api.nvidia.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "meta/llama-3.1-70b-instruct",
          messages: nvidiaMessages,
          temperature: 0.1,
          max_tokens: 512,
          stream: true,
        }),
        signal: controller.signal,
      }
    );

    clearTimeout(timeout);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("NVIDIA API error:", response.status, errorText);
      return jsonError(
        "I'm having trouble connecting right now. Please try again in a moment or contact support@nexflow.io for assistance.",
        502
      );
    }

    // ── Stream the response ──
    const reader = response.body?.getReader();
    if (!reader) {
      return jsonError("Failed to read response stream", 500);
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        let buffer = "";
        let streamDone = false;

        try {
          while (!streamDone) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || !trimmed.startsWith("data: ")) continue;

              const data = trimmed.slice(6);
              if (data === "[DONE]") {
                controller.enqueue(encoder.encode("data: [DONE]\n\n"));
                streamDone = true;
                break;
              }

              try {
                const parsed = JSON.parse(data) as {
                  choices?: { delta?: { content?: string } }[];
                };
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) {
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
                  );
                }
              } catch {
                // Skip malformed JSON chunks
              }
            }
          }
        } catch (error) {
          console.error("Stream error:", error);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ content: "\n\nI encountered an error while generating a response. Please try again." })}\n\n`
            )
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return jsonError("Internal server error", 500);
  }
}
