import React from "react";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import { uploadDocument } from "../api/ragApi";
import type { UploadResponse } from "../types/rag";

export default function UploadPanel() {
  const [file, setFile] = React.useState<File | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [status, setStatus] = React.useState("");
  const [info, setInfo] = React.useState<UploadResponse | null>(null);

  const onUpload = async () => {
    if (!file) return;
    setBusy(true);
    setStatus("Uploading and indexing…");
    setInfo(null);

    try {
      const res = await uploadDocument(file);
      setInfo(res);
      setStatus("Indexed successfully ✅");
    } catch (e: any) {
      setStatus(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" fontWeight={700}>
        Upload HR Policy Document
      </Typography>
      <Typography variant="body2" sx={{ opacity: 0.75, mt: 0.5, mb: 1.5 }}>
        Supported formats: PDF, DOCX
      </Typography>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems="center">
        <input
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />

        <Button variant="contained" onClick={onUpload} disabled={!file || busy}>
          {busy ? "Indexing…" : "Upload"}
        </Button>

        {file && <Chip color="secondary" label={file.name} />}
      </Stack>

      {status && (
        <Typography variant="body2" sx={{ mt: 1.5 }}>
          {status}
        </Typography>
      )}

      {info && (
        <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: "wrap" }}>
          <Chip label={`Type: ${info.file_type}`} />
          <Chip label={`Pages: ${info.pages}`} />
          <Chip label={`Chunks: ${info.chunks_indexed}`} />
        </Stack>
      )}
    </Paper>
  );
}
