import { z } from "zod";

export const sportNicheSchema = z.enum([
  "F1",
  "CRICKET",
  "FOOTBALL",
  "KABADDI",
  "BASKETBALL",
  "TENNIS",
  "OTHER",
]);

export const contentToneSchema = z.enum([
  "HYPE",
  "ANALYTICAL",
  "FUNNY",
  "EMOTIONAL",
  "EDUCATIONAL",
]);

export const contentLanguageSchema = z.enum(["HINGLISH", "ENGLISH", "HINDI"]);

export const generationTypeSchema = z.enum(["SCRIPT", "CAPTION", "HASHTAG"]);

export const scriptInputSchema = z.object({
  topic: z.string().min(3).max(180),
  sport: sportNicheSchema.default("F1"),
  language: contentLanguageSchema.default("HINGLISH"),
  tone: contentToneSchema.default("HYPE"),
  durationSeconds: z.coerce.number().int().min(15).max(90).default(45),
  audience: z.string().max(120).optional().default("Indian sports fans"),
  context: z.string().max(800).optional().default(""),
});

export const captionInputSchema = z.object({
  topic: z.string().min(3).max(180),
  sport: sportNicheSchema.default("F1"),
  language: contentLanguageSchema.default("HINGLISH"),
  tone: contentToneSchema.default("HYPE"),
  platform: z.enum(["INSTAGRAM", "YOUTUBE", "LINKEDIN"]).default("INSTAGRAM"),
  context: z.string().max(800).optional().default(""),
});

export const hashtagInputSchema = z.object({
  topic: z.string().min(3).max(180),
  sport: sportNicheSchema.default("F1"),
  language: contentLanguageSchema.default("HINGLISH"),
  eventName: z.string().max(120).optional().default(""),
  count: z.coerce.number().int().min(8).max(30).default(18),
  context: z.string().max(800).optional().default(""),
});

export const generationRequestSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("SCRIPT"), input: scriptInputSchema }),
  z.object({ type: z.literal("CAPTION"), input: captionInputSchema }),
  z.object({ type: z.literal("HASHTAG"), input: hashtagInputSchema }),
]);

export type ScriptInput = z.infer<typeof scriptInputSchema>;
export type CaptionInput = z.infer<typeof captionInputSchema>;
export type HashtagInput = z.infer<typeof hashtagInputSchema>;
export type GenerationRequest = z.infer<typeof generationRequestSchema>;
