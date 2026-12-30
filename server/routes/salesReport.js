import { Router } from "express";

import { getSalesReport } from "../controllers/salesReportController";

// The address for the Sales report, under /sales-overview
const router = Router();

router.get("/", getSalesReport);

export default router;
