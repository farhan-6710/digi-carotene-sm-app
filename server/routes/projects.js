import { Router } from "express";

import {
  createProject,
  deleteProject,
  getProject,
  getProjects,
  updateProject,
  updateProjectSocials,
} from "../controllers/projectsController";
import { checkId } from "../lib/checkId";

// Addresses for social media projects, under /projects/sm
const router = Router();

router.param("id", checkId);

router.get("/", getProjects);
router.get("/:id", getProject);
router.post("/", createProject);
router.put("/:id", updateProject);
router.put("/:id/socials", updateProjectSocials);
router.delete("/:id", deleteProject);

export default router;
