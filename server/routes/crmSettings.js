import { Router } from "express";

import { createFormLink, getCrmSettings, updateCrmSettings } from "../controllers/crmSettingsController";

// Addresses for the CRM settings, under /crm-settings
const router = Router();

router.get("/", getCrmSettings);
router.put("/", updateCrmSettings);
router.post("/form-link", createFormLink);

export default router;
