import express from "express"
import {auth} from "../middleware/auth.js";
import {createBooking, getUserBookings, getBookingById, cancelBooking, getAllBookings} from "../controllers/bookingController.js"

const router = express.Router();

// Protected routes (User)
router.post("/create", auth, createBooking);
router.get("/my-bookings", auth, getUserBookings);
router.get("/:id", auth, getBookingById);
router.put("/:id/cancel", auth, cancelBooking);

// Admin routes
router.get("/admin/all", auth, getAllBookings);

export default router;
