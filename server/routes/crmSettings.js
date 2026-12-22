import { Router } from "express";

import { getCrmSettings, updateCrmSettings } from "../controllers/crmSettingsController";

// Addresses for the CRM settings, under /crm-settings
const router = Router();

router.get("/", getCrmSettings);
router.put("/", updateCrmSettings);

export default router;
