import express from "express";
import {
  createApplication,
  getApplications,
  updateApplication,
  deleteApplication,
} from "../controllers/applicationController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

router.route("/").get(getApplications).post(createApplication);

router.route("/:id").put(updateApplication).delete(deleteApplication);

export default router;
