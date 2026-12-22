import { Router } from "express";

import { createShootBooking, updateShootBooking } from "../controllers/shootBookingSaveController";
import {
  deleteShootBooking,
  getShootBookings,
  getShootBusySlots,
  updateShootStatus,
} from "../controllers/shootBookingsController";
import { checkId } from "../lib/checkId";

// Addresses for shoot bookings, under /shoot-bookings
const router = Router();

router.param("id", checkId);

router.get("/", getShootBookings);
router.get("/busy-slots", getShootBusySlots);
router.post("/", createShootBooking);
router.put("/:id", updateShootBooking);
router.put("/:id/status", updateShootStatus);
router.delete("/:id", deleteShootBooking);

export default router;
