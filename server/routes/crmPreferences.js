import { Router } from "express";

import { getCrmPreferences, updateCrmPreferences } from "../controllers/crmPreferencesController";

// Addresses for the signed-in member's own CRM preferences, under /crm-preferences
const router = Router();

router.get("/", getCrmPreferences);
router.put("/", updateCrmPreferences);

export default router;
