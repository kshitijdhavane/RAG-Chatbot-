import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";

export type ProcessStep = "idle" | "uploading" | "chunking" | "indexing" | "ready" | "querying" | "generating" | "complete";

interface ProgressTrackerProps {
  step: ProcessStep;
  message?: string;
}

export default function ProgressTracker({ step, message }: ProgressTrackerProps) {
  const steps = [
    { id: "uploading", label: "Uploading PDF", icon: "📄" },
    { id: "chunking", label: "Creating Chunks", icon: "✂️" },
    { id: "indexing", label: "Indexing in ChromaDB", icon: "🗄️" },
    { id: "ready", label: "Ready for Questions", icon: "✅" },
    { id: "querying", label: "Retrieving Context", icon: "🔍" },
    { id: "generating", label: "Generating Answer", icon: "🤖" },
  ];

  const getStepStatus = (stepId: string) => {
    const stepsOrder = ["uploading", "chunking", "indexing", "ready", "querying", "generating"];
    const currentIndex = stepsOrder.indexOf(step);
    const stepIndex = stepsOrder.indexOf(stepId);

    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex && step !== "idle") return "active";
    return "pending";
  };

  return (
    <Paper sx={{ p: 3, mb: 2, bgcolor: "#f9fafb", border: "1px solid #e5e7eb" }}>
      <Typography variant="h6" fontWeight={700} gutterBottom>
        Process Timeline
      </Typography>

      <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", overflowX: "auto", pb: 1 }}>
        {steps.map((s, idx) => {
          const status = getStepStatus(s.id);
          const isActive = status === "active";
          const isCompleted = status === "completed";

          return (
            <Box key={s.id} sx={{ display: "flex", alignItems: "center", gap: 0.5, minWidth: "fit-content" }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 0.5,
                  p: 1,
                  borderRadius: 1,
                  bgcolor: isActive ? "#dbeafe" : isCompleted ? "#dcfce7" : "#f3f4f6",
                  border: isActive ? "1px solid #0ea5e9" : "1px solid #e5e7eb",
                  minWidth: 80,
                }}
              >
                <Box sx={{ fontSize: 20 }}>
                  {isActive && <CircularProgress size={20} />}
                  {isCompleted && <span style={{ color: "#22c55e", fontSize: 20 }}>✓</span>}
                  {status === "pending" && <span style={{ color: "#9ca3af", fontSize: 16 }}>○</span>}
                </Box>

                <Typography
                  variant="caption"
                  fontWeight={isActive ? 700 : 600}
                  sx={{
                    color: isActive ? "#0369a1" : "inherit",
                    textAlign: "center",
                    fontSize: "0.7rem",
                  }}
                >
                  {s.label}
                </Typography>

                <Box sx={{ fontSize: 14 }}>{s.icon}</Box>
              </Box>

              {idx < steps.length - 1 && (
                <Box
                  sx={{
                    width: 20,
                    height: 2,
                    bgcolor: isCompleted ? "#22c55e" : "#d1d5db",
                    mx: 0.5,
                  }}
                />
              )}
            </Box>
          );
        })}
      </Box>

      {step === "complete" && (
        <Typography
          variant="body2"
          sx={{
            mt: 2,
            p: 1.5,
            bgcolor: "#dcfce7",
            borderRadius: 1,
            color: "#166534",
            fontWeight: 600,
          }}
        >
          ✨ Process complete! Ready to answer questions.
        </Typography>
      )}

      {step === "idle" && (
        <Typography
          variant="body2"
          sx={{ mt: 2, p: 1.5, bgcolor: "#fef3c7", borderRadius: 1, color: "#92400e" }}
        >
          Upload a PDF to get started →
        </Typography>
      )}
    </Paper>
  );
}
