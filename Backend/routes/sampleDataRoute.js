import express from "express";
import { createSampleData, clearSampleData, createShowtimesForMovie } from "../controllers/sampleDataController.js";

const router = express.Router();

// Public routes for sample data (for testing purposes)
router.post("/create", createSampleData);
router.delete("/clear", clearSampleData);
router.post("/movie/:movieId/showtimes", createShowtimesForMovie);

export default router;
