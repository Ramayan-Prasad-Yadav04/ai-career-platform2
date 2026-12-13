import type { Request, Response } from "express";
import multer from "multer";
import { extractText } from "unpdf";
import { prisma } from "../db/prisma.js";
import { llmService } from "../services/llm.service.js";
import { UnauthorizedError, ValidationError } from "../types/errors.js";

export const resumeUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max PDF
  fileFilter: (_req, file, cb) => {
    const isPdfMime =
      file.mimetype === "application/pdf" ||
      file.originalname.toLowerCase().endsWith(".pdf");
    if (!isPdfMime) {
      cb(new ValidationError("Only PDF resume files (.pdf) are supported"));
      return;
    }
    cb(null, true);
  },
});

export class ResumeController {
  evaluate = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const file = req.file;
    if (!file) {
      throw new ValidationError(
        "Missing PDF file. Upload under form field name 'resume'."
      );
    }

    // Verify PDF magic header (%PDF-)
    const header = file.buffer.subarray(0, 5).toString("ascii");
    if (header !== "%PDF-") {
      throw new ValidationError("Uploaded file is not a valid PDF document");
    }

    const extracted = await extractText(new Uint8Array(file.buffer), {
      mergePages: true,
    });
    const resumeText = (extracted.text ?? "").trim();

    if (resumeText.length < 40) {
      throw new ValidationError(
        "Could not extract readable text from this PDF. Please upload a text-based PDF (not a scanned image)."
      );
    }

    const targetRoleInput =
      typeof req.body?.target_role === "string"
        ? req.body.target_role.trim()
        : undefined;

    const [profile, activeRoadmap] = await Promise.all([
      prisma.userProfile.findUnique({ where: { userId: req.user.id } }),
      prisma.roadmap.findFirst({
        where: { userId: req.user.id, status: "active" },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const evaluation = await llmService.evaluateResume({
      resumeText,
      targetRole: targetRoleInput || activeRoadmap?.targetRole || null,
      profile: profile?.manualProfile ?? null,
    });

    res.status(200).json({
      success: true,
      data: {
        file_name: file.originalname,
        page_count: extracted.totalPages,
        character_count: resumeText.length,
        evaluation,
      },
    });
  };
}

export const resumeController = new ResumeController();
