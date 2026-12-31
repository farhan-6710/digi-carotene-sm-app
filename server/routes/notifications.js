import { Router } from "express";

import {
  getNotifications,
  getUnreadNotificationsCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "../controllers/notificationsController";
import { checkId } from "../lib/checkId";

// Addresses for one's own notifications, of the team and of clients, under /notifications. The database makes them. A PUT marks as read
const router = Router();

router.param("id", checkId);

router.get("/", getNotifications);
router.get("/unread/count", getUnreadNotificationsCount);
router.put("/", markAllNotificationsRead);
router.put("/:id", markNotificationRead);

export default router;
