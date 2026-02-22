export type StallCallback = (idleMs: number) => void;

export class StallDetector {
  private lastChunkAt = 0;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(
    private readonly stallTimeout: number,
    private readonly onStall: StallCallback,
    private readonly now: () => number = () => Date.now()
  ) {}

  start(): void {
    this.lastChunkAt = this.now();
    this.timer = setInterval(() => {
      const idleMs = this.now() - this.lastChunkAt;
      if (idleMs >= this.stallTimeout) {
        this.onStall(idleMs);
      }
    }, this.stallTimeout);
  }

  tick(): void {
    this.lastChunkAt = this.now();
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }
}
