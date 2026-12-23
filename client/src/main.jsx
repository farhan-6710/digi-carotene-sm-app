import { createRoot } from "react-dom/client";

import App from "@/app/App";
import "@/lib/axios";
import { BRAND } from "@/constants/shared/brand";
import { removeOldLogin } from "@/lib/session";

import "./index.css";

removeOldLogin();

// index.html has the long title for search engines and link previews. In the app a tab is short
document.title = BRAND.name;

createRoot(document.getElementById("root")).render(<App />);
