import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: { main: "#0B3D91" },   // company-blue style
    secondary: { main: "#00A389" }, // accent
    background: { default: "#F6F8FC" }
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial"
  }
});
