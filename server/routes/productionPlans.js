import { Router } from "express";

import { movePlanContentToPost } from "../controllers/movePlanContentController";
import { createPlanAssignment, endPlanAssignment } from "../controllers/planAssignmentsController";
import {
  createPlanContent,
  deletePlanContent,
  updatePlanContent,
  updatePlanContentOrder,
} from "../controllers/planContentsController";
import {
  createProductionPlan,
  deleteProductionPlan,
  deleteProductionPlans,
  getProductionPlan,
  getProductionPlans,
  updateProductionPlan,
} from "../controllers/productionPlansController";
import { createPlanShareLink } from "../controllers/shareLinksController";
import { checkId } from "../lib/checkId";

// Addresses for production plans, under /production-plans
const router = Router();

router.param("id", checkId);

router.get("/", getProductionPlans);
router.get("/:id", getProductionPlan);
router.post("/", createProductionPlan);
router.put("/:id", updateProductionPlan);
router.post("/:id/share-link", createPlanShareLink);
router.delete("/:id", deleteProductionPlan);
router.delete("/", deleteProductionPlans);

// The contents of a plan. "order" is a fixed word, so it comes before :id
router.post("/:id/contents", createPlanContent);
router.put("/contents/order", updatePlanContentOrder);
router.put("/contents/:id", updatePlanContent);
router.delete("/contents/:id", deletePlanContent);
router.post("/contents/:id/post", movePlanContentToPost);

// Who works on a plan
router.post("/assignments", createPlanAssignment);
router.delete("/assignments/:id", endPlanAssignment);

export default router;
