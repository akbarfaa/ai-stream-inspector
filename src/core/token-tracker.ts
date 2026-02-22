import type { TokenUsage } from "../types/index.js";

const readNumber = (value: unknown): number | undefined => {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
};

const extractFromRecord = (record: Record<string, unknown>): TokenUsage | undefined => {
  const inputTokens =
    readNumber(record.inputTokens) ??
    readNumber(record.input_tokens) ??
    readNumber(record.prompt_tokens);
  const outputTokens =
    readNumber(record.outputTokens) ??
    readNumber(record.output_tokens) ??
    readNumber(record.completion_tokens);
  const totalTokens = readNumber(record.totalTokens) ?? readNumber(record.total_tokens);

  if (inputTokens === undefined && outputTokens === undefined && totalTokens === undefined) {
    return undefined;
  }

  return { inputTokens, outputTokens, totalTokens };
};

export const extractTokenUsage = (chunk: unknown): TokenUsage | undefined => {
  if (typeof chunk !== "object" || chunk === null) {
    return undefined;
  }

  const record = chunk as Record<string, unknown>;
  const direct = extractFromRecord(record);
  if (direct) {
    return direct;
  }

  const usage = record.usage;
  if (typeof usage === "object" && usage !== null) {
    return extractFromRecord(usage as Record<string, unknown>);
  }

  return undefined;
};

export class TokenTracker {
  private inputTokens = 0;
  private outputTokens = 0;
  private totalTokens = 0;

  addUsage(usage?: TokenUsage): void {
    if (!usage) {
      return;
    }
    if (typeof usage.inputTokens === "number") {
      this.inputTokens += usage.inputTokens;
    }
    if (typeof usage.outputTokens === "number") {
      this.outputTokens += usage.outputTokens;
    }
    if (typeof usage.totalTokens === "number") {
      this.totalTokens += usage.totalTokens;
    } else if (
      typeof usage.inputTokens === "number" ||
      typeof usage.outputTokens === "number"
    ) {
      this.totalTokens += (usage.inputTokens ?? 0) + (usage.outputTokens ?? 0);
    }
  }

  summary(): Required<TokenUsage> {
    return {
      inputTokens: this.inputTokens,
      outputTokens: this.outputTokens,
      totalTokens: this.totalTokens
    };
  }
}
