import { Router } from "express";

import { createRole, deleteRole, getRoles, updateRole } from "../controllers/rolesController";
import { checkId } from "../lib/checkId";

// Addresses for the roles of the team, under /roles
const router = Router();
router.param("id", checkId);

router.get("/", getRoles);
router.post("/", createRole);
router.put("/:id", updateRole);
router.delete("/:id", deleteRole);

export default router;
