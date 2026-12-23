import { createRoot } from "react-dom/client";

import App from "@/app/App";
import "@/lib/axios";
import { removeOldLogin } from "@/lib/session";

import "./index.css";

removeOldLogin();

createRoot(document.getElementById("root")).render(<App />);
