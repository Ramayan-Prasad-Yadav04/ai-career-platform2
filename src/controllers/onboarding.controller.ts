import type { Request, Response } from "express";
import { onboardingService, type OnboardingService } from "../services/onboarding.service.js";
import { InitOnboardingSchema } from "../types/api.js";
import { UnauthorizedError } from "../types/errors.js";

export class OnboardingController {
  constructor(
    private readonly service: OnboardingService = onboardingService
  ) {}

  init = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const input = InitOnboardingSchema.parse(req.body);
    const result = await this.service.initializeOnboarding(req.user.id, input);

    res.status(201).json({
      success: true,
      data: result,
    });
  };
}

export const onboardingController = new OnboardingController();
