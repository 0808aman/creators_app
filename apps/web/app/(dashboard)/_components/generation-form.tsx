"use client";

import { useMemo, useState } from "react";

type GenerationType = "SCRIPT" | "CAPTION" | "HASHTAG";

type GenerationFormProps = {
  type: GenerationType;
};

const sports = [
  ["F1", "F1"],
  ["CRICKET", "Cricket"],
  ["FOOTBALL", "Football"],
  ["KABADDI", "Kabaddi"],
  ["BASKETBALL", "Basketball"],
  ["TENNIS", "Tennis"],
  ["OTHER", "Other"],
];

const tones = [
  ["HYPE", "Hype"],
  ["ANALYTICAL", "Analytical"],
  ["FUNNY", "Funny"],
  ["EMOTIONAL", "Emotional"],
  ["EDUCATIONAL", "Educational"],
];

const languages = [
  ["HINGLISH", "Hinglish"],
  ["ENGLISH", "English"],
  ["HINDI", "Hindi"],
];

export function GenerationForm({ type }: GenerationFormProps) {
  const [topic, setTopic] = useState("");
  const [sport, setSport] = useState("F1");
  const [language, setLanguage] = useState("HINGLISH");
  const [tone, setTone] = useState("HYPE");
  const [context, setContext] = useState("");
  const [durationSeconds, setDurationSeconds] = useState(45);
  const [audience, setAudience] = useState("Indian sports fans");
  const [eventName, setEventName] = useState("");
  const [count, setCount] = useState(18);
  const [platform, setPlatform] = useState("INSTAGRAM");
  const [outputText, setOutputText] = useState("");
  const [meta, setMeta] = useState<{
    promptVersion: string;
    latencyMs: number;
    inputTokens: number;
    outputTokens: number;
  } | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const title = useMemo(() => {
    if (type === "SCRIPT") return "AI Reel script generator";
    if (type === "CAPTION") return "Hook & caption writer";
    return "Sport-aware hashtag generator";
  }, [type]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError("");
    setMeta(null);

    const input =
      type === "SCRIPT"
        ? { topic, sport, language, tone, context, durationSeconds, audience }
        : type === "CAPTION"
          ? { topic, sport, language, tone, context, platform }
          : { topic, sport, language, context, eventName, count };

    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, input }),
    });

    const payload = await response.json();
    setIsLoading(false);

    if (!response.ok || !payload.ok) {
      setError(payload.error ?? "Generation failed.");
      return;
    }

    setOutputText(payload.result.outputText);
    setMeta({
      promptVersion: payload.result.promptVersion,
      latencyMs: payload.result.latencyMs,
      inputTokens: payload.result.inputTokens,
      outputTokens: payload.result.outputTokens,
    });
  }

  return (
    <>
      <div className="tool-header">
        <div>
          <h1>{title}</h1>
          <p>
            Generate India-first sports content with saved inputs, prompt versions,
            usage tracking, and regeneration-ready history.
          </p>
        </div>
      </div>

      <div className="generator-grid">
        <form className="panel" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="topic">Topic</label>
            <input
              id="topic"
              onChange={(event) => setTopic(event.target.value)}
              placeholder="e.g. Why Ferrari strategy split fans again"
              required
              value={topic}
            />
          </div>

          <div className="field">
            <label htmlFor="sport">Sport</label>
            <select
              id="sport"
              onChange={(event) => setSport(event.target.value)}
              value={sport}
            >
              {sports.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="language">Language</label>
            <select
              id="language"
              onChange={(event) => setLanguage(event.target.value)}
              value={language}
            >
              {languages.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {type !== "HASHTAG" ? (
            <div className="field">
              <label htmlFor="tone">Tone</label>
              <select
                id="tone"
                onChange={(event) => setTone(event.target.value)}
                value={tone}
              >
                {tones.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {type === "SCRIPT" ? (
            <>
              <div className="field">
                <label htmlFor="duration">Duration seconds</label>
                <input
                  id="duration"
                  max={90}
                  min={15}
                  onChange={(event) => setDurationSeconds(Number(event.target.value))}
                  type="number"
                  value={durationSeconds}
                />
              </div>
              <div className="field">
                <label htmlFor="audience">Audience</label>
                <input
                  id="audience"
                  onChange={(event) => setAudience(event.target.value)}
                  value={audience}
                />
              </div>
            </>
          ) : null}

          {type === "CAPTION" ? (
            <div className="field">
              <label htmlFor="platform">Platform</label>
              <select
                id="platform"
                onChange={(event) => setPlatform(event.target.value)}
                value={platform}
              >
                <option value="INSTAGRAM">Instagram</option>
                <option value="YOUTUBE">YouTube</option>
                <option value="LINKEDIN">LinkedIn</option>
              </select>
            </div>
          ) : null}

          {type === "HASHTAG" ? (
            <>
              <div className="field">
                <label htmlFor="event">Event</label>
                <input
                  id="event"
                  onChange={(event) => setEventName(event.target.value)}
                  placeholder="e.g. Monaco GP, IPL final"
                  value={eventName}
                />
              </div>
              <div className="field">
                <label htmlFor="count">Hashtag count</label>
                <input
                  id="count"
                  max={30}
                  min={8}
                  onChange={(event) => setCount(Number(event.target.value))}
                  type="number"
                  value={count}
                />
              </div>
            </>
          ) : null}

          <div className="field">
            <label htmlFor="context">Context</label>
            <textarea
              id="context"
              onChange={(event) => setContext(event.target.value)}
              placeholder="Optional match result, race incident, player angle, creator POV..."
              value={context}
            />
          </div>

          <div className="button-row">
            <button className="primary-button" disabled={isLoading} type="submit">
              {isLoading ? "Generating..." : "Generate"}
            </button>
            <button
              className="secondary-button"
              onClick={() => {
                setOutputText("");
                setMeta(null);
                setError("");
              }}
              type="button"
            >
              Clear
            </button>
          </div>

          {error ? <div className="error-text">{error}</div> : null}
        </form>

        <section className="panel">
          <div className="output-box">
            {outputText || "Your generated content will appear here."}
          </div>
          {meta ? (
            <div className="meta-row">
              <span>{meta.promptVersion}</span>
              <span>{meta.latencyMs}ms</span>
              <span>{meta.inputTokens} input tokens</span>
              <span>{meta.outputTokens} output tokens</span>
            </div>
          ) : null}
        </section>
      </div>
    </>
  );
}
