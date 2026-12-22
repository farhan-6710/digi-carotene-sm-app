import { Router } from "express";

import {
  createProject,
  deleteProject,
  getProject,
  getProjects,
  updateProject,
  updateProjectSocials,
} from "../controllers/projectsController";
import { createProjectShareLink } from "../controllers/shareLinksController";
import { checkId } from "../lib/checkId";

// Addresses for social media projects, under /projects/sm
const router = Router();

router.param("id", checkId);

router.get("/", getProjects);
router.get("/:id", getProject);
router.post("/", createProject);
router.put("/:id", updateProject);
router.put("/:id/socials", updateProjectSocials);
router.post("/:id/share-link", createProjectShareLink);
router.delete("/:id", deleteProject);

export default router;
