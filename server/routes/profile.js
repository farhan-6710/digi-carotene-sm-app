import { Router } from "express";

import { getProfile } from "../controllers/profileController";

// The address for who is signed in and what they may do, under /profile
const router = Router();

router.get("/", getProfile);

export default router;
