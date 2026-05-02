type TraceInput = {
  name: string;
  userId: string;
  promptVersion: string;
  metadata?: Record<string, unknown>;
};

export type TraceHandle = {
  traceId: string | null;
  end: (output?: Record<string, unknown>) => void;
};

export function startTrace(input: TraceInput): TraceHandle {
  const traceId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : null;

  if (process.env.NODE_ENV === "development") {
    console.info("generation trace started", { ...input, traceId });
  }

  return {
    traceId,
    end(output) {
      if (process.env.NODE_ENV === "development") {
        console.info("generation trace ended", { traceId, output });
      }
    },
  };
}
