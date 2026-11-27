import { createRoot } from "react-dom/client";
import AppRoutes from "./routes/AppRoutes";
import { ThemeProvider } from "./context/ThemeProvider";
import ToastProvider from "./components/common/toast/ToastProvider";
import "./index.css";
import { AuthProvider } from "./context/AuthContextProvider";

createRoot(document.getElementById("root")).render(
  <ThemeProvider>
    <ToastProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ToastProvider>
  </ThemeProvider>,
);
