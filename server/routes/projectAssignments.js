import { Router } from "express";

import { checkKind, createAssignment, endAssignment } from "../controllers/projectAssignmentsController";
import { checkId } from "../lib/checkId";

// Addresses for who works on a project, under /projects. The kind is sm, dev or other
const router = Router();

router.param("kind", checkKind);
router.param("id", checkId);

router.post("/:kind/assignments", createAssignment);
router.delete("/:kind/assignments/:id", endAssignment);

export default router;
