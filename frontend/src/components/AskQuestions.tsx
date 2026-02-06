import React from "react";
import { ask } from "../api/ragApi";
import Sources from "./sourcesList";
import type { QueryResponse } from "../types/rag";

export default function AskQuestion() {
  const [q, setQ] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [res, setRes] = React.useState<QueryResponse | null>(null);
  const [err, setErr] = React.useState("");

  const onAsk = async () => {
    const question = q.trim();
    if (!question) return;

    setLoading(true);
    setErr("");
    setRes(null);

    try {
      const out = await ask(question);
      setRes(out);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter") onAsk();
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={styles.row}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask from uploaded PDFs (e.g., What is the objective?)"
          style={styles.input}
        />
        <button
          onClick={onAsk}
          disabled={loading}
          style={{
            ...styles.primaryBtn,
            opacity: loading ? 0.6 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Searching…" : "Ask"}
        </button>
      </div>

      {err && <div style={styles.error}>{err}</div>}

      {res && (
        <div style={styles.resultCard}>
          <div style={styles.resultHead}>
            <h4 style={{ margin: 0 }}>Answer</h4>
            <span style={styles.smallHint}>
              Retrieved evidence shown below
            </span>
          </div>

          <div style={styles.answer}>{res.answer}</div>
          <Sources sources={res.sources} />
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  row: { display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" },
  input: {
    flex: 1,
    minWidth: 260,
    padding: "12px 14px",
    borderRadius: 14,
    border: "1px solid #e5e7eb",
    background: "#fff",
    outline: "none",
  },
  primaryBtn: {
    padding: "12px 16px",
    borderRadius: 14,
    border: "1px solid #111827",
    background: "#111827",
    color: "white",
    fontWeight: 600,
  },
  error: {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid #fecaca",
    background: "#fff1f2",
    color: "#9f1239",
  },
  resultCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 14,
    background: "#fff",
  },
  resultHead: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  smallHint: { fontSize: 12, opacity: 0.7 },
  answer: {
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 12,
    background: "#fbfbfb",
    lineHeight: 1.6,
  },
};
