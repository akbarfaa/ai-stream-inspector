import { writeFile, mkdir } from "fs/promises";
import path from "path";
import type { InspectOptions, InspectionChunk, InspectionSummary } from "../types/index.js";
import { defaultLogger } from "../utils/logger.js";
import { formatChunk, safeStringify, safeSerialize } from "../utils/formatter.js";
import { StallDetector } from "./stall-detector.js";
import { TokenTracker, extractTokenUsage } from "./token-tracker.js";

const inferEventType = (chunk: unknown): string | undefined => {
  if (typeof chunk !== "object" || chunk === null) {
    return undefined;
  }
  const record = chunk as Record<string, unknown>;
  const eventType = record.eventType ?? record.event ?? record.type;
  return typeof eventType === "string" ? eventType : undefined;
};

export const inspectStream = async (
  stream: AsyncIterable<unknown>,
  options: InspectOptions = {}
): Promise<InspectionSummary> => {
  const logger = options.logger ?? defaultLogger;
  const startedAt = Date.now();
  const tokenTracker = new TokenTracker();
  const chunks: InspectionChunk[] = [];
  let chunkCount = 0;

  const stallDetector =
    typeof options.stallTimeout === "number" && options.stallTimeout > 0
      ? new StallDetector(options.stallTimeout, (idleMs) => {
          logger.warn(
            `Stream stalled for ${idleMs}ms (timeout ${options.stallTimeout}ms)`
          );
        })
      : undefined;

  stallDetector?.start();

  try {
    for await (const chunk of stream) {
      const timestamp = Date.now();
      chunkCount += 1;
      stallDetector?.tick();

      const eventType = options.adapter?.extractEventType(chunk) ?? inferEventType(chunk);
      const tokenUsage =
        options.adapter?.extractTokenUsage(chunk) ?? extractTokenUsage(chunk);
      tokenTracker.addUsage(tokenUsage);

      const formatted = formatChunk(chunk, options.pretty);
      const prefix = eventType ? `[${eventType}] ` : "";
      logger.info(`${new Date(timestamp).toISOString()} ${prefix}${formatted}`);

      chunks.push({ timestamp, eventType, tokenUsage, chunk });
    }
  } finally {
    stallDetector?.stop();
  }

  const endedAt = Date.now();
  const durationMs = endedAt - startedAt;
  const { inputTokens, outputTokens, totalTokens } = tokenTracker.summary();

  if (options.exportPath) {
    const session = {
      startedAt,
      endedAt,
      durationMs,
      summary: {
        totalChunks: chunkCount,
        inputTokens,
        outputTokens,
        totalTokens
      },
      chunks
    };
    const payload = safeStringify(safeSerialize(session), 2);
    const directory = path.dirname(options.exportPath);
    await mkdir(directory, { recursive: true });
    await writeFile(options.exportPath, payload, "utf8");
  }

  return {
    totalChunks: chunkCount,
    durationMs,
    inputTokens,
    outputTokens,
    totalTokens,
    startedAt,
    endedAt
  };
};
