import type {
  CaptionInput,
  HashtagInput,
  ScriptInput,
} from "../../../../packages/validators";

export type PromptBuild = {
  prompt: string;
  version: string;
};

const scriptPromptVersion = "script-v1.0";
const captionPromptVersion = "caption-v1.0";
const hashtagPromptVersion = "hashtag-v1.0";

const toneGuidance = {
  HYPE: "high-energy, punchy, fan-first, built for retention",
  ANALYTICAL: "sharp, tactical, informed, but still easy to understand",
  FUNNY: "witty and meme-aware without forcing jokes",
  EMOTIONAL: "story-led, personal, and dramatic",
  EDUCATIONAL: "clear, useful, and insight-heavy",
} as const;

export function buildScriptPrompt(input: ScriptInput): PromptBuild {
  return {
    version: scriptPromptVersion,
    prompt: [
      "You are an expert short-form sports content writer for Indian creators.",
      `Write a ${input.durationSeconds}-second Reel script in ${input.language}.`,
      `Sport niche: ${input.sport}. Tone: ${toneGuidance[input.tone]}.`,
      `Audience: ${input.audience}.`,
      `Topic: ${input.topic}.`,
      input.context ? `Context: ${input.context}.` : "",
      "Output format:",
      "1. Hook line",
      "2. Scene-by-scene script with timestamps",
      "3. On-screen text suggestions",
      "4. CTA",
      "Keep it natural for a creator speaking to camera. Avoid generic filler.",
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

export function buildCaptionPrompt(input: CaptionInput): PromptBuild {
  return {
    version: captionPromptVersion,
    prompt: [
      "You write captions for Indian sports creators.",
      `Platform: ${input.platform}. Language: ${input.language}.`,
      `Sport niche: ${input.sport}. Tone: ${toneGuidance[input.tone]}.`,
      `Topic: ${input.topic}.`,
      input.context ? `Context: ${input.context}.` : "",
      "Write 5 caption options:",
      "- 2 short captions",
      "- 2 story-led captions",
      "- 1 debate/comment-bait caption",
      "Add a clear CTA to each. Keep the wording creator-native.",
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

export function buildHashtagPrompt(input: HashtagInput): PromptBuild {
  return {
    version: hashtagPromptVersion,
    prompt: [
      "You build hashtag sets for Indian sports creators.",
      `Language context: ${input.language}. Sport niche: ${input.sport}.`,
      `Topic: ${input.topic}.`,
      input.eventName ? `Event: ${input.eventName}.` : "",
      input.context ? `Context: ${input.context}.` : "",
      `Return exactly ${input.count} hashtags grouped under: broad, niche, event, creator-brandable.`,
      "Avoid banned, spammy, unrelated, or celebrity-bait hashtags.",
    ]
      .filter(Boolean)
      .join("\n"),
  };
}
