import { Router } from "express";

import {
  createAssignmentRule,
  deleteAssignmentRule,
  getAssignmentRules,
  updateAssignmentRule,
  updateAssignmentRuleOrder,
  updateAssignmentRuleStatus,
} from "../controllers/assignmentRulesController";
import { checkId } from "../lib/checkId";

// Addresses for the rules that give new leads an owner, under /assignment-rules
const router = Router();

// "order" is a fixed word, so it comes before :id
router.put("/order", updateAssignmentRuleOrder);

router.param("id", checkId);

router.get("/", getAssignmentRules);
router.post("/", createAssignmentRule);
router.put("/:id", updateAssignmentRule);
router.put("/:id/status", updateAssignmentRuleStatus);
router.delete("/:id", deleteAssignmentRule);

export default router;
