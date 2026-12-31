import { createRoot } from "react-dom/client";

import App from "@/app/App";
import "@/lib/axios";
import { BRAND } from "@brand";
import { removeOldLogin } from "@/lib/session";
import { isDesktopApp } from "@/utils/shared/platform";

import "./index.css";

removeOldLogin();

// Only the desktop app: finish signing in with Google when the browser sends the person back
if (isDesktopApp()) void import("@/utils/auth/desktopSignIn").then(({ listenForSignInLinks }) => listenForSignInLinks());

// index.html has the long title for search engines and link previews. In the app a tab is short
document.title = BRAND.name;

createRoot(document.getElementById("root")).render(<App />);
