import { Router } from "express";

import { createOrganisation, deleteOrganisation, getOrganisation, updateOrganisation } from "../controllers/organisationController";
import { getOrganisationKeys, updateOrganisationKeys } from "../controllers/organisationKeysController";
import { organisationLimit } from "../lib/rateLimits";

// Addresses for the organisation of the signed-in person, under /organisation
const router = Router();

router.get("/", getOrganisation);
router.post("/", organisationLimit, createOrganisation);
router.put("/", updateOrganisation);
router.delete("/", deleteOrganisation);
router.get("/keys", getOrganisationKeys);
router.put("/keys", updateOrganisationKeys);

export default router;
