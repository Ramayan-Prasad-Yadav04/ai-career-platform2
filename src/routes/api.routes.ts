import { Router } from "express";
import { analysisController } from "../controllers/analysis.controller.js";
import { chatController } from "../controllers/chat.controller.js";
import { jobsController } from "../controllers/jobs.controller.js";
import { onboardingController } from "../controllers/onboarding.controller.js";
import {
  resumeController,
  resumeUploadMiddleware,
} from "../controllers/resume.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../middleware/error.middleware.js";

export function createApiRouter(): Router {
  const router = Router();

  router.use(authMiddleware);

  router.post("/init", asyncHandler(onboardingController.init));
  router.get("/analysis", asyncHandler(analysisController.getAnalysis));
  router.get("/jobs", asyncHandler(jobsController.getJobs));
  router.post("/chat", asyncHandler(chatController.ask));
  router.post(
    "/resume/evaluate",
    resumeUploadMiddleware.single("resume"),
    asyncHandler(resumeController.evaluate)
  );

  return router;
}
