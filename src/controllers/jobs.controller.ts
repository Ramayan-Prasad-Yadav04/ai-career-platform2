import type { Request, Response } from "express";
import { jobService, type JobService } from "../services/job.service.js";
import { JobsQuerySchema } from "../types/api.js";
import { UnauthorizedError } from "../types/errors.js";

export class JobsController {
  constructor(private readonly service: JobService = jobService) {}

  getJobs = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const query = JobsQuerySchema.parse(req.query);
    const result = await this.service.matchJobsForUser(req.user.id, query);

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}

export const jobsController = new JobsController();
