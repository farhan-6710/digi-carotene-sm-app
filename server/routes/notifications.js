import { Router } from "express";

import {
  getNotifications,
  getNotificationsCount,
  markNotificationRead,
} from "../controllers/notificationsController";
import { checkId } from "../lib/checkId";

// Addresses for the bell and the Notifications page, under /notifications
const router = Router();

router.param("id", checkId);

router.get("/", getNotifications);
router.get("/count", getNotificationsCount);
router.put("/:id", markNotificationRead);

export default router;
