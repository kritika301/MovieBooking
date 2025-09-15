import express from "express"
import {auth} from "../middleware/auth.js";
import {register, login, getCurrentUser, googleLogin, updateProfile, changePassword} from "../controllers/userController.js"

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);
router.post("/google-login", googleLogin);

// Protected routes
router.get("/getUser", auth, getCurrentUser);
router.put("/update-profile", auth, updateProfile);
router.put("/change-password", auth, changePassword);

export default router;