import express from "express";
import { authenticate, requireRole } from "../middleware/auth.js";
import {
  getAllEvents,
  getEventById,
  createEvent,
  suggestTimeSlots,
} from "../controllers/eventsController.js";

const router = express.Router();
router.get("/", getAllEvents);
router.get("/:id", getEventById);
router.post(
  "/",
  authenticate,
  requireRole(["coordinator", "team"]),
  createEvent
);

router.post(
  "/suggest-slots",
  authenticate,
  requireRole(["coordinator", "team"]),
  suggestTimeSlots
);
export default router;
