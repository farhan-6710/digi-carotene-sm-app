import { Router } from "express";

import { askAssistant } from "../controllers/assistantController";
import { assistantLimit } from "../lib/rateLimits";

// Pulse, the assistant on the results pages, under /assistant
const router = Router();

router.post("/questions", assistantLimit, askAssistant);

export default router;
