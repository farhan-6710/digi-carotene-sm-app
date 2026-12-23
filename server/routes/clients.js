import { Router } from "express";

import {
  createClient,
  deleteClient,
  getClient,
  getClientHistory,
  getClients,
  updateClient,
} from "../controllers/clientsController";
import { checkId } from "../lib/checkId";

// Addresses for clients, under /clients
const router = Router();

router.param("id", checkId);

router.get("/", getClients);
router.get("/:id", getClient);
router.get("/:id/history", getClientHistory);
router.post("/", createClient);
router.put("/:id", updateClient);
router.delete("/:id", deleteClient);

export default router;
