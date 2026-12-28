import { z } from "zod";

export const createRoomSchema = z.object({
  title: z.string().trim().min(2).max(40).optional().default("우리 모임 레크레이션"),
  mode: z.enum(["team", "solo"]).optional().default("team"),
  initialGameId: z.string().optional(),
});

export const updateRoomSchema = z.object({
  title: z.string().trim().min(2).max(40).optional(),
  mode: z.enum(["team", "solo"]).optional(),
  status: z.enum(["lobby", "hub", "stage", "podium", "closed"]).optional(),
  multiplier: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
  cueSheet: z.array(z.string()).optional(),
  activeGameId: z.string().nullable().optional(),
  activeGameState: z.record(z.string(), z.unknown()).optional(),
});

export const joinRoomSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(1, "닉네임을 입력해 주세요.")
    .max(12, "12자 이내로 입력해 주세요."),
  teamId: z.string().optional(),
  sessionToken: z.string().optional(),
});

export const createTeamSchema = z.object({
  name: z.string().trim().min(1).max(16),
  isBot: z.boolean().optional().default(false),
});

export const updateTeamSchema = z.object({
  name: z.string().trim().min(1).max(16).optional(),
  scoreDelta: z.number().int().min(-500).max(500).optional(),
  score: z.number().int().min(0).max(99999).optional(),
});

export const buzzActionSchema = z.object({
  sessionToken: z.string().min(1),
});

export const submitReviewSchema = z.object({
  participantToken: z.string().min(1),
  mcRating: z.number().int().min(1).max(5).optional(),
  serviceRating: z.number().int().min(1).max(5).optional(),
  comment: z.string().trim().max(80).optional(),
  occasionTag: z.string().max(20).optional(),
});

export const customQuestionSchema = z.object({
  id: z.string(),
  type: z.enum(["person", "music", "choice4", "ox", "chosung", "word-chain", "reverse-word"]),
  prompt: z.string().trim().min(1).max(200),
  answer: z.string().trim().min(1).max(100),
  hint: z.string().trim().max(120).optional(),
  timeLimitSec: z.number().int().min(3).max(120),
  choices: z.array(z.string()).default([]),
  youtubeUrl: z.string().optional(),
  startSec: z.number().int().min(0).optional(),
  clipDurationSec: z.union([z.literal(1), z.literal(3), z.literal(5)]).optional(),
});

export const saveDeckSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1).max(60),
  questions: z.array(customQuestionSchema).min(1).max(50),
});

export const feedbackInquirySchema = z.object({
  type: z.enum(["game", "improve", "bug"]),
  message: z.string().trim().min(2).max(500),
});
