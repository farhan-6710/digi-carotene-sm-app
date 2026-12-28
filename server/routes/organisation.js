import { Router } from "express";

import { getOrganisation, updateOrganisation } from "../controllers/organisationController";
import { getOrganisationKeys, updateOrganisationKeys } from "../controllers/organisationKeysController";

// Addresses for the organisation of the signed-in person, under /organisation
const router = Router();

router.get("/", getOrganisation);
router.put("/", updateOrganisation);
router.get("/keys", getOrganisationKeys);
router.put("/keys", updateOrganisationKeys);

export default router;
