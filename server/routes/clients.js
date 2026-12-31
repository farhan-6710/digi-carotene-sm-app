import { Router } from "express";

import { inviteClient } from "../controllers/clientInviteController";
import {
  createClient,
  deleteClient,
  getClient,
  getClientHistory,
  getClients,
  updateClient,
} from "../controllers/clientsController";
import { checkId } from "../lib/checkId";
import { requireTeam } from "../lib/login/requireTeam";
import { emailLimit } from "../lib/rateLimits";

// Addresses for clients, under /clients
const router = Router();

router.param("id", checkId);

router.get("/", requireTeam, getClients);
router.get("/:id", getClient);
router.get("/:id/history", getClientHistory);
router.post("/", createClient);
router.post("/:id/invite", emailLimit, inviteClient);
router.put("/:id", updateClient);
router.delete("/:id", deleteClient);

export default router;
