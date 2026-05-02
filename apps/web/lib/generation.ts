import { auth } from "@clerk/nextjs/server";
import type { Prisma } from "@prisma/client";
import { ContentLanguage, GenerationType, PlanTier } from "@prisma/client";
import { z } from "zod";
import { generateText } from "./ai";
import {
  buildCaptionPrompt,
  buildHashtagPrompt,
  buildScriptPrompt,
} from "./ai/prompts";
import { prisma } from "./prisma";
import { startTrace } from "./ai/tracer";
import {
  generationRequestSchema,
  type CaptionInput,
  type GenerationRequest,
  type HashtagInput,
  type ScriptInput,
} from "../../../packages/validators";

const defaultFreeLimits = {
  SCRIPT: 10,
  CAPTION: 20,
  HASHTAG: 50,
} as const;

export type GenerationResult = {
  id: string;
  outputText: string;
  promptVersion: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  traceId: string | null;
};

export async function createGeneration(
  request: GenerationRequest,
): Promise<GenerationResult> {
  const parsed = generationRequestSchema.parse(request);
  const user = await resolveCurrentUser();
  await assertWithinUsageLimit(user.id, user.planTier, parsed.type);

  const promptBuild = buildPrompt(parsed);
  const trace = startTrace({
    name: `generation.${parsed.type.toLowerCase()}`,
    userId: user.id,
    promptVersion: promptBuild.version,
    metadata: { type: parsed.type },
  });

  const startedAt = Date.now();
  const generated = await generateText({
    prompt: promptBuild.prompt,
    fallbackKind: parsed.type,
    fallbackTopic: parsed.input.topic,
  });
  const latencyMs = Date.now() - startedAt;
  const periodMonth = currentMonth();

  const generation = await prisma.generation.create({
    data: {
      userId: user.id,
      type: parsed.type,
      language: "language" in parsed.input ? parsed.input.language : ContentLanguage.HINGLISH,
      sport: parsed.input.sport,
      tone: "tone" in parsed.input ? parsed.input.tone : null,
      inputPayload: parsed.input as Prisma.InputJsonValue,
      outputText: generated.outputText,
      model: generated.model,
      promptVersion: promptBuild.version,
      inputTokens: generated.inputTokens,
      outputTokens: generated.outputTokens,
      costUsd: "0",
      latencyMs,
      langfuseTraceId: trace.traceId,
    },
  });

  await prisma.usageSummary.upsert({
    where: {
      userId_periodMonth: {
        userId: user.id,
        periodMonth,
      },
    },
    update: usageIncrement(parsed.type, generated.inputTokens, generated.outputTokens),
    create: {
      userId: user.id,
      periodMonth,
      ...usageCreateCounts(parsed.type),
      totalInputTokens: generated.inputTokens,
      totalOutputTokens: generated.outputTokens,
      totalCostUsd: "0",
    },
  });

  trace.end({
    generationId: generation.id,
    inputTokens: generated.inputTokens,
    outputTokens: generated.outputTokens,
    latencyMs,
  });

  return {
    id: generation.id,
    outputText: generation.outputText,
    promptVersion: generation.promptVersion,
    inputTokens: generation.inputTokens,
    outputTokens: generation.outputTokens,
    latencyMs: generation.latencyMs,
    traceId: generation.langfuseTraceId,
  };
}

function buildPrompt(request: GenerationRequest) {
  switch (request.type) {
    case "SCRIPT":
      return buildScriptPrompt(request.input as ScriptInput);
    case "CAPTION":
      return buildCaptionPrompt(request.input as CaptionInput);
    case "HASHTAG":
      return buildHashtagPrompt(request.input as HashtagInput);
  }
}

async function resolveCurrentUser() {
  const session = await auth().catch(() => null);
  const clerkId = session?.userId ?? "dev-user";

  return prisma.user.upsert({
    where: { clerkId },
    update: {},
    create: {
      clerkId,
      email: clerkId === "dev-user" ? "dev@creator-platform.local" : `${clerkId}@clerk.local`,
      name: clerkId === "dev-user" ? "Development User" : null,
      planTier: PlanTier.FREE,
    },
    select: {
      id: true,
      planTier: true,
    },
  });
}

async function assertWithinUsageLimit(
  userId: string,
  planTier: PlanTier,
  type: GenerationType,
) {
  if (planTier !== PlanTier.FREE) {
    return;
  }

  const periodMonth = currentMonth();
  const [summary, plan] = await Promise.all([
    prisma.usageSummary.findUnique({
      where: { userId_periodMonth: { userId, periodMonth } },
    }),
    prisma.planConfig.findUnique({ where: { tier: PlanTier.FREE } }).catch(() => null),
  ]);

  const limits = {
    SCRIPT: plan?.monthlyScripts ?? defaultFreeLimits.SCRIPT,
    CAPTION: plan?.monthlyCaptions ?? defaultFreeLimits.CAPTION,
    HASHTAG: plan?.monthlyHashtags ?? defaultFreeLimits.HASHTAG,
  };

  const used = {
    SCRIPT: summary?.scriptCount ?? 0,
    CAPTION: summary?.captionCount ?? 0,
    HASHTAG: summary?.hashtagCount ?? 0,
  };

  if (limits[type] !== null && used[type] >= limits[type]) {
    throw new Error(`Monthly ${type.toLowerCase()} limit reached for the free plan.`);
  }
}

function usageIncrement(
  type: GenerationType,
  inputTokens: number,
  outputTokens: number,
): Prisma.UsageSummaryUpdateInput {
  return {
    scriptCount: { increment: type === "SCRIPT" ? 1 : 0 },
    captionCount: { increment: type === "CAPTION" ? 1 : 0 },
    hashtagCount: { increment: type === "HASHTAG" ? 1 : 0 },
    totalInputTokens: { increment: inputTokens },
    totalOutputTokens: { increment: outputTokens },
  };
}

function usageCreateCounts(type: GenerationType) {
  return {
    scriptCount: type === "SCRIPT" ? 1 : 0,
    captionCount: type === "CAPTION" ? 1 : 0,
    hashtagCount: type === "HASHTAG" ? 1 : 0,
  };
}

function currentMonth() {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function parseGenerationRequest(input: unknown) {
  try {
    return { data: generationRequestSchema.parse(input), error: null };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { data: null, error: error.flatten() };
    }

    return { data: null, error: { formErrors: ["Invalid request"], fieldErrors: {} } };
  }
}
