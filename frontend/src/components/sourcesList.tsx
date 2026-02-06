import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import type { Source } from "../types/rag";

export default function SourcesList({ sources }: { sources: Source[] }) {
  return (
    <div style={{ marginTop: 10 }}>
      <Divider sx={{ mb: 1 }} />
      <Typography variant="caption" sx={{ opacity: 0.8 }}>
        Sources
      </Typography>

      <div style={{ display: "grid", gap: 6, marginTop: 6 }}>
        {sources.map((s) => (
          <div key={s.meta.chunk_id} style={{ fontSize: 12, opacity: 0.9 }}>
            • {s.meta.reference}
          </div>
        ))}
      </div>
    </div>
  );
}
