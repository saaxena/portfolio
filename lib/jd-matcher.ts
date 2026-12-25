import { KNOWLEDGE_CHUNKS } from "@/lib/knowledge-base";
import { cosineBetweenTexts } from "@/lib/rag-engine";

export type SkillCategory = "GenAI & RAG" | "Backend & APIs" | "Data & Vectors" | "ML & Eval" | "Languages & Cloud";

type CanonicalSkill = {
  label: string;
  category: SkillCategory;
  aliases: string[];
  evidence: string;
  sectionId: string;
};

const ADARSH_SKILLS: CanonicalSkill[] = [
  // GenAI & RAG
  { label: "RAG", category: "GenAI & RAG", aliases: ["rag", "retrieval-augmented generation", "retrieval augmented", "hybrid retrieval", "hybrid search"], evidence: "Fincorp India production RAG pipelines & Document Intelligence Platform", sectionId: "document-intelligence" },
  { label: "LangChain", category: "GenAI & RAG", aliases: ["langchain"], evidence: "Production RAG at Fincorp India + 2026 LangChain certification", sectionId: "work" },
  { label: "LangGraph", category: "GenAI & RAG", aliases: ["langgraph", "stateful agent", "agent graph"], evidence: "LLM workflow orchestration & stateful agents at Fincorp India", sectionId: "work" },
  { label: "Agentic AI", category: "GenAI & RAG", aliases: ["agentic", "ai agents", "autonomous agents", "multi-agent", "tool calling", "function calling"], evidence: "Agentic AI, tool calling & workflow automation stack", sectionId: "skills" },
  { label: "Embeddings", category: "GenAI & RAG", aliases: ["embedding", "embeddings", "semantic search", "dense retrieval"], evidence: "Embeddings + semantic matching across RAG & FAQ-DETECT", sectionId: "faq-detect" },
  { label: "Reranking", category: "GenAI & RAG", aliases: ["reranking", "reranker", "cross-encoder"], evidence: "Hybrid search + reranking pipelines at Fincorp & Doc Intelligence", sectionId: "document-intelligence" },
  { label: "Prompt Engineering", category: "GenAI & RAG", aliases: ["prompt engineering", "few-shot", "structured output", "structured generation", "json schema"], evidence: "Natoe.ai Rank 13 few-shot structured JSON edit pipeline", sectionId: "radiology-report-generation" },
  { label: "OpenAI / Claude / Gemini", category: "GenAI & RAG", aliases: ["openai", "gpt", "claude", "anthropic", "gemini"], evidence: "Shipped Gemini pipelines in Radiology & FAQ-DETECT; multi-provider stack", sectionId: "skills" },
  { label: "Hugging Face", category: "GenAI & RAG", aliases: ["hugging face", "huggingface", "transformers"], evidence: "Hugging Face tooling & 2026 LangChain/HF certification", sectionId: "education" },

  // Backend & APIs
  { label: "FastAPI", category: "Backend & APIs", aliases: ["fastapi"], evidence: "Production Python REST APIs & Document Intelligence backend", sectionId: "document-intelligence" },
  { label: "Node.js", category: "Backend & APIs", aliases: ["node.js", "nodejs", "node js"], evidence: "Fincorp India APIs & FAQ-DETECT backend", sectionId: "work" },
  { label: "Express.js", category: "Backend & APIs", aliases: ["express", "express.js", "expressjs"], evidence: "Production REST APIs & FAQ-DETECT webhook server", sectionId: "faq-detect" },
  { label: "Go (Golang)", category: "Backend & APIs", aliases: ["go", "golang", "net/http", "goroutines"], evidence: "GoPulse zero-dependency Go 1.24 API & 1M RPS/user traffic lab", sectionId: "gopulse-go-api" },
  { label: "React", category: "Backend & APIs", aliases: ["react", "next.js", "nextjs", "frontend"], evidence: "FAQ-DETECT UI, Neon Grid, Twitter Card & Next.js portfolio", sectionId: "labs" },
  { label: "REST APIs", category: "Backend & APIs", aliases: ["rest api", "rest apis", "restful", "webhooks", "microservices"], evidence: "1.5+ yrs designing scalable production REST APIs & webhooks", sectionId: "work" },
  { label: "JWT & RBAC", category: "Backend & APIs", aliases: ["jwt", "rbac", "auth", "authentication", "authorization", "oauth"], evidence: "Production JWT auth & RBAC access control at Fincorp India", sectionId: "work" },
  { label: "High Throughput & Concurrency", category: "Backend & APIs", aliases: ["high throughput", "high-throughput", "low latency", "caching", "scale", "scalability", "concurrency", "rate limiting", "benchmarking"], evidence: "GoPulse (6.28M in-proc ops/s, 0 allocs/op, 64-shard map & 429 limiter)", sectionId: "gopulse-go-api" },

  // Data & Vectors
  { label: "PostgreSQL", category: "Data & Vectors", aliases: ["postgres", "postgresql", "sql database", "rdbms"], evidence: "Production relational DB & pgvector at Fincorp India", sectionId: "work" },
  { label: "Redis", category: "Data & Vectors", aliases: ["redis", "redis cluster", "in-memory cache"], evidence: "Production caching & low-latency APIs at Fincorp India", sectionId: "work" },
  { label: "Pinecone", category: "Data & Vectors", aliases: ["pinecone"], evidence: "Production vector search in Fincorp India RAG pipelines", sectionId: "work" },
  { label: "FAISS", category: "Data & Vectors", aliases: ["faiss"], evidence: "Fast local vector indexing in Doc Intelligence & RAG", sectionId: "document-intelligence" },
  { label: "pgvector", category: "Data & Vectors", aliases: ["pgvector", "postgres vector"], evidence: "Hybrid relational + vector retrieval on PostgreSQL", sectionId: "document-intelligence" },
  { label: "MongoDB", category: "Data & Vectors", aliases: ["mongodb", "mongo", "nosql"], evidence: "Listed core NoSQL data store in stack", sectionId: "skills" },

  // ML & Eval
  { label: "NLP", category: "ML & Eval", aliases: ["nlp", "natural language processing", "text extraction", "summarization"], evidence: "Contract extraction, summarization & radiology dictation parsing", sectionId: "document-intelligence" },
  { label: "Model Evaluation", category: "ML & Eval", aliases: ["eval", "evals", "evaluation", "benchmark", "holdout", "testing", "pytest", "unit test"], evidence: "Cut holdout RES 0.65 → 0.21 (-68%) with 41 pytest unit tests", sectionId: "radiology-report-generation" },
  { label: "OCR & Doc Ingestion", category: "ML & Eval", aliases: ["ocr", "pdf", "docx", "document parsing", "chunking", "ingestion"], evidence: "End-to-end PDF/DOCX OCR, chunking & citation pipeline", sectionId: "document-intelligence" },
  { label: "scikit-learn & XGBoost", category: "ML & Eval", aliases: ["scikit-learn", "sklearn", "xgboost", "gradient boosting", "supervised learning", "classical ml"], evidence: "Core ML & supervised modeling toolkit + 2026 ML cert", sectionId: "skills" },
  { label: "Neural Networks", category: "ML & Eval", aliases: ["neural network", "neural networks", "deep learning"], evidence: "Core ML capabilities in Adarsh's portfolio stack", sectionId: "skills" },

  // Languages & Cloud
  { label: "Python", category: "Languages & Cloud", aliases: ["python", "py"], evidence: "Primary AI/ML & FastAPI backend language", sectionId: "skills" },
  { label: "TypeScript", category: "Languages & Cloud", aliases: ["typescript", "ts"], evidence: "Primary backend/frontend language at Fincorp India & live apps", sectionId: "skills" },
  { label: "JavaScript", category: "Languages & Cloud", aliases: ["javascript", "js"], evidence: "Production Node.js & React ecosystems", sectionId: "skills" },
  { label: "SQL", category: "Languages & Cloud", aliases: ["sql", "queries"], evidence: "Relational schemas & production PostgreSQL querying", sectionId: "work" },
  { label: "C++", category: "Languages & Cloud", aliases: ["c++", "cpp"], evidence: "Core programming language listed in skill groups", sectionId: "skills" },
  { label: "Docker", category: "Languages & Cloud", aliases: ["docker", "container", "containers", "containerized"], evidence: "Containerized production deployments at Fincorp India", sectionId: "work" },
  { label: "AWS", category: "Languages & Cloud", aliases: ["aws", "amazon web services", "cloud"], evidence: "Production cloud deployments at Fincorp India", sectionId: "work" },
];

const EXTERNAL_GAPS: Array<{ label: string; regex: RegExp; note: string }> = [
  { label: "Kubernetes", regex: /\b(kubernetes|k8s)\b/i, note: "Not listed (uses Docker & multi-listener Linux scaling today)" },
  { label: "PyTorch / Fine-tuning", regex: /\b(pytorch|fine-?tun|lora|qlora|peft)\b/i, note: "Focus is on RAG, prompting & evals rather than GPU training" },
  { label: "Kafka / Event Streaming", regex: /\b(kafka|rabbitmq|pulsar)\b/i, note: "Not listed (uses Redis & webhooks)" },
  { label: "Terraform / IaC", regex: /\b(terraform|pulumi|cloudformation)\b/i, note: "Infrastructure-as-Code not explicitly listed" },
  { label: "GraphQL / gRPC", regex: /\b(graphql|grpc)\b/i, note: "Focus is on high-throughput REST APIs & SSE" },
  { label: "Rust / Java", regex: /\b(rust|java|spring boot)\b/i, note: "Core languages are Python, Go, TypeScript, JS, C++ & SQL" },
  { label: "5+ yrs Seniority", regex: /\b([5-9]|1[0-9])\+\s*years\b/i, note: "1.5+ years shipped experience (high-velocity early-career)" },
  { label: "Milvus / Qdrant / Weaviate", regex: /\b(milvus|qdrant|weaviate|chroma)\b/i, note: "Uses Pinecone, FAISS & pgvector (concepts transfer directly)" },
  { label: "GCP / Azure", regex: /\b(gcp|google cloud|azure)\b/i, note: "Cloud deployment experience listed on AWS + Docker" },
  { label: "LLMOps / Tracing", regex: /\b(langsmith|langfuse|arize|mlflow|weights & biases|wandb)\b/i, note: "Custom eval harnesses & pytest; worth confirming tracing tool preference" },
];

export type MatchResult = {
  overallScore: number;
  semanticScore: number;
  coverageScore: number;
  verdict: "Strong Match" | "High Potential" | "Partial Match" | "Stretch Role";
  matchedSkills: CanonicalSkill[];
  gaps: Array<{ label: string; note: string }>;
  categories: Array<{
    category: SkillCategory;
    matched: number;
    requested: number;
    pct: number;
  }>;
  recruiterBrief: string;
  detectedKeywordsCount: number;
};

export const SAMPLE_JDS: Array<{ id: string; label: string; companyStyle: string; text: string }> = [
  {
    id: "genai-rag",
    label: "GenAI / RAG Engineer",
    companyStyle: "AI Startup",
    text: `We are hiring a Generative AI Engineer to build production RAG pipelines and agentic workflows.
Requirements:
- Strong Python and FastAPI experience shipping production REST APIs
- Hands-on experience with LangChain, LangGraph, embeddings, hybrid search, and reranking
- Vector databases: Pinecone, pgvector, or FAISS
- Prompt engineering, structured JSON output generation, and model evaluation with pytest
- Experience integrating OpenAI, Claude, or Gemini APIs
- Familiarity with Docker, AWS, PostgreSQL, and Redis
- Nice to have: Langfuse or LangSmith tracing`,
  },
  {
    id: "applied-llm",
    label: "Applied LLM Engineer",
    companyStyle: "Enterprise AI",
    text: `Looking for an Applied LLM Engineer to automate document intelligence and enterprise QA workflows.
Must-have skills:
- OCR, PDF/DOCX ingestion, semantic chunking, RAG with inline citations
- NLP extraction, summarization, and hallucination reduction / evaluation benchmarks
- Python, FastAPI, PostgreSQL, pgvector, FAISS, Hugging Face
- Strong SQL and JWT/RBAC security practices for multi-tenant SaaS
- Bonus: experience with fine-tuning (LoRA / PyTorch) and Kubernetes`,
  },
  {
    id: "fde-backend",
    label: "Forward Deployed Engineer",
    companyStyle: "Scale-up",
    text: `Join as a Forward Deployed Engineer building customer-facing AI systems and ultra-low-latency APIs.
You will work with:
- TypeScript, Node.js, Express.js, Go, or Python backend services
- React frontends for internal demos and rapid customer prototypes
- High-throughput API architecture, concurrency, benchmarking, and caching
- Production LLM applications, webhooks, tool calling, and RAG pipelines
- Docker, AWS deployments, and direct evaluation with customer metrics
- Bonus: Kafka or Kubernetes experience`,
  },
];

function containsAlias(textLower: string, alias: string): boolean {
  const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(^|[^a-z0-9+#])${escaped}($|[^a-z0-9+#])`, "i");
  return pattern.test(textLower);
}

const PORTFOLIO_BLOB = KNOWLEDGE_CHUNKS.map((c) => `${c.title} ${c.tags.join(" ")} ${c.text}`).join(" ");

export function analyzeJobDescription(jdText: string): MatchResult {
  const cleaned = jdText.trim();
  const lower = cleaned.toLowerCase();

  const matchedSkills = ADARSH_SKILLS.filter((skill) =>
    skill.aliases.some((alias) => containsAlias(lower, alias))
  );

  const gaps = EXTERNAL_GAPS.filter((g) => g.regex.test(cleaned)).map(({ label, note }) => ({
    label,
    note,
  }));

  const categoriesOrder: SkillCategory[] = [
    "GenAI & RAG",
    "Backend & APIs",
    "Data & Vectors",
    "ML & Eval",
    "Languages & Cloud",
  ];

  const categories = categoriesOrder.map((category) => {
    const matchedInCat = matchedSkills.filter((s) => s.category === category).length;
    // Estimate requested count in category realistically based on matched + relevant gaps
    const gapBoost = gaps.filter((g) => {
      if (category === "Languages & Cloud") return /Kubernetes|Rust \/ Java|Terraform|GCP/.test(g.label);
      if (category === "Data & Vectors") return /Milvus|Kafka/.test(g.label);
      if (category === "ML & Eval") return /PyTorch|LLMOps/.test(g.label);
      if (category === "Backend & APIs") return /GraphQL/.test(g.label);
      return false;
    }).length;
    const requested = matchedInCat + gapBoost;
    const pct = requested === 0 ? 0 : Math.round((matchedInCat / requested) * 100);
    return { category, matched: matchedInCat, requested, pct };
  });

  const semanticRaw = cosineBetweenTexts(cleaned, PORTFOLIO_BLOB);
  // Normalize typical cross-document TF-IDF cosine (0.08–0.48) into intuitive 0–100 scale
  const semanticScore = Math.max(18, Math.min(96, Math.round(28 + semanticRaw * 165)));

  const totalReq = matchedSkills.length + gaps.length;
  const coverageScore = totalReq > 0 ? Math.round((matchedSkills.length / totalReq) * 100) : Math.round(semanticScore * 0.7);

  // Honest weighted blend
  const overallScore = Math.max(
    18,
    Math.min(95, Math.round(coverageScore * 0.68 + semanticScore * 0.32 - (gaps.some((g) => g.label.includes("5+ yrs")) ? 6 : 0)))
  );

  const verdict: MatchResult["verdict"] =
    overallScore >= 82
      ? "Strong Match"
      : overallScore >= 68
        ? "High Potential"
        : overallScore >= 50
          ? "Partial Match"
          : "Stretch Role";

  const topMatched = matchedSkills.slice(0, 6).map((s) => s.label).join(", ");
  const gapSummary =
    gaps.length > 0
      ? `Items to probe in interview: ${gaps.slice(0, 3).map((g) => g.label).join(", ")}.`
      : "No major stack gaps detected against the pasted requirements.";

  const recruiterBrief = [
    `CANDIDATE BRIEF — Adarsh Mohan (Backend & Generative AI Engineer)`,
    `Fit Assessment: ${overallScore}% (${verdict}) · Semantic similarity: ${semanticScore}%`,
    `Matched Evidence (${matchedSkills.length}): ${topMatched || "General backend & GenAI overlap"}`,
    `Proof Points: Rank 13 Natoe.ai Kaggle Radiology challenge (-68% RES, 41 pytest tests) · GoPulse Go 1.24 API & 1M RPS/user traffic lab (6.28M in-proc ops/s, 0 allocs/op) · 1.5+ yrs Fincorp India shipping FastAPI, Node.js & production RAG.`,
    gapSummary,
    `Contact: adarshsaxenaa@outlook.com · +91 70707 20606 · github.com/saaxena`,
  ].join("\n");

  return {
    overallScore,
    semanticScore,
    coverageScore,
    verdict,
    matchedSkills,
    gaps,
    categories,
    recruiterBrief,
    detectedKeywordsCount: matchedSkills.length + gaps.length,
  };
}
