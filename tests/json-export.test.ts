import { describe, it, expect } from "vitest";
import { readFile } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { inspectStream } from "../src/core/stream-inspector.js";

describe("JSON export", () => {
  it("writes a structured session export", async () => {
    const filePath = path.join(
      os.tmpdir(),
      `ai-stream-inspector-${Date.now()}-${Math.random()}.json`
    );

    const stream = async function* () {
      yield { event: "start", usage: { inputTokens: 1 } };
      yield { event: "delta", content: "hi", usage: { outputTokens: 2 } };
    };

    const summary = await inspectStream(stream(), { exportPath: filePath });
    const raw = await readFile(filePath, "utf8");
    const data = JSON.parse(raw) as {
      summary: { totalChunks: number };
      chunks: Array<{ eventType?: string }>;
      durationMs: number;
    };

    expect(summary.totalChunks).toBe(2);
    expect(data.summary.totalChunks).toBe(2);
    expect(data.chunks.length).toBe(2);
    expect(typeof data.durationMs).toBe("number");
  });
});
