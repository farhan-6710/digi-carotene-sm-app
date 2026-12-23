import { Router } from "express";

import {
  createProjectMessage,
  deleteProjectMessage,
  getProjectMessages,
  updateProjectMessage,
} from "../controllers/messagesController";
import { checkId } from "../lib/checkId";

// Addresses for the chat of a social media project, under /messages
const router = Router();

router.param("id", checkId);

router.get("/", getProjectMessages);
router.post("/", createProjectMessage);
router.put("/:id", updateProjectMessage);
router.delete("/:id", deleteProjectMessage);

export default router;
