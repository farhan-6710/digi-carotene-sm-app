import { Router } from "express";

import { getOrganisations, updateOrganisationStatus } from "../controllers/organisationsController";
import { checkId } from "../lib/checkId";

// Addresses for all organisations, under /organisations. Only for the owner of the app
const router = Router();
router.param("id", checkId);

router.get("/", getOrganisations);
router.put("/:id/status", updateOrganisationStatus);

export default router;
