import { z } from "zod";

/**
 * Runtime + compile-time contract for `UserProfile.manualProfile` (JSONB).
 * Mirrors the PostgreSQL CHECK constraint `chk_user_profiles_manual_profile_schema`.
 */
export const AcademicsSchema = z.object({
  degree: z.string().trim().min(1, "Degree is required").max(100),
  stream: z.string().trim().min(1, "Stream is required").max(100),
  sem: z.number().int().min(1).max(16),
  CGPA: z.number().min(0).max(10),
});

export const ManualProfileSchema = z.object({
  interests: z.array(z.string().trim().min(1)).default([]),
  academics: AcademicsSchema,
});

export type Academics = z.infer<typeof AcademicsSchema>;
export type ManualProfile = z.infer<typeof ManualProfileSchema>;

type ManualProfileType = ManualProfile;

/**
 * Augmentation for `prisma-json-types-generator` so `userProfile.manualProfile`
 * is strongly typed as `ManualProfile` across all Prisma Client queries.
 */
declare global {
  namespace PrismaJson {
    type ManualProfile = ManualProfileType;
  }
}
