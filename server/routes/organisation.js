import { Router } from "express";

import { getOrganisation, updateOrganisation } from "../controllers/organisationController";

// Addresses for the organisation of the signed-in person, under /organisation
const router = Router();

router.get("/", getOrganisation);
router.put("/", updateOrganisation);

export default router;
