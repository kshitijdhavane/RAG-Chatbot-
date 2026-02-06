import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import type { Message } from "../types/rag";
import SourcesList from "./sourcesList";

export default function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";

  return (
    <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start" }}>
      <Paper
        sx={{
          p: 1.5,
          maxWidth: "85%",
          bgcolor: isUser ? "primary.main" : "#FFFFFF",
          color: isUser ? "white" : "text.primary",
          borderRadius: 3
        }}
      >
        <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
          {msg.content}
        </Typography>

        {!isUser && msg.sources && msg.sources.length > 0 && (
          <SourcesList sources={msg.sources} />
        )}
      </Paper>
    </div>
  );
}
