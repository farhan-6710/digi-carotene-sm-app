import { Router } from "express";

import {
  createPicklistItem,
  updatePicklistItem,
  updatePicklistOrder,
} from "../controllers/crmPicklistsController";
import { checkId } from "../lib/checkId";

// Addresses for the values of the CRM picklists, under /crm-picklists. GET /crm-settings lists them
const router = Router();

// "order" is a fixed word, so it comes before :id
router.put("/order", updatePicklistOrder);

router.param("id", checkId);

router.post("/", createPicklistItem);
router.put("/:id", updatePicklistItem);

export default router;
