import { Router } from "express";

import { search } from "../controllers/searchController";

// The search in the header of the team portal, under /search
const router = Router();

router.get("/", search);

export default router;
