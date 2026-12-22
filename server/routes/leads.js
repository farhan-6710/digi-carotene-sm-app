import { Router } from "express";

import { updateLeadsInBulk } from "../controllers/leadBulkController";
import { getLeadCounts, getOverdueFollowUpsCount } from "../controllers/leadCountsController";
import { findLeadDuplicates, mergeLeads } from "../controllers/leadDuplicatesController";
import { exportLeads } from "../controllers/leadExportController";
import { importLeads, saveImportLog } from "../controllers/leadImportController";
import { createLead, updateLead } from "../controllers/leadSaveController";
import { getLeads, updateLeadOwner, updateLeadStage } from "../controllers/leadsController";
import { checkId } from "../lib/checkId";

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
router.put("/:id", updateLead);
router.put("/:id/stage", updateLeadStage);
router.put("/:id/owner", updateLeadOwner);

export default router;
