import { Router } from "express";

import { checkKind, createProjectAssignment, endProjectAssignment } from "../controllers/projectAssignmentsController";
import { checkId } from "../lib/checkId";

// Addresses for who works on a project, under /projects. The kind is sm, dev or other
const router = Router();

router.param("kind", checkKind);
router.param("id", checkId);

router.post("/:kind/assignments", createProjectAssignment);
router.delete("/:kind/assignments/:id", endProjectAssignment);

export default router;
