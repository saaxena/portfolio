import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#070809",
          color: "#f0ede6",
          padding: 80,
        }}
      >
        <div style={{ fontSize: 24, letterSpacing: 6, textTransform: "uppercase", color: "#949aa4" }}>
          Interactive AI / RAG Portfolio
        </div>
        <div style={{ fontSize: 78, fontWeight: 700, marginTop: 18 }}>{site.name}</div>
        <div style={{ fontSize: 34, color: "#c9f23d", marginTop: 12 }}>{site.title}</div>
        <div style={{ fontSize: 24, color: "#949aa4", marginTop: 28, maxWidth: 920 }}>
          Hybrid RAG · BM25 + Vector RRF · JD Fit Analyzer · Rank 13 Radiology · GoPulse Go API
        </div>
      </div>
    ),
    size
  );
}
