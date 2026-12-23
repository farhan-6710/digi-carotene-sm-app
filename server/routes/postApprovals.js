import { Router } from "express";

import { getPostApprovals, getPostApprovalsCount, reviewPostApproval } from "../controllers/postApprovalsController";
import { checkId } from "../lib/checkId";

// Addresses for the posts that wait for approval, under /post-approvals. POST /posts makes them
const router = Router();

router.param("id", checkId);

router.get("/", getPostApprovals);
router.get("/count", getPostApprovalsCount);
router.put("/:id", reviewPostApproval);

export default router;
