import express from "express";
import {
  register,
  login,
  getMe,
  updateMe,
  updatePreferences,
} from "../controllers/authController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.get("/me", protect, getMe);
router.put("/me", protect, updateMe);
router.put("/preferences", protect, updatePreferences);

export default router;
