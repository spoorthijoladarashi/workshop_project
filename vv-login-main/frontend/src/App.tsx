import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthPage } from "./AuthPage";
import { DashboardPage } from "./DashboardPage";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
