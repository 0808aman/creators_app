import Anthropic from "@anthropic-ai/sdk";

type GenerateTextInput = {
  prompt: string;
  fallbackTopic: string;
  fallbackKind: "SCRIPT" | "CAPTION" | "HASHTAG";
};

type GenerateTextResult = {
  outputText: string;
  inputTokens: number;
  outputTokens: number;
  model: "CLAUDE_SONNET_45" | "CLAUDE_HAIKU_45";
};

const anthropicModel = "claude-3-5-haiku-latest";

export async function generateText({
  prompt,
  fallbackTopic,
  fallbackKind,
}: GenerateTextInput): Promise<GenerateTextResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (apiKey?.startsWith("sk-ant-")) {
    const anthropic = new Anthropic({ apiKey });
    const response = await anthropic.messages.create({
      model: anthropicModel,
      max_tokens: 900,
      temperature: 0.8,
      messages: [{ role: "user", content: prompt }],
    });

    const outputText = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n\n")
      .trim();

    return {
      outputText,
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
      model: "CLAUDE_HAIKU_45",
    };
  }

  const outputText = buildLocalDraft(fallbackKind, fallbackTopic);

  return {
    outputText,
    inputTokens: estimateTokens(prompt),
    outputTokens: estimateTokens(outputText),
    model: "CLAUDE_HAIKU_45",
  };
}

function buildLocalDraft(kind: GenerateTextInput["fallbackKind"], topic: string) {
  if (kind === "SCRIPT") {
    return [
      `Hook: Everyone is talking about ${topic}, but the real story is hiding in plain sight.`,
      "",
      "0-5s: Open with the biggest fan question and a fast visual cut.",
      "5-18s: Explain the context in simple Hinglish, using one stat or moment as proof.",
      "18-35s: Add the creator POV: why this matters for Indian sports fans right now.",
      "35-45s: End with a debate prompt that invites comments.",
      "",
      "On-screen text: Real reason behind this moment",
      "CTA: Agree or disagree? Drop your take below.",
    ].join("\n");
  }

  if (kind === "CAPTION") {
    return [
      `1. ${topic} is not just a moment, it is the conversation every fan is about to have.`,
      `2. Hot take on ${topic}: the obvious angle is not the most interesting one.`,
      `3. Indian fans, be honest: are we overreacting to ${topic} or is this actually huge?`,
      `4. Saved this because ${topic} might age very differently in a few weeks.`,
      `5. Your turn: W or L take on ${topic}?`,
    ].join("\n\n");
  }

  return [
    "Broad: #SportsIndia #IndianCreators #SportsReels #FanTalk",
    "Niche: #F1India #CricketIndia #FootballIndia #SportsAnalysis",
    "Event: #RaceWeekend #MatchDay #GameDay #SportsNews",
    "Creator-brandable: #DesiSportsTake #CreatorCommentary #FanPOV #SportsHinglish",
  ].join("\n");
}

function estimateTokens(text: string) {
  return Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length * 1.3));
}
