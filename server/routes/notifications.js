import { Router } from "express";

import {
  createNotifications,
  getNotifications,
  getNotificationsCount,
  markNotificationRead,
  markRelatedNotificationsRead,
} from "../controllers/notificationsController";
import { checkId } from "../lib/checkId";

// Addresses for the bell and the Notifications page, under /notifications
const router = Router();

router.param("id", checkId);
router.param("relatedId", checkId);

router.get("/", getNotifications);
router.get("/count", getNotificationsCount);
router.post("/", createNotifications);
router.put("/:id", markNotificationRead);
router.put("/related/:relatedId", markRelatedNotificationsRead);

export default router;
