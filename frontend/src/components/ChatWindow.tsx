import React from "react";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import { ask } from "../api/ragApi";
import type { Message } from "../types/rag";
import MessageBubble from "./MessageBubble";

function uid() {
  return Math.random().toString(16).slice(2);
}

function typeEffect(fullText: string, onUpdate: (t: string) => void, speed = 15) {
  let i = 0;
  const timer = setInterval(() => {
    i += 1;
    onUpdate(fullText.slice(0, i));
    if (i >= fullText.length) clearInterval(timer);
  }, speed);
  return () => clearInterval(timer);
}

export default function ChatWindow() {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [q, setQ] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    // auto-scroll to bottom
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const clearChat = () => setMessages([]);

  const send = async () => {
    const question = q.trim();
    if (!question || loading) return;

    setQ("");
    const userMsg: Message = { id: uid(), role: "user", content: question };
    setMessages((m) => [...m, userMsg]);
    setLoading(true);

    try {
      const res = await ask(question);

      const botId = uid();
      setMessages((m) => [...m, { id: botId, role: "bot", content: "", sources: res.sources }]);

      // typing animation
      let cleanup: (() => void) | null = null;
      cleanup = typeEffect(res.answer, (txt) => {
        setMessages((m) =>
          m.map((x) => (x.id === botId ? { ...x, content: txt } : x))
        );
      });

      // safety: stop typing if component rerenders
      setTimeout(() => cleanup?.(), 10000);
    } catch (e: any) {
      setMessages((m) => [
        ...m,
        { id: uid(), role: "bot", content: `Error: ${e.message}` }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h6" fontWeight={700}>
          Chat
        </Typography>

        <Button variant="outlined" onClick={clearChat}>
          Clear Chat
        </Button>
      </Stack>

      <Divider sx={{ my: 1.5 }} />

      <div
        ref={containerRef}
        style={{
          height: 360,
          overflowY: "auto",
          paddingRight: 6,
          display: "flex",
          flexDirection: "column",
          gap: 10
        }}
      >
        {messages.length === 0 && (
          <Typography variant="body2" sx={{ opacity: 0.7 }}>
            Upload a policy document, then ask a question like “What is the leave policy?”
          </Typography>
        )}

        {messages.map((m) => (
          <MessageBubble key={m.id} msg={m} />
        ))}
      </div>

      <Divider sx={{ my: 1.5 }} />

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
        <TextField
          fullWidth
          label="Ask from HR policies"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") send();
          }}
        />

        <Button variant="contained" onClick={send} disabled={loading}>
          {loading ? "Thinking…" : "Send"}
        </Button>
      </Stack>
    </Paper>
  );
}
