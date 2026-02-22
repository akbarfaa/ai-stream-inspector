import { describe, it, expect, vi, afterEach } from "vitest";
import { StallDetector } from "../src/core/stall-detector.js";

describe("StallDetector", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("emits stall events after the timeout", () => {
    vi.useFakeTimers();
    let now = 0;
    const stalls: number[] = [];
    const detector = new StallDetector(1000, (idleMs) => stalls.push(idleMs), () => now);

    detector.start();
    now = 1000;
    vi.advanceTimersByTime(1000);
    now = 1500;
    vi.advanceTimersByTime(1000);
    detector.stop();

    expect(stalls.length).toBe(2);
    expect(stalls[0]).toBe(1000);
    expect(stalls[1]).toBe(1500);
  });

  it("resets idle time when ticked", () => {
    vi.useFakeTimers();
    let now = 0;
    const stalls: number[] = [];
    const detector = new StallDetector(1000, (idleMs) => stalls.push(idleMs), () => now);

    detector.start();
    now = 600;
    detector.tick();
    now = 1600;
    vi.advanceTimersByTime(1000);
    detector.stop();

    expect(stalls.length).toBe(1);
    expect(stalls[0]).toBe(1000);
  });
});
