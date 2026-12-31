import { Router } from "express";

import { getTeamMemberPlans } from "../controllers/planAssignmentsController";
import { getTeamMemberProjects } from "../controllers/projectAssignmentsController";
import { deleteTeamMember } from "../controllers/teamMemberDeleteController";
import { inviteTeamMember } from "../controllers/teamMemberInviteController";
import {
  createTeamMember,
  getAdminTeamMembers,
  getTeamMember,
  getTeamMembers,
  updateTeamMember,
} from "../controllers/teamMembersController";
import { checkId } from "../lib/checkId";
import { emailLimit } from "../lib/rateLimits";

// Addresses for team members, under /team-members
const router = Router();

router.param("id", checkId);

router.get("/", getTeamMembers);
router.get("/admins", getAdminTeamMembers);
router.get("/:id", getTeamMember);
router.get("/:id/projects", getTeamMemberProjects);
router.get("/:id/production-plans", getTeamMemberPlans);
router.post("/", createTeamMember);
router.post("/:id/invite", emailLimit, inviteTeamMember);
router.put("/:id", updateTeamMember);
router.delete("/:id", deleteTeamMember);

export default router;
