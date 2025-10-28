import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Quest Categories
export enum QuestCategory {
  REVIEW = "review",
  SURVEY = "survey",
  TASK = "task",
  DATA = "data",
  LOCATION = "location",
}

// Activity Status
export enum ActivityStatus {
  PENDING = "pending",
  VALIDATING = "validating",
  VERIFIED = "verified",
  REJECTED = "rejected",
}

// User Account (mimics on-chain UserAccount)
export interface UserAccount {
  id: string;
  walletAddress: string;
  totalActivities: number;
  reputationScore: number;
  qualityAverage: number;
  multiplier: number;
  totalEarned: number;
  lastClaimTime: number;
  createdAt: number;
}

// Quest (mimics on-chain Quest)
export interface Quest {
  id: string;
  authorityId: string;
  category: QuestCategory;
  rewardAmount: number;
  difficulty: number;
  title: string;
  description: string;
  requirements: string[];
  ipfsHash?: string;
  totalCompletions: number;
  isActive: boolean;
  createdAt: number;
}

// Activity (mimics on-chain Activity)
export interface Activity {
  id: string;
  userId: string;
  questId: string;
  activityHash: string;
  submittedAt: number;
  validatedAt?: number;
  validatorId?: string;
  status: ActivityStatus;
  qualityScore: number;
  rewardClaimed: boolean;
  proofData?: any;
}

// Validator Registry
export interface Validator {
  id: string;
  walletAddress: string;
  isActive: boolean;
  totalValidations: number;
  addedAt: number;
}

// Insert Schemas
export const insertUserAccountSchema = z.object({
  walletAddress: z.string().min(1, "Wallet address required"),
});

export const insertQuestSchema = z.object({
  category: z.nativeEnum(QuestCategory),
  rewardAmount: z.number().positive("Reward must be positive"),
  difficulty: z.number().min(1).max(10),
  title: z.string().min(1, "Title required").max(100),
  description: z.string().min(1, "Description required").max(500),
  requirements: z.array(z.string()).min(1, "At least one requirement needed"),
  ipfsHash: z.string().optional(),
});

export const insertActivitySchema = z.object({
  questId: z.string().min(1, "Quest ID required"),
  activityHash: z.string().min(1, "Activity hash required"),
  proofData: z.any().optional(),
});

export const validateActivitySchema = z.object({
  qualityScore: z.number().min(0).max(100, "Quality score must be 0-100"),
  approved: z.boolean(),
});

// Export types
export type InsertUserAccount = z.infer<typeof insertUserAccountSchema>;
export type InsertQuest = z.infer<typeof insertQuestSchema>;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type ValidateActivity = z.infer<typeof validateActivitySchema>;
