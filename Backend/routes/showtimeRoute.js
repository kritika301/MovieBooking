import express from "express"
import {auth} from "../middleware/auth.js";
import {showtimeAddValidation, showtimeEditValidation} from "../middleware/validation.js";
import {addShowtime, getShowtimesByMovie, getShowtimesByTheatre, getAllShowtimes, updateShowtime, deleteShowtime, getBookedSeats} from "../controllers/showtimeController.js"

const router = express.Router();

// Public routes
router.get("/", getAllShowtimes);
router.get("/movie", getShowtimesByMovie);
router.get("/theatre", getShowtimesByTheatre);
router.get("/:showtimeId/booked-seats", getBookedSeats);

// Protected routes (Admin only)
router.post("/add-showtime", auth, showtimeAddValidation, addShowtime);
router.put("/:id", auth, showtimeEditValidation, updateShowtime);
router.delete("/:id", auth, deleteShowtime);

export default router;
