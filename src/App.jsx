import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import Landing from "./pages/landing/Landing";
import ExpenseTrackerApp from "./pages/expense-tracker/ExpenseTrackerApp";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/app/*" element={<ExpenseTrackerApp />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
