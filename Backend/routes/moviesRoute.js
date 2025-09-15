import express from "express"
import {auth} from "../middleware/auth.js";
import {movieAddValidation, movieEditValidation} from "../middleware/validation.js";
import {addMovie, getAllMovies, getMovieById, updateMovie, deleteMovie, searchMovies} from "../controllers/movieController.js"

const router = express.Router();

// Public routes
router.get("/", getAllMovies);
router.get("/search", searchMovies);
router.get("/:id", getMovieById);

// Protected routes (Admin only)
router.post("/add-movie", auth, movieAddValidation, addMovie);
router.put("/:id", auth, movieEditValidation, updateMovie);
router.delete("/:id", auth, deleteMovie);

export default router;