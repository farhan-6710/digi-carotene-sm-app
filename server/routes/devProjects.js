import { Router } from "express";

import {
  createDevProject,
  deleteDevProject,
  getDevProject,
  getDevProjects,
  updateDevProject,
} from "../controllers/devProjectsController";
import { checkId } from "../lib/checkId";

// Addresses for development projects, under /projects/dev
const router = Router();

router.param("id", checkId);

router.get("/", getDevProjects);
router.get("/:id", getDevProject);
router.post("/", createDevProject);
router.put("/:id", updateDevProject);
router.delete("/:id", deleteDevProject);

export default router;
