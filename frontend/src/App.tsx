import { useMemo, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  TextField,
  CircularProgress,
  Divider,
  Chip,
  Stack,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import ProgressTracker from "./components/ProgressTracker";
import type { ProcessStep } from "./components/ProgressTracker";

type BackendSource = {
  text?: string;
  meta?: {
    file_name?: string;
    file_type?: string;
    page?: number;
    reference?: string;
    chunk_id?: string;
  };
  distance?: number;
};

type ChatTurn = {
  question: string;
  answer: string;
  sources: { file_name: string; page: number }[];
};

export default function App() {
  const API_BASE = useMemo(
    () => import.meta.env.VITE_API_BASE ?? "http://localhost:8000",
    []
  );

  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>("");
  const [processStep, setProcessStep] = useState<ProcessStep>("idle");
  const [processMessage, setProcessMessage] = useState<string>("");

  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);

  const [chat, setChat] = useState<ChatTurn[]>([]);

  function clearChat() {
    setChat([]);
  }

  function normalizeSources(sources: BackendSource[]): { file_name: string; page: number }[] {
    // Return unique (file_name, page) only
    const seen = new Set<string>();
    const out: { file_name: string; page: number }[] = [];

    for (const s of sources || []) {
      const fileName = s?.meta?.file_name ?? "HR Policy";
      const page = typeof s?.meta?.page === "number" ? s.meta.page : 1;
      const key = `${fileName}::${page}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push({ file_name: fileName, page });
      }
    }
    return out;
  }

  async function handleUpload() {
    if (files.length === 0) return;

    setUploading(true);
    setUploadStatus("");

    try {
      const form = new FormData();
      for (const f of files) form.append("files", f);

      setProcessStep("uploading");
      setProcessMessage("Sending files to server...");

      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        body: form,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail ?? "Upload failed");

      setProcessStep("chunking");
      setProcessMessage("Breaking documents into chunks...");
      
      setTimeout(() => {
        setProcessStep("indexing");
        setProcessMessage("Storing in ChromaDB...");
      }, 500);

      const uploaded = data?.uploaded ?? [];
      const okCount = uploaded.filter((x: any) => x.status === "ok").length;

      setTimeout(() => {
        setProcessStep("ready");
        setProcessMessage("Complete! Ask your questions.");
      }, 1500);

      setUploadStatus(`Uploaded ${okCount}/${uploaded.length} documents successfully.`);
    } catch (e: any) {
      setUploadStatus(`Upload error: ${e.message ?? String(e)}`);
      setProcessStep("idle");
    } finally {
      setUploading(false);
    }
  }

  async function handleAsk() {
    const q = question.trim();
    if (!q) return;

    setAsking(true);
    setProcessStep("querying");
    setProcessMessage("Searching for relevant information...");

    try {
      const res = await fetch(`${API_BASE}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });

      setProcessStep("generating");
      setProcessMessage("Generating response with AI...");

      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail ?? "Query failed");

      const ans: string = data?.answer ?? "";
      const srcs = normalizeSources(Array.isArray(data?.sources) ? data.sources : []);

      setChat((prev) => [...prev, { question: q, answer: ans, sources: srcs }]);
      setQuestion("");
    } catch (e: any) {
      setChat((prev) => [
        ...prev,
        { question: q, answer: `Query error: ${e.message ?? String(e)}`, sources: [] },
      ]);
    } finally {
      setAsking(false);
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Tata Technologies HR Policy Chatbot
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Document-constrained RAG assistant (PDF/DOCX) with source references.
      </Typography>

      {/* Progress Tracker */}
      <ProgressTracker step={processStep} message={processMessage} />

      {/* Upload */}
      <Paper sx={{ p: 2, mt: 3, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Upload HR Policy Document
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Supported formats: PDF, DOCX
        </Typography>

        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
          <Button variant="outlined" component="label">
            Choose Files
            <input
              hidden
              type="file"
              multiple
              accept="application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />
          </Button>

          <Button variant="contained" onClick={handleUpload} disabled={files.length === 0 || uploading}>
            {uploading ? <CircularProgress size={20} /> : "UPLOAD"}
          </Button>
        </Stack>

        {files.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {files.map((f) => (
                <Chip key={f.name} label={f.name} />
              ))}
            </Stack>
          </Box>
        )}

        {uploadStatus && (
          <Typography sx={{ mt: 2 }} variant="body2">
            {uploadStatus}
          </Typography>
        )}
      </Paper>

      {/* Chat */}
      <Paper sx={{ p: 2, mt: 3, borderRadius: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" fontWeight={700}>
            Chat
          </Typography>

          <Button variant="outlined" onClick={clearChat}>
            CLEAR CHAT
          </Button>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box display="flex" gap={2} alignItems="center">
          <TextField
            fullWidth
            label="Your question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAsk();
            }}
          />
          <Button variant="contained" onClick={handleAsk} disabled={asking}>
            {asking ? <CircularProgress size={20} /> : "ASK"}
          </Button>
        </Box>

        {chat.length === 0 ? (
          <Typography sx={{ mt: 2 }} variant="body2" color="text.secondary">
            Upload a policy document, then ask a question like “What is the leave policy?”
          </Typography>
        ) : (
          <Box sx={{ mt: 3 }}>
            {chat.map((turn, idx) => (
              <Paper key={idx} variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight={800}>
                  Q:
                </Typography>
                <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
                  {turn.question}
                </Typography>

                <Divider sx={{ my: 1.5 }} />

                <Typography variant="subtitle2" fontWeight={800}>
                  A:
                </Typography>
                <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
                  {turn.answer}
                </Typography>

                <Divider sx={{ my: 1.5 }} />

                <Typography variant="subtitle2" fontWeight={800}>
                  Sources:
                </Typography>

                {turn.sources.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    —
                  </Typography>
                ) : (
                  <List dense>
                    {turn.sources.map((s, i) => (
                      <ListItem key={`${s.file_name}-${s.page}-${i}`} disableGutters>
                        <ListItemText primary={`${s.file_name} (page ${s.page})`} />
                      </ListItem>
                    ))}
                  </List>
                )}
              </Paper>
            ))}
          </Box>
        )}
      </Paper>
    </Container>
  );
}
