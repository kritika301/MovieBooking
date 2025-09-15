import express from "express"
import {auth} from "../middleware/auth.js";
import {theatreAddValidation, theatreEditValidation} from "../middleware/validation.js";
import {addTheatre, getAllTheatres, getTheatreById, updateTheatre, deleteTheatre, searchTheatresByCity} from "../controllers/theatreController.js"

const router = express.Router();

// Public routes
router.get("/", getAllTheatres);
router.get("/search", searchTheatresByCity);
router.get("/:id", getTheatreById);

// Protected routes (Admin only)
router.post("/add-theatre", auth, theatreAddValidation, addTheatre);
router.put("/:id", auth, theatreEditValidation, updateTheatre);
router.delete("/:id", auth, deleteTheatre);

export default router;
