import type { Request, Response } from "express";
import { analysisService, type AnalysisService } from "../services/analysis.service.js";
import { RoadmapQuerySchema } from "../types/api.js";
import { UnauthorizedError } from "../types/errors.js";

export class AnalysisController {
  constructor(private readonly service: AnalysisService = analysisService) {}

  getAnalysis = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const query = RoadmapQuerySchema.parse(req.query);
    const result = await this.service.getSkillGapAnalysis(
      req.user.id,
      query.roadmapId
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}

export const analysisController = new AnalysisController();
