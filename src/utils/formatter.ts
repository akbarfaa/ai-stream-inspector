import util from "util";

export const safeSerialize = (value: unknown): unknown => {
  const seen = new WeakSet<object>();

  const visit = (input: unknown): unknown => {
    if (typeof input === "bigint") {
      return input.toString();
    }
    if (typeof input === "function") {
      return "[Function]";
    }
    if (typeof input !== "object" || input === null) {
      return input;
    }
    if (seen.has(input)) {
      return "[Circular]";
    }
    seen.add(input);

    if (Array.isArray(input)) {
      return input.map(visit);
    }

    const record: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input)) {
      record[key] = visit(value);
    }
    return record;
  };

  return visit(value);
};

export const safeStringify = (value: unknown, space = 2): string => {
  return JSON.stringify(safeSerialize(value), null, space);
};

export const formatChunk = (chunk: unknown, pretty = false): string => {
  if (!pretty) {
    return safeStringify(chunk, 0);
  }

  try {
    return util.inspect(chunk, { depth: null, colors: true, compact: false });
  } catch {
    return safeStringify(chunk, 2);
  }
};
