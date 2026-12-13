import type { Request, Response } from "express";
import { prisma } from "../db/prisma.js";
import { llmService } from "../services/llm.service.js";
import { ChatMessageInputSchema } from "../types/api.js";
import { UnauthorizedError } from "../types/errors.js";

export class ChatController {
  ask = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const input = ChatMessageInputSchema.parse(req.body);

    const [profile, roadmap] = await Promise.all([
      prisma.userProfile.findUnique({ where: { userId: req.user.id } }),
      input.roadmapId
        ? prisma.roadmap.findFirst({
            where: { id: input.roadmapId, userId: req.user.id },
            include: { nodes: { orderBy: { position: "asc" } } },
          })
        : prisma.roadmap.findFirst({
            where: { userId: req.user.id, status: "active" },
            orderBy: { createdAt: "desc" },
            include: { nodes: { orderBy: { position: "asc" } } },
          }),
    ]);

    const reply = await llmService.answerCareerQuestion({
      question: input.question,
      targetRole: roadmap?.targetRole ?? null,
      profile: profile?.manualProfile ?? null,
      githubUsername: profile?.githubUsername ?? null,
      focusedNodeTitle: input.focusedNodeTitle,
      roadmapSummary: roadmap?.nodes.map((n) => ({
        title: n.title,
        status: n.status,
        category: n.category,
      })),
      history: input.history,
    });

    res.status(200).json({
      success: true,
      data: reply,
    });
  };
}

export const chatController = new ChatController();
