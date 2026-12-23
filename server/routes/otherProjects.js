import { Router } from "express";

import {
  createOtherProject,
  deleteOtherProject,
  getOtherProject,
  getOtherProjects,
  updateOtherProject,
} from "../controllers/otherProjectsController";
import { checkId } from "../lib/checkId";

// Addresses for other projects, under /projects/other
const router = Router();

router.param("id", checkId);

router.get("/", getOtherProjects);
router.get("/:id", getOtherProject);
router.post("/", createOtherProject);
router.put("/:id", updateOtherProject);
router.delete("/:id", deleteOtherProject);

export default router;
