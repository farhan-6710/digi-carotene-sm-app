import { Router } from "express";

import { createLeadCall, createLeadMeeting, createLeadTask } from "../controllers/leadActivitySaveController";
import { updateLeadsInBulk } from "../controllers/leadBulkController";
import { convertLead, getMatchingClients } from "../controllers/leadConvertController";
import { getLeadCounts, getOverdueFollowUpsCount } from "../controllers/leadCountsController";
import { findLeadDuplicates, mergeLeads } from "../controllers/leadDuplicatesController";
import { exportLeads } from "../controllers/leadExportController";
import { updateNextFollowUp } from "../controllers/leadFollowUpsController";
import { importLeads, saveImportLog } from "../controllers/leadImportController";
import { createLeadNote } from "../controllers/leadNotesController";
import { getLead, getLeadHistory } from "../controllers/leadPageController";
import { createLead, updateLead } from "../controllers/leadSaveController";
import { getLeads, updateLeadOwner, updateLeadStage, updateLeadStar } from "../controllers/leadsController";
import { checkId } from "../lib/checkId";
import { emailLimit } from "../lib/rateLimits";

// Addresses for leads, under /leads. Fixed words come before an :id
const router = Router();
router.param("id", checkId);

router.get("/", getLeads);
router.post("/", createLead);
router.get("/counts", getLeadCounts);
router.get("/overdue-follow-ups/count", getOverdueFollowUpsCount);
router.put("/bulk", updateLeadsInBulk);
router.post("/duplicates", findLeadDuplicates);
router.post("/merge", mergeLeads);
router.post("/import", importLeads);
router.post("/import/log", saveImportLog);
router.post("/exports", exportLeads);
router.get("/:id", getLead);
router.put("/:id", updateLead);
router.put("/:id/stage", updateLeadStage);
router.put("/:id/owner", updateLeadOwner);
router.put("/:id/star", updateLeadStar);
router.put("/:id/follow-up", updateNextFollowUp);
router.post("/:id/notes", createLeadNote);
router.post("/:id/calls", createLeadCall);
router.post("/:id/meetings", emailLimit, createLeadMeeting);
router.post("/:id/tasks", createLeadTask);
router.get("/:id/history", getLeadHistory);
router.get("/:id/matching-clients", getMatchingClients);
router.post("/:id/client", convertLead);

export default router;
