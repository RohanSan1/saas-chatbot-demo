# NexFlow — SaaS Chatbot Demo

> **NexFlow** is a fictional B2B SaaS company specializing in workflow automation and team productivity. This project is a fully functional demo featuring an AI-powered chatbot grounded in a structured knowledge base using Retrieval-Augmented Generation (RAG).

**Tagline:** *"Automate your ops, accelerate your growth."*

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│  Browser (Next.js 14 App Router)                        │
│  ┌──────────────┐  ┌──────────────────────────────────┐ │
│  │ Landing Page  │  │ ChatWidget (floating, streaming) │ │
│  └──────────────┘  └────────────┬─────────────────────┘ │
└─────────────────────────────────┼───────────────────────┘
                                  │ POST /api/chat
                                  ▼
┌─────────────────────────────────────────────────────────┐
│  Chat API Route (app/api/chat/route.ts)                 │
│  ┌────────────────┐  ┌────────────────────────────────┐ │
│  │  Rate Limiter   │→ │  RAG Retrieval (in-memory)     │ │
│  │  (20/min/sess)  │  │  TF-IDF + keyword + bigram     │ │
│  └────────────────┘  └────────────┬───────────────────┘ │
│                                   ▼                     │
│  ┌────────────────────────────────────────────────────┐ │
│  │  buildSystemPrompt() → strict grounded prompt      │ │
│  └────────────────────────┬───────────────────────────┘ │
│                           ▼                             │
│  ┌────────────────────────────────────────────────────┐ │
│  │  NVIDIA NIM API (streaming)                        │ │
│  │  Model: nvidia/llama-3.1-nemotron-70b-instruct     │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### How the Chatbot Stays Grounded

1. **Knowledge Base** — All answers come from three JSON files: `business-knowledge.json`, `company-info.json`, and `faqs.json`. The chatbot has no access to external information.
2. **RAG Pipeline** — On every user message, the system retrieves the top 6 most relevant knowledge chunks using TF-IDF-style keyword overlap, explicit keyword matching, and bigram phrase detection.
3. **Strict System Prompt** — The system prompt explicitly instructs the LLM to *only* answer from the provided context. If the answer isn't in the context, it responds with a fallback message directing users to support.
4. **Low Temperature** — Temperature is set to 0.1 to minimize hallucination and keep responses deterministic.
5. **No Off-Topic Answers** — The system prompt forbids answering questions unrelated to NexFlow.

---

## Project Structure

```
saas-chatbot-demo/
├── app/
│   ├── layout.tsx              # Root layout with ChatWidget
│   ├── page.tsx                # Landing page (hero, features, pricing, FAQ)
│   ├── globals.css             # Global styles + Tailwind + animations
│   └── api/
│       └── chat/
│           └── route.ts        # Chat API with NVIDIA NIM streaming
├── components/
│   ├── ChatWidget.tsx          # Floating chat bubble + panel
│   ├── ChatMessage.tsx         # Message with markdown rendering
│   └── TypingIndicator.tsx     # Animated typing dots
├── lib/
│   ├── knowledge.ts            # Knowledge loader + RAG retrieval
│   └── buildSystemPrompt.ts    # Strict system prompt builder
├── data/
│   ├── business-knowledge.json # Products, plans, modules, services
│   ├── company-info.json       # Company overview, team, security
│   └── faqs.json               # 20 general FAQs
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
├── postcss.config.js
├── vercel.json
└── .env.example
```

---

## Local Development

1. **Clone the repo:**
   ```bash
   git clone https://github.com/Rohan5commit/saas-chatbot-demo.git
   cd saas-chatbot-demo
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up your environment:**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and add your NVIDIA NIM API key:
   ```
   NVIDIA_API_KEY=nvapi-your-key-here
   ```

4. **Run the dev server:**
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) and click the chat bubble in the bottom-right corner.

---

## Vercel Deployment

1. **Push to GitHub** (if not already):
   ```bash
   git add -A
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Import to Vercel:**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import the `saas-chatbot-demo` repository
   - Vercel will auto-detect Next.js

3. **Add environment variable:**
   - Go to **Project Settings → Environment Variables**
   - Add: `NVIDIA_API_KEY` = `nvapi-your-key-here`
   - Make sure it's available for **Production**, **Preview**, and **Development**

4. **Deploy:**
   - Click **Deploy** — Vercel will build and deploy automatically
   - The chatbot will work immediately after the env variable is set

---

## Adding Your Knowledge Base

To customize the chatbot for your own business:

1. Edit the JSON files in `data/`:
   - `business-knowledge.json` — Products, plans, features, FAQs
   - `company-info.json` — Company details, team, contact
   - `faqs.json` — General FAQs

2. The RAG pipeline will automatically pick up changes on the next request (files are loaded at module level).

3. Each knowledge chunk should include:
   - Clear, self-contained information
   - Relevant keywords for retrieval
   - Structured content (descriptions, features, FAQs, limitations)

---

## Tech Stack

- **Framework:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS
- **AI:** NVIDIA NIM API (`nvidia/llama-3.1-nemotron-70b-instruct`)
- **RAG:** In-memory TF-IDF-style retrieval (no external vector DB)
- **Markdown:** react-markdown + remark-gfm
- **Deployment:** Vercel

---

## Security Notes

- API key is stored as an environment variable, never in code
- Rate limiting: 20 requests per session per minute
- The chatbot cannot access any information outside the knowledge base
- All user input is treated as untrusted

---

## License

This is a demo project. NexFlow is a fictional company created for demonstration purposes.
