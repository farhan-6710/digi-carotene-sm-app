import { Router } from "express";

import { moveContentToPost } from "../controllers/movePlanContentController";
import { createPlanAssignment, endPlanAssignment } from "../controllers/planAssignmentsController";
import { createContent, deleteContent, updateContent } from "../controllers/planContentsController";
import {
  createPlan,
  deletePlan,
  deletePlans,
  getPlan,
  getPlans,
  updatePlan,
} from "../controllers/productionPlansController";
import { createPlanShareLink } from "../controllers/shareLinksController";
import { checkId } from "../lib/checkId";

// Addresses for production plans, under /production-plans
const router = Router();

router.param("id", checkId);

router.get("/", getPlans);
router.get("/:id", getPlan);
router.post("/", createPlan);
router.put("/:id", updatePlan);
router.post("/:id/share-link", createPlanShareLink);
router.delete("/:id", deletePlan);
router.delete("/", deletePlans);

// The contents of a plan
router.post("/:id/contents", createContent);
router.put("/contents/:id", updateContent);
router.delete("/contents/:id", deleteContent);
router.post("/contents/:id/post", moveContentToPost);

// Who works on a plan
router.post("/assignments", createPlanAssignment);
router.delete("/assignments/:id", endPlanAssignment);

export default router;
