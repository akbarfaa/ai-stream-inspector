# ai-stream-inspector

CLI + SDK for inspecting AI streaming responses in real time. It logs every chunk, detects stalls, pretty-prints structured events, tracks token usage, and can export full sessions to JSON.

## Key Features

- Log every chunk with timestamps and event types
- Pretty print complex objects without [Object] placeholders
- Stall detection without terminating the stream
- Token tracking for input, output, and total
- JSON export with safe serialization for circular references
- Adapter architecture to remain provider-agnostic

## Requirements

- Node.js 20+
- ESM runtime

## Install

```bash
npm install ai-stream-inspector
```

## CLI Quick Start

```bash
ai-stream-inspector --pretty --stall-timeout 500 --export ./stream.json
```

The CLI runs a mock stream to demonstrate output and summary reporting.

## CLI Options

| Option | Description |
| --- | --- |
| --pretty | Pretty print all chunks |
| --stall-timeout <ms> | Warn if the stream is idle for <ms> |
| --export <file> | Export the session to a JSON file |

## Summary Output

The CLI prints a final summary:

- Total chunks
- Input tokens
- Output tokens
- Total tokens
- Stream duration

## SDK Usage

```ts
import { inspectStream } from "ai-stream-inspector";

const stream = async function* () {
  yield { event: "start", usage: { inputTokens: 3 } };
  yield { event: "delta", content: "Hello", usage: { outputTokens: 2 } };
  yield { event: "end", usage: { totalTokens: 5 } };
};

const summary = await inspectStream(stream(), {
  pretty: true,
  stallTimeout: 1000,
  exportPath: "./session.json"
});

console.log(summary);
```

## Adapter Interface

Use adapters so the inspector can read event types or token usage from any provider format.

```ts
export interface StreamAdapter {
  name: string;
  extractEventType(chunk: unknown): string | undefined;
  extractTokenUsage(chunk: unknown): TokenUsage | undefined;
}
```

Minimal adapter example:

```ts
const adapter: StreamAdapter = {
  name: "custom-provider",
  extractEventType(chunk) {
    if (typeof chunk === "object" && chunk && "kind" in chunk) {
      return String((chunk as { kind: string }).kind);
    }
    return undefined;
  },
  extractTokenUsage(chunk) {
    if (typeof chunk === "object" && chunk && "tokens" in chunk) {
      const tokens = chunk as { tokens: { in: number; out: number } };
      return { inputTokens: tokens.tokens.in, outputTokens: tokens.tokens.out };
    }
    return undefined;
  }
};
```

```ts
await inspectStream(stream(), { adapter, pretty: true });
```

## JSON Export

When --export or exportPath is provided, the JSON file includes:

- startedAt, endedAt, durationMs
- summary: totalChunks, inputTokens, outputTokens, totalTokens
- chunks: array with timestamp, eventType, tokenUsage, chunk

Example snippet:

```json
{
  "startedAt": 1700000000000,
  "endedAt": 1700000000500,
  "durationMs": 500,
  "summary": {
    "totalChunks": 3,
    "inputTokens": 3,
    "outputTokens": 2,
    "totalTokens": 5
  },
  "chunks": [
    {
      "timestamp": 1700000000100,
      "eventType": "start",
      "tokenUsage": { "inputTokens": 3 },
      "chunk": { "event": "start" }
    }
  ]
}
```

## Architecture Overview

- src/core: inspector, stall detector, token tracker
- src/utils: logger and formatter
- src/cli: CLI entry
- src/types: types and adapter contracts

## Development

```bash
npm install
npm run build
npm run test
npm run typecheck
```

## Build

```bash
npm run build
```

## Test

```bash
npm run test
```

## Contributing

See the full guide in CONTRIBUTING.md.
