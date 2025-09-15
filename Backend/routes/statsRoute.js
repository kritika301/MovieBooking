import express from "express";
import { auth } from "../middleware/auth.js";
import { getDashboardStats, getUserStats } from "../controllers/statsController.js";

const router = express.Router();

// Get dashboard statistics (Admin only)
router.get("/dashboard", auth, getDashboardStats);

// Get user statistics
router.get("/user", auth, getUserStats);

export default router;
