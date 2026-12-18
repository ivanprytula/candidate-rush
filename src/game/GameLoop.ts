/**
 * Fixed-timestep game loop driven by requestAnimationFrame.
 * Simulation steps at a constant dt; rendering happens once per animation frame.
 */
export class GameLoop {
  private rafId: number | null = null;
  private lastTime = 0;
  private accumulator = 0;
  private running = false;

  /** Hard cap on simulation steps per frame to avoid a spiral of death. */
  private static readonly MAX_STEPS = 24;
  /** Largest real-time delta accepted in one frame, seconds. */
  private static readonly MAX_FRAME_DELTA = 0.1;

  constructor(
    private readonly fixedDt: number,
    private readonly update: (dt: number) => void,
    private readonly render: () => void,
  ) {}

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.rafId = requestAnimationFrame(this.frame);
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  get isRunning(): boolean {
    return this.running;
  }

  private frame = (now: number): void => {
    if (!this.running) return;
    let elapsed = (now - this.lastTime) / 1000;
    this.lastTime = now;
    if (elapsed < 0) elapsed = 0;
    if (elapsed > GameLoop.MAX_FRAME_DELTA) elapsed = GameLoop.MAX_FRAME_DELTA;

    this.accumulator += elapsed;
    let steps = 0;
    while (this.accumulator >= this.fixedDt && steps < GameLoop.MAX_STEPS) {
      this.update(this.fixedDt);
      this.accumulator -= this.fixedDt;
      steps++;
    }
    if (steps >= GameLoop.MAX_STEPS) this.accumulator = 0;

    this.render();
    this.rafId = requestAnimationFrame(this.frame);
  };
}
