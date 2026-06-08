import businessKnowledge from "@/data/business-knowledge.json";
import companyInfo from "@/data/company-info.json";
import faqs from "@/data/faqs.json";

export interface KnowledgeChunk {
  id: string;
  source: string;
  category: string;
  title: string;
  content: string;
  keywords: string[];
}

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "shall", "can", "need", "dare", "ought",
  "used", "to", "of", "in", "for", "on", "with", "at", "by", "from",
  "as", "into", "through", "during", "before", "after", "above", "below",
  "between", "out", "off", "over", "under", "again", "further", "then",
  "once", "here", "there", "when", "where", "why", "how", "all", "each",
  "every", "both", "few", "more", "most", "other", "some", "such", "no",
  "nor", "not", "only", "own", "same", "so", "than", "too", "very",
  "just", "because", "but", "and", "or", "if", "while", "about", "up",
  "it", "its", "i", "me", "my", "we", "our", "you", "your", "he", "him",
  "his", "she", "her", "they", "them", "their", "what", "which", "who",
  "this", "that", "these", "those", "am", "s", "t", "don", "doesn",
  "didn", "won", "wouldn", "couldn", "shouldn", "isn", "aren", "wasn",
  "weren", "hasn", "haven", "hadn", "ll", "ve", "re", "d", "m",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function buildChunks(): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = [];

  // Process subscription plans
  for (const plan of businessKnowledge.products.subscriptionPlans) {
    chunks.push({
      id: plan.id,
      source: "business-knowledge",
      category: "subscription-plan",
      title: `${plan.name} Plan`,
      content: [
        `${plan.name} Plan: ${plan.description}`,
        `Price: $${plan.price.monthly}/month or $${plan.price.annual}/year per seat.`,
        `Key features: ${plan.keyFeatures.join("; ")}.`,
        `Use cases: ${plan.useCases.join("; ")}.`,
        `Limitations: ${plan.limitations.join("; ")}.`,
        `Support: ${plan.supportChannels.join(", ")} with ${plan.supportResponseTime} response time.`,
        `SLA: ${plan.sla}.`,
      ].join(" "),
      keywords: [
        plan.name.toLowerCase(),
        "plan", "pricing", "price", "subscription", "tier",
        ...plan.keyFeatures.flatMap((f) => tokenize(f)),
      ],
    });
  }

  // Process core modules
  for (const mod of businessKnowledge.products.coreModules) {
    chunks.push({
      id: mod.id,
      source: "business-knowledge",
      category: "core-module",
      title: mod.name,
      content: [
        `${mod.name}: ${mod.description}`,
        `Key features: ${mod.keyFeatures.join("; ")}.`,
        `Use cases: ${mod.useCases.join("; ")}.`,
        `Known limitations: ${mod.knownLimitations.join("; ")}.`,
        `Integrations: ${mod.integrations.join(", ")}.`,
      ].join(" "),
      keywords: [
        ...mod.name.toLowerCase().split(/\s+/),
        "module", "feature", "tool",
        ...mod.keyFeatures.flatMap((f) => tokenize(f)),
      ],
    });

    // Module FAQs
    for (const faq of mod.faqs) {
      chunks.push({
        id: `${mod.id}-faq-${tokenize(faq.question).slice(0, 3).join("-")}`,
        source: "business-knowledge",
        category: "module-faq",
        title: `${mod.name} FAQ`,
        content: `Q: ${faq.question} A: ${faq.answer}`,
        keywords: [...tokenize(faq.question), ...tokenize(faq.answer)],
      });
    }

    // Competitor comparison
    const compEntries = Object.entries(mod.competitorComparison);
    if (compEntries.length > 0) {
      chunks.push({
        id: `${mod.id}-comparison`,
        source: "business-knowledge",
        category: "comparison",
        title: `${mod.name} vs Competitors`,
        content: compEntries.map(([, v]) => v).join(" "),
        keywords: [
          ...mod.name.toLowerCase().split(/\s+/),
          "vs", "versus", "competitor", "alternative", "comparison", "better", "difference",
          ...compEntries.flatMap(([, v]) => tokenize(v)),
        ],
      });
    }
  }

  // Process professional services
  for (const svc of businessKnowledge.products.professionalServices) {
    const priceStr =
      typeof svc.pricing === "object"
        ? Object.entries(svc.pricing)
            .filter(([k]) => k !== "currency" && k !== "type")
            .map(([k, v]) => `${k}: $${v}`)
            .join(", ")
        : String(svc.pricing);

    chunks.push({
      id: svc.id,
      source: "business-knowledge",
      category: "professional-service",
      title: svc.name,
      content: [
        `${svc.name}: ${svc.description}`,
        `Pricing: ${priceStr} (${svc.pricing.type}).`,
        `Timeline: ${svc.timeline}.`,
        `Deliverables: ${svc.deliverables.join("; ")}.`,
        `Key features: ${svc.keyFeatures.join("; ")}.`,
        `Use cases: ${svc.useCases.join("; ")}.`,
        `Limitations: ${svc.knownLimitations.join("; ")}.`,
      ].join(" "),
      keywords: [
        ...svc.name.toLowerCase().split(/\s+/),
        "service", "onboarding", "professional", "setup", "implementation",
        ...svc.deliverables.flatMap((d) => tokenize(d)),
      ],
    });

    // Service FAQs
    for (const faq of svc.faqs) {
      chunks.push({
        id: `${svc.id}-faq-${tokenize(faq.question).slice(0, 3).join("-")}`,
        source: "business-knowledge",
        category: "service-faq",
        title: `${svc.name} FAQ`,
        content: `Q: ${faq.question} A: ${faq.answer}`,
        keywords: [...tokenize(faq.question), ...tokenize(faq.answer)],
      });
    }
  }

  // Company info
  const co = companyInfo.company;
  chunks.push({
    id: "company-overview",
    source: "company-info",
    category: "company",
    title: "NexFlow Company Overview",
    content: [
      `NexFlow is a ${co.industry.toLowerCase()} company founded in ${co.founded}, headquartered in ${co.headquarters}.`,
      `Tagline: "${co.tagline}"`,
      `Team size: ${co.teamSize}. Customers: ${co.customers}. Offices: ${co.offices.join(", ")}.`,
      `Mission: ${co.mission}`,
      `Founding story: ${co.foundingStory}`,
    ].join(" "),
    keywords: [
      "company", "about", "nexflow", "founded", "headquarters", "team", "mission", "story", "who",
      ...tokenize(co.foundingStory),
    ],
  });

  // Company values
  chunks.push({
    id: "company-values",
    source: "company-info",
    category: "company",
    title: "NexFlow Values",
    content: co.values.map((v) => `${v.title}: ${v.description}`).join(" "),
    keywords: ["values", "culture", "principles", ...co.values.flatMap((v) => tokenize(v.title))],
  });

  // Leadership
  chunks.push({
    id: "company-leadership",
    source: "company-info",
    category: "company",
    title: "NexFlow Leadership Team",
    content: co.leadership
      .map((l) => `${l.name}, ${l.role}: ${l.bio}`)
      .join(" "),
    keywords: [
      "leadership", "team", "ceo", "cto", "founder", "management",
      ...co.leadership.flatMap((l) => tokenize(l.name)),
    ],
  });

  // Security
  chunks.push({
    id: "company-security",
    source: "company-info",
    category: "security",
    title: "NexFlow Security & Compliance",
    content: [
      `Certifications: ${co.security.certifications.join(", ")}.`,
      `Data encryption: ${co.security.dataEncryption}.`,
      `Data residency: ${co.security.dataResidency}.`,
      `Penetration testing: ${co.security.penetrationTesting}.`,
      `Bug bounty: ${co.security.bugBounty}.`,
    ].join(" "),
    keywords: [
      "security", "compliance", "soc2", "iso", "gdpr", "hipaa", "encryption", "penetration",
      "certification", "audit", "bug", "bounty",
      ...co.security.certifications.flatMap((c) => tokenize(c)),
    ],
  });

  // Contact
  chunks.push({
    id: "company-contact",
    source: "company-info",
    category: "contact",
    title: "NexFlow Contact Information",
    content: [
      `Support: ${co.contact.support}. Sales: ${co.contact.sales}.`,
      `Phone: ${co.contact.phone}. Address: ${co.contact.address}.`,
      `Careers: ${co.contact.careers}. Press: ${co.contact.press}.`,
    ].join(" "),
    keywords: [
      "contact", "email", "phone", "address", "support", "sales", "careers", "reach", "help",
    ],
  });

  // General FAQs
  for (const faq of faqs.faqs) {
    chunks.push({
      id: faq.id,
      source: "faqs",
      category: faq.category.toLowerCase().replace(/\s+/g, "-"),
      title: `FAQ: ${faq.question}`,
      content: `Q: ${faq.question} A: ${faq.answer}`,
      keywords: [
        ...tokenize(faq.question),
        ...tokenize(faq.answer),
        faq.category.toLowerCase(),
      ],
    });
  }

  return chunks;
}

const allChunks: KnowledgeChunk[] = buildChunks();

export function getAllChunks(): KnowledgeChunk[] {
  return allChunks;
}

export function retrieveRelevantChunks(
  query: string,
  topK: number = 6
): KnowledgeChunk[] {
  const queryTokens = tokenize(query);
  const querySet = new Set(queryTokens);

  // Build TF counts for query
  const queryTf = new Map<string, number>();
  for (const t of queryTokens) {
    queryTf.set(t, (queryTf.get(t) ?? 0) + 1);
  }

  const scored: { chunk: KnowledgeChunk; score: number }[] = [];

  for (const chunk of allChunks) {
    let score = 0;

    // Keyword overlap score (TF-IDF-style)
    const chunkTokens = tokenize(chunk.content);
    const chunkTf = new Map<string, number>();
    for (const t of chunkTokens) {
      chunkTf.set(t, (chunkTf.get(t) ?? 0) + 1);
    }

    // TF-IDF dot product
    for (const [term, qtf] of Array.from(queryTf.entries())) {
      const ctf = chunkTf.get(term);
      if (ctf) {
        // Simple TF: log(1 + count) to dampen frequency
        const qScore = Math.log(1 + qtf);
        const cScore = Math.log(1 + ctf);
        score += qScore * cScore;
      }
    }

    // Keyword field boost (explicit keywords list)
    for (const qToken of queryTokens) {
      if (chunk.keywords.includes(qToken)) {
        score += 2.0;
      }
    }

    // Title match boost
    const titleTokens = tokenize(chunk.title);
    for (const qToken of queryTokens) {
      if (titleTokens.includes(qToken)) {
        score += 3.0;
      }
    }

    // Exact phrase boost (bigrams)
    const queryBigrams: string[] = [];
    for (let i = 0; i < queryTokens.length - 1; i++) {
      queryBigrams.push(`${queryTokens[i]} ${queryTokens[i + 1]}`);
    }
    const contentLower = chunk.content.toLowerCase();
    for (const bigram of queryBigrams) {
      if (contentLower.includes(bigram)) {
        score += 4.0;
      }
    }

    if (score > 0) {
      scored.push({ chunk, score });
    }
  }

  // Sort by score descending
  scored.sort((a, b) => b.score - a.score);

  // Return top-K, deduplicated by id
  const seen = new Set<string>();
  const results: KnowledgeChunk[] = [];
  for (const { chunk } of scored) {
    if (!seen.has(chunk.id)) {
      seen.add(chunk.id);
      results.push(chunk);
      if (results.length >= topK) break;
    }
  }

  return results;
}
