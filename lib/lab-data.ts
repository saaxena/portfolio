export type RadiologyCase = {
  id: string;
  label: string;
  dictation: string;
  template: Record<string, string>;
  naiveRewrite: Record<string, string>;
  deltaPatch: Record<string, string>;
  naiveRes: string;
  patchedRes: string;
  note: string;
};

export const RADIOLOGY_CASES: RadiologyCase[] = [
  {
    id: "cardiomegaly",
    label: "Cardiomegaly & small effusion",
    dictation:
      "Heart size is mildly enlarged. Small bilateral pleural effusions, slightly greater on the left. No pneumothorax.",
    template: {
      lungs: "The lungs are clear without focal consolidation, mass, or edema.",
      pleura: "No pleural effusion or pneumothorax.",
      heart: "Cardiac silhouette is normal in size and contour.",
      mediastinum: "Mediastinal and hilar contours are unremarkable.",
      bones: "No acute osseous abnormality.",
      impression: "No acute cardiopulmonary process.",
    },
    naiveRewrite: {
      lungs: "Lungs remain clear bilaterally without consolidation or infiltrate.",
      pleura: "Small bilateral pleural effusions, left slightly larger than right. No pneumothorax.",
      heart: "Mildly enlarged heart.",
      mediastinum: "Mediastinum is normal.",
      bones: "Visualized bony structures are intact.",
      impression: "Mild cardiomegaly and small bilateral pleural effusions.",
    },
    deltaPatch: {
      lungs: "The lungs are clear without focal consolidation, mass, or edema.",
      pleura: "Small bilateral pleural effusions, slightly greater on the left. No pneumothorax.",
      heart: "Heart size is mildly enlarged.",
      mediastinum: "Mediastinal and hilar contours are unremarkable.",
      bones: "No acute osseous abnormality.",
      impression: "Mild cardiomegaly with small bilateral pleural effusions, left greater than right.",
    },
    naiveRes: "0.68",
    patchedRes: "0.19",
    note: "Naive rewrite needlessly paraphrases lungs, mediastinum, and bones — inflating edit distance. Template-patch guarantees 3 untouched fields stay byte-for-byte identical.",
  },
  {
    id: "clear-followup",
    label: "Normal follow-up",
    dictation:
      "Interval resolution of prior right lower lobe infiltrate. Otherwise unchanged normal chest.",
    template: {
      lungs: "The lungs are clear without focal consolidation, mass, or edema.",
      pleura: "No pleural effusion or pneumothorax.",
      heart: "Cardiac silhouette is normal in size and contour.",
      mediastinum: "Mediastinal and hilar contours are unremarkable.",
      bones: "No acute osseous abnormality.",
      impression: "No acute cardiopulmonary process.",
    },
    naiveRewrite: {
      lungs: "Previously seen right lower lobe infiltrate has resolved. Clear lungs otherwise.",
      pleura: "No effusion or pneumothorax seen.",
      heart: "Heart size is within normal limits.",
      mediastinum: "Unremarkable mediastinum and hila.",
      bones: "Osseous structures are unremarkable.",
      impression: "Resolved right lower lobe infiltrate; normal chest radiograph.",
    },
    deltaPatch: {
      lungs: "The lungs are clear without focal consolidation, mass, or edema.",
      pleura: "No pleural effusion or pneumothorax.",
      heart: "Cardiac silhouette is normal in size and contour.",
      mediastinum: "Mediastinal and hilar contours are unremarkable.",
      bones: "No acute osseous abnormality.",
      impression: "Interval resolution of prior right lower lobe infiltrate; no acute cardiopulmonary process.",
    },
    naiveRes: "0.62",
    patchedRes: "0.16",
    note: "5 of 6 template fields are locked byte-for-byte while only the impression records the interval resolution.",
  },
  {
    id: "lobe-opacity",
    label: "Left lower lobe opacity",
    dictation:
      "Patchy left lower lobe airspace opacity concerning for pneumonia. Cardiac and pleural contours stable.",
    template: {
      lungs: "The lungs are clear without focal consolidation, mass, or edema.",
      pleura: "No pleural effusion or pneumothorax.",
      heart: "Cardiac silhouette is normal in size and contour.",
      mediastinum: "Mediastinal and hilar contours are unremarkable.",
      bones: "No acute osseous abnormality.",
      impression: "No acute cardiopulmonary process.",
    },
    naiveRewrite: {
      lungs: "There is a patchy airspace opacity in the left lower lobe suspicious for infection.",
      pleura: "No acute pleural abnormality detected.",
      heart: "Stable normal heart contour.",
      mediastinum: "Normal mediastinal silhouette.",
      bones: "No fracture or destructive bone lesion.",
      impression: "Left lower lobe opacity concerning for pneumonia.",
    },
    deltaPatch: {
      lungs: "Patchy left lower lobe airspace opacity concerning for pneumonia.",
      pleura: "No pleural effusion or pneumothorax.",
      heart: "Cardiac silhouette is normal in size and contour.",
      mediastinum: "Mediastinal and hilar contours are unremarkable.",
      bones: "No acute osseous abnormality.",
      impression: "Patchy left lower lobe airspace opacity concerning for pneumonia.",
    },
    naiveRes: "0.65",
    patchedRes: "0.21",
    note: "Matches Adarsh's benchmark pattern: exact clinical phrasing preserved on modified keys, zero drift on negative findings.",
  },
];

export const DOC_INTEL_SAMPLE = `Section 4.2 — Retrieval & SLA Obligations. The Provider shall expose REST endpoints over TLS 1.3 supporting hybrid lexical and dense vector search with p99 latency under 180 ms for indexes up to 5 million embedded document chunks. Each generated answer must include verbatim inline citations referencing the source page ID and character span offset.
Section 5.1 — Data Retention & Access Control. All tenant documents processed via OCR are encrypted at rest and scoped by Role-Based Access Control (RBAC) policies enforced via short-lived JWT tokens. Raw uploads are purged from staging buffers within 15 minutes of vector ingestion unless audit retention is explicitly enabled.
Section 6.4 — Evaluation Gate. Before any prompt template or reranker model update reaches production, automated regression suites must pass holdout faithfulness >= 0.90 and zero critical schema-validation failures across 40+ unit tests.`;

export function dynamicChunkText(text: string, chunkSize: number, overlap: number): Array<{ id: number; text: string; tokens: number; overlapWithPrev: number }> {
  const words = text.split(/\s+/).filter(Boolean);
  const step = Math.max(8, chunkSize - overlap);
  const chunks: Array<{ id: number; text: string; tokens: number; overlapWithPrev: number }> = [];
  for (let i = 0; i < words.length; i += step) {
    const slice = words.slice(i, i + chunkSize);
    if (slice.length < 6 && chunks.length > 0) break;
    chunks.push({
      id: chunks.length + 1,
      text: slice.join(" "),
      tokens: Math.round(slice.length * 1.3),
      overlapWithPrev: chunks.length === 0 ? 0 : Math.min(overlap, slice.length),
    });
    if (i + chunkSize >= words.length) break;
  }
  return chunks;
}

export const FAQ_KNOWLEDGE = [
  {
    q: "How do I reset my API webhook secret?",
    a: "Rotate your webhook signing key under Settings → Integrations → Webhooks. Old keys remain valid for 15 minutes for zero-downtime rollover.",
  },
  {
    q: "Does the bot support semantic matching beyond keywords?",
    a: "Yes. Incoming issues and messages are embedded and matched against configured FAQs using cosine similarity before falling back to Gemini synthesis.",
  },
  {
    q: "How are automated replies approved by maintainers?",
    a: "Draft answers enter a moderation queue with confidence score and cited FAQ link. Maintainers approve, edit, or dismiss in one click.",
  },
];

export const ARCHITECTURE_STAGES = [
  {
    id: "ingest",
    index: "01",
    label: "Ingest & Chunk",
    hint: "OCR + semantic windows",
    metric: "15% overlap",
    description: "Documents and domain records pass through normalization, OCR where needed, and overlapping window chunking tagged with section metadata.",
    snippet: `chunk = split_with_overlap(\n  text=normalize_ocr(doc),\n  size=512, overlap=76,\n  metadata={"section", "year"}\n)`,
  },
  {
    id: "retrieve",
    index: "02",
    label: "Dual Retrieve",
    hint: "BM25 + vector cosine",
    metric: "Hybrid K=10",
    description: "Exact keywords (IDs, versions, names) are caught by sparse BM25 while conceptual paraphrases are captured by vector cosine similarity.",
    snippet: `lex = bm25.top_k(query, k=10)\nvec = vector_index.cosine(embed(query), k=10)\ncandidates = rrf_fuse(lex, vec, k=40)`,
  },
  {
    id: "rerank",
    index: "03",
    label: "Fuse & Rerank",
    hint: "RRF + cross-score",
    metric: "Top-K=4",
    description: "Reciprocal Rank Fusion promotes chunks agreed on by both retrievers. A reranker boosts exact phrases, title/tag overlap, and intent alignment.",
    snippet: `score = (w_lex / (k + r_bm25))\n      + (w_vec / (k + r_vec))\n      + cross_encoder_boost(q, doc)`,
  },
  {
    id: "ground",
    index: "04",
    label: "Ground & Verify",
    hint: "delta edits + citations",
    metric: "−68% RES",
    description: "Outputs are constrained to code-verified patches or cited extractive spans so untouched fields stay byte-for-byte intact and claims trace to sources.",
    snippet: `patched = apply_json_delta(\n  template=normal_report,\n  edits=validated_llm_diff\n) # untouched fields byte-exact`,
  },
];
