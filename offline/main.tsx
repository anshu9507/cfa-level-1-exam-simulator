import { createRoot } from "react-dom/client";
import ExamApp from "../components/ExamApp";

const root = document.getElementById("root");
if (!root) throw new Error("Missing app container.");

createRoot(root).render(<ExamApp />);
