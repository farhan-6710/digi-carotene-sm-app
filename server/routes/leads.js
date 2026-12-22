import { Router } from "express";

import { getLeadCounts, getOverdueFollowUpsCount } from "../controllers/leadCountsController";

// Addresses for leads, under /leads. Fixed words come before an :id
const router = Router();

router.get("/counts", getLeadCounts);
router.get("/overdue-follow-ups/count", getOverdueFollowUpsCount);

export default router;
