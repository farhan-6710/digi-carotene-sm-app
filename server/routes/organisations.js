import { Router } from "express";

import { createOrganisation } from "../controllers/organisationController";
import { organisationLimit } from "../lib/rateLimits";

// The address to create an organisation, under /organisations
const router = Router();

router.post("/", organisationLimit, createOrganisation);

export default router;
