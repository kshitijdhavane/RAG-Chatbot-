import type React from "react";
import UploadPdf from "../components/UploadPdf";
import AskQuestions from "../components/AskQuestions";

export default function Home() {
  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>HR POLICY CHATBOT</h1>
          <p style={styles.subtitle}>
            Ask questions about your HR policies and procedures.
          </p>
        </div>

        <div style={styles.badgeRow}>
          <span style={styles.badge}>PDF Ingestion</span>
          <span style={styles.badge}>Vector Search</span>
          <span style={styles.badge}>Citations</span>
        </div>
      </header>

      <div style={styles.grid}>
        <section style={styles.card}>
          <h3 style={styles.cardTitle}>Upload Document</h3>
          <UploadPdf />
        </section>

        <section style={styles.card}>
          <h3 style={styles.cardTitle}>Ask Questions</h3>
          <AskQuestions />
        </section>
      </div>

      <footer style={styles.footer}>
        <span style={{ opacity: 0.7 }}>
          Tip: Upload first → then ask. Check “Sources” for page-level proof.
        </span>
      </footer>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: "28px 18px",
    background:
      "radial-gradient(1200px 600px at 20% 0%, #f4f7ff 0%, #ffffff 55%, #ffffff 100%)",
    fontFamily:
      "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
    color: "#111827",
  },
  header: {
    maxWidth: 1100,
    margin: "0 auto 18px auto",
    padding: "18px 18px",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    background: "rgba(255,255,255,0.85)",
    backdropFilter: "blur(6px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    flexWrap: "wrap",
    boxShadow: "0 10px 30px rgba(17,24,39,0.06)",
  },
  title: { margin: 0, fontSize: 28, letterSpacing: -0.4 },
  subtitle: { margin: "6px 0 0 0", opacity: 0.75, lineHeight: 1.4 },
  badgeRow: { display: "flex", gap: 8, flexWrap: "wrap" },
  badge: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #e5e7eb",
    background: "#fff",
    boxShadow: "0 6px 18px rgba(17,24,39,0.06)",
  },
  grid: {
    maxWidth: 1100,
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: 16,
  },
  card: {
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    background: "rgba(255,255,255,0.9)",
    padding: 18,
    boxShadow: "0 10px 30px rgba(17,24,39,0.06)",
  },
  cardTitle: { margin: 0, fontSize: 16, letterSpacing: -0.2 },
  footer: {
    maxWidth: 1100,
    margin: "16px auto 0 auto",
    padding: "10px 6px",
    fontSize: 12,
  },
};
