"use client";

import { useMemo, useState } from "react";
import type { ChunkCluster } from "@/lib/knowledge-base";
import { getProjectedChunks, type RagQueryResult } from "@/lib/rag-engine";

const CLUSTER_COLORS: Record<ChunkCluster, string> = {
  "GenAI & RAG": "var(--cluster-genai)",
  "ML & Eval": "var(--cluster-ml)",
  "Backend Scale": "var(--cluster-backend)",
  Profile: "var(--cluster-profile)",
};

const CLUSTERS: Array<"All" | ChunkCluster> = ["All", "GenAI & RAG", "ML & Eval", "Backend Scale", "Profile"];

export function VectorSpace({
  ragResult,
  activeChunkId,
  onSelectChunk,
}: {
  ragResult: RagQueryResult;
  activeChunkId: string | null;
  onSelectChunk: (chunkId: string) => void;
}) {
  const [filter, setFilter] = useState<"All" | ChunkCluster>("All");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const chunks = useMemo(() => getProjectedChunks(), []);

  const scoreById = useMemo(() => {
    const map = new Map<string, { score: number; vec: number; bm25: number; rank: number; isTop: boolean }>();
    const topSet = new Set(ragResult.results.map((r) => r.chunk.id));
    for (const item of ragResult.allScored) {
      map.set(item.chunk.id, {
        score: item.rerankScore,
        vec: item.vectorScore,
        bm25: item.bm25Score,
        rank: item.finalRank,
        isTop: topSet.has(item.chunk.id),
      });
    }
    return map;
  }, [ragResult]);

  // Map normalized [-1, 1] PCA coords into SVG viewBox [0..560, 0..310]
  const W = 560;
  const H = 310;
  const padX = 48;
  const padY = 38;
  const toSvg = (x: number, y: number): [number, number] => [
    padX + ((x + 1) / 2) * (W - padX * 2),
    padY + ((1 - y) / 2) * (H - padY * 2),
  ];

  const [qx, qy] = toSvg(ragResult.queryCoords[0], ragResult.queryCoords[1]);
  const inspectId = hoveredId ?? activeChunkId;
  const inspected = chunks.find((c) => c.id === inspectId) ?? null;
  const inspectedScore = inspectId ? scoreById.get(inspectId) : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {CLUSTERS.map((cluster) => {
            const active = filter === cluster;
            return (
              <button
                key={cluster}
                type="button"
                onClick={() => setFilter(cluster)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] transition ${
                  active
                    ? "border-foreground/30 bg-foreground/10 text-foreground"
                    : "border-line text-mute hover:border-line-strong hover:text-foreground"
                }`}
              >
                {cluster !== "All" && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: CLUSTER_COLORS[cluster] }}
                  />
                )}
                {cluster}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[11px] text-dim">
          PCA-2D · {chunks.length} chunks
        </span>
      </div>

      <div className="relative min-w-0 overflow-hidden rounded-2xl border border-line bg-background/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="aspect-[560/310] w-full select-none"
          role="img"
          aria-label="2D PCA projection of portfolio knowledge chunks and active query vector"
        >
          {/* Coordinate axes */}
          <line x1={padX} y1={H / 2} x2={W - padX} y2={H / 2} stroke="var(--line)" strokeDasharray="3 5" />
          <line x1={W / 2} y1={padY} x2={W / 2} y2={H - padY} stroke="var(--line)" strokeDasharray="3 5" />
          <text x={W - padX} y={H / 2 - 8} textAnchor="end" fill="var(--mute)" fontSize="11.5" fontFamily="var(--font-mono)">
            PC1 →
          </text>
          <text x={W / 2 + 8} y={padY - 12} fill="var(--mute)" fontSize="11.5" fontFamily="var(--font-mono)">
            PC2 ↑
          </text>

          {/* Dashed similarity rays from live query vector to Top-K retrieved chunks */}
          {ragResult.results.map((item, idx) => {
            const chunk = chunks.find((c) => c.id === item.chunk.id);
            if (!chunk) return null;
            if (filter !== "All" && chunk.cluster !== filter) return null;
            const [cx, cy] = toSvg(chunk.x, chunk.y);
            const isHighlighted = chunk.id === inspectId || idx === 0;
            return (
              <line
                key={`ray-${chunk.id}`}
                x1={qx}
                y1={qy}
                x2={cx}
                y2={cy}
                stroke="var(--accent)"
                strokeOpacity={isHighlighted ? 0.85 : 0.35}
                strokeWidth={isHighlighted ? 1.8 : 1.1}
                strokeDasharray="4 4"
              />
            );
          })}

          {/* Knowledge chunk nodes — Top-K show crisp numeric rank badges to prevent label overlap */}
          {chunks.map((chunk) => {
            const [cx, cy] = toSvg(chunk.x, chunk.y);
            const meta = scoreById.get(chunk.id);
            const dimmed = filter !== "All" && chunk.cluster !== filter;
            const isTop = Boolean(meta?.isTop);
            const isSelected = chunk.id === inspectId;
            const color = CLUSTER_COLORS[chunk.cluster];

            return (
              <g
                key={chunk.id}
                className="cursor-pointer transition-opacity duration-200"
                style={{ opacity: dimmed ? 0.14 : isTop || isSelected ? 1 : 0.6 }}
                onMouseEnter={() => setHoveredId(chunk.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectChunk(chunk.id)}
              >
                {isTop ? (
                  <>
                    {isSelected && (
                      <circle cx={cx} cy={cy} r={16} fill="var(--accent)" fillOpacity={0.16} />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 12 : 10}
                      fill={isSelected ? "var(--accent)" : "var(--surface)"}
                      stroke="var(--accent)"
                      strokeWidth={isSelected ? 2.2 : 1.7}
                    />
                    <text
                      x={cx}
                      y={cy + 3.8}
                      textAnchor="middle"
                      fill={isSelected ? "var(--accent-fg)" : "var(--accent)"}
                      fontSize="11"
                      fontWeight={700}
                      fontFamily="var(--font-mono)"
                    >
                      {meta?.rank}
                    </text>
                  </>
                ) : (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 7.5 : 4.8}
                    fill={isSelected ? "var(--accent)" : color}
                    stroke="var(--bg)"
                    strokeWidth={1.5}
                  />
                )}
              </g>
            );
          })}

          {/* Live query beacon */}
          <g>
            <circle cx={qx} cy={qy} r={18} fill="var(--accent)" fillOpacity={0.14} />
            <circle cx={qx} cy={qy} r={7.5} fill="var(--accent)" stroke="var(--bg)" strokeWidth={2} />
            <rect
              x={qx - 25}
              y={qy + 12}
              width={50}
              height={17}
              rx={5}
              fill="var(--surface)"
              stroke="var(--accent)"
              strokeOpacity={0.65}
            />
            <text
              x={qx}
              y={qy + 24}
              textAnchor="middle"
              fill="var(--accent)"
              fontSize="10.5"
              fontWeight={700}
              fontFamily="var(--font-mono)"
            >
              QUERY
            </text>
          </g>
        </svg>

        {/* Collision-free Top-K legend strip */}
        <div className="flex flex-wrap gap-1.5 border-t border-line bg-background/50 px-3 py-2">
          {ragResult.results.map((item) => {
            const active = item.chunk.id === inspectId;
            return (
              <button
                key={item.chunk.id}
                type="button"
                onMouseEnter={() => setHoveredId(item.chunk.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectChunk(item.chunk.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[10px] transition ${
                  active
                    ? "border-accent/60 bg-accent-soft text-accent"
                    : "border-line bg-surface text-mute hover:border-line-strong hover:text-foreground"
                }`}
              >
                <span className="font-bold">#{item.finalRank}</span>
                <span className="max-w-[140px] truncate font-sans text-[11px]">{item.chunk.title}</span>
                <span className="text-dim tabular-nums">cos {item.vectorScore.toFixed(2)}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom inspector bar */}
        <div className="border-t border-line bg-surface px-4 py-3 text-xs">
          {inspected ? (
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: CLUSTER_COLORS[inspected.cluster] }}
                  />
                  <span className="font-medium text-foreground">{inspected.title}</span>
                  <span className="font-mono text-[10px] text-dim">{inspected.sourceLabel}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-mute">
                  {inspected.text}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {inspected.topTerms.slice(0, 5).map((term) => (
                    <span
                      key={term}
                      className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-dim"
                    >
                      {term}
                    </span>
                  ))}
                </div>
              </div>
              {inspectedScore && (
                <div className="flex shrink-0 flex-col items-end gap-0.5 font-mono text-[11px] tabular-nums">
                  <span className="text-accent">Rank #{inspectedScore.rank}</span>
                  <span className="text-mute">cos {inspectedScore.vec.toFixed(3)}</span>
                  <span className="text-dim">bm25 {inspectedScore.bm25.toFixed(2)}</span>
                </div>
              )}
            </div>
          ) : (
            <p className="font-mono text-[11px] text-dim">
              Hover or click any vector node or pill above to inspect its TF-IDF neighborhood.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
