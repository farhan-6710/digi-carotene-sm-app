import cors from "cors";
import express from "express";

import { CLIENT_ORIGINS } from "./lib/clientOrigins";
import { requireUser } from "./lib/requireUser";
import auth from "./routes/auth";
import profile from "./routes/profile";

const app = express();
const PORT = process.env.PORT || 4000;

// The host's proxy passes on the visitor's address, which the rate limits count by
app.set("trust proxy", 1);

// Tells Render and UptimeRobot that the server is awake. It comes first, so no limit or login check can block it
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Browsers may call this API only from the client addresses. Bodies are JSON
app.use(cors({ origin: CLIENT_ORIGINS }));
app.use(express.json({ limit: "1mb" }));

// A request without a body gets an empty one, so every controller can read req.body
app.use((req, _res, next) => {
  req.body ??= {};
  next();
});

app.use("/auth", auth);

// Every route below needs a signed-in user
app.use(requireUser);

// Each address goes to its route file, which picks the function in controllers/
app.use("/profile", profile);

app.use((_req, res) => {
  res.status(404).json({ error: "This address does not exist." });
});

// Turns any error into a clean answer. Express sends the errors of every route here
app.use((err, _req, res, _next) => {
  // Supabase refused the login request, or the body is too large or not JSON
  if (err.status < 500) return res.status(err.status).json({ error: err.publicMessage ?? "The request is not valid." });

  // Everything else is logged here and never sent
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

app.listen(PORT, (error) => {
  if (error) throw error; // such as a port that is already in use
  console.log(`Server running on http://localhost:${PORT}`);
});
