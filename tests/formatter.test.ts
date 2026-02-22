import { describe, it, expect } from "vitest";
import { formatChunk } from "../src/utils/formatter.js";

describe("formatChunk", () => {
  it("pretty prints nested objects without [Object]", () => {
    const output = formatChunk({ a: { b: { c: 1 } } }, true);
    const sanitized = output.replace(/\u001b\[[0-9;]*m/g, "");
    expect(sanitized.includes("[Object]")).toBe(false);
    expect(sanitized.includes("c: 1")).toBe(true);
  });

  it("stringifies compact output when pretty is false", () => {
    const output = formatChunk({ a: 1, b: 2 }, false);
    expect(output).toBe('{"a":1,"b":2}');
  });
});
