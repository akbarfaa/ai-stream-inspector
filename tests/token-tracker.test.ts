import { describe, it, expect } from "vitest";
import { TokenTracker, extractTokenUsage } from "../src/core/token-tracker.js";

describe("TokenTracker", () => {
  it("accumulates token usage", () => {
    const tracker = new TokenTracker();

    tracker.addUsage({ inputTokens: 2, outputTokens: 3 });
    tracker.addUsage({ totalTokens: 10 });

    const summary = tracker.summary();
    expect(summary.inputTokens).toBe(2);
    expect(summary.outputTokens).toBe(3);
    expect(summary.totalTokens).toBe(15);
  });

  it("extracts usage from nested usage objects", () => {
    const usage = extractTokenUsage({
      usage: { prompt_tokens: 4, completion_tokens: 6, total_tokens: 10 }
    });

    expect(usage).toEqual({ inputTokens: 4, outputTokens: 6, totalTokens: 10 });
  });
});
