import { Router } from "express";

import { createShootBooking, updateShootBooking } from "../controllers/shootBookingSaveController";
import {
  deleteShootBooking,
  getShootBookings,
  getShootBusySlots,
  updateShootBookingStatus,
} from "../controllers/shootBookingsController";
import { getTeamShoots } from "../controllers/teamShootsController";
import { checkId } from "../lib/checkId";
import { requireTeam } from "../lib/login/requireTeam";

// Addresses for shoot bookings, under /shoot-bookings
const router = Router();

router.param("id", checkId);

router.get("/", getShootBookings);
router.get("/team", requireTeam, getTeamShoots);
router.get("/busy-slots", getShootBusySlots);
router.post("/", createShootBooking);
router.put("/:id", updateShootBooking);
router.put("/:id/status", updateShootBookingStatus);
router.delete("/:id", deleteShootBooking);

export default router;
