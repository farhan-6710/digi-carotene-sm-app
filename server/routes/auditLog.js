import { Router } from "express";

import { getAuditLog } from "../controllers/auditLogController";

// The address for the audit log, under /audit-log
const router = Router();

router.get("/", getAuditLog);

export default router;
