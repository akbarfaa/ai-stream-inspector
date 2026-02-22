import { Command } from "commander";
import { inspectStream } from "../core/stream-inspector.js";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const mockStream = async function* () {
  yield { event: "start", message: "stream started", usage: { inputTokens: 5 } };
  await delay(150);
  yield { event: "delta", content: "Hello", usage: { outputTokens: 2 } };
  await delay(200);
  yield { event: "delta", content: " world", usage: { outputTokens: 2 } };
  await delay(300);
  yield { event: "end", message: "stream ended", usage: { totalTokens: 9 } };
};

const program = new Command();

program
  .name("ai-stream-inspector")
  .description("Inspect AI streaming responses in real time")
  .option("--pretty", "Pretty print chunks")
  .option(
    "--stall-timeout <ms>",
    "Warn if stream stalls",
    (value: string) => Number(value)
  )
  .option("--export <file>", "Export stream session to JSON");

program.action(
  async (options: { pretty?: boolean; stallTimeout?: number; export?: string }) => {
  const summary = await inspectStream(mockStream(), {
    pretty: Boolean(options.pretty),
    stallTimeout:
      typeof options.stallTimeout === "number" && Number.isFinite(options.stallTimeout)
        ? options.stallTimeout
        : undefined,
    exportPath: options.export
  });

  process.stdout.write(
    [
      "",
      "Summary",
      `Total chunks: ${summary.totalChunks}`,
      `Input tokens: ${summary.inputTokens}`,
      `Output tokens: ${summary.outputTokens}`,
      `Total tokens: ${summary.totalTokens}`,
      `Duration: ${summary.durationMs}ms`,
      ""
    ].join("\n")
  );
  }
);

program.parseAsync(process.argv);
