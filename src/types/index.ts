export interface TokenUsage {
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
}

export interface StreamAdapter {
  name: string;
  extractEventType(chunk: unknown): string | undefined;
  extractTokenUsage(chunk: unknown): TokenUsage | undefined;
}

export interface InspectOptions {
  pretty?: boolean;
  stallTimeout?: number;
  exportPath?: string;
  adapter?: StreamAdapter;
  logger?: Logger;
}

export interface InspectionChunk {
  timestamp: number;
  eventType?: string;
  tokenUsage?: TokenUsage;
  chunk: unknown;
}

export interface InspectionSummary {
  totalChunks: number;
  durationMs: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  startedAt: number;
  endedAt: number;
}

export interface Logger {
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}
