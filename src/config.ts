/**
 * Every tuning knob in the game lives here.
 * Balance changes should never require touching engine or system code.
 */
export const CONFIG = {
  canvas: {
    width: 960,
    height: 540,
    /**
     * Upper bound for the backing-store multiplier. The actual scale adapts to
     * the displayed size and device pixel ratio (see Game), so a phone that
     * letterboxes the canvas does not rasterize 4x more pixels than it shows.
     */
    maxRenderScale: 2,
  },

  /** Screen-space y of the ground surface. */
  groundY: 420,

  /** Fixed simulation step (seconds). Rendering runs at display refresh rate. */
  fixedDt: 1 / 120,

  /** Title-cabinet attract mode. */
  attract: {
    /** Seconds each era stays on screen before the marquee advances. */
    eraSeconds: 9,
  },

  player: {
    width: 36,
    height: 52,
    duckHeight: 24,
    /** The player stays pinned at this screen x; the world scrolls past. */
    screenX: 220,
    /** Multiplier on the level's auto-run speed (0.8 = 20% slower). */
    speedMultiplier: 0.8,
    /** Horizontal steering speed on top of auto-run, px/s (ground and air). */
    horizontalSpeed: 300,
    /** Maximum grounded/airborne jumps before landing. */
    maxJumps: 2,
    /** px/s² */
    gravity: 2400,
    /** Initial upward velocity (negative = up), px/s. Full jump ≈ 127px. */
    jumpVelocity: -780,
    /** Releasing jump early clamps upward speed to this to allow short hops. */
    jumpCutVelocity: -300,
    doubleJumpVelocity: -690,
    /** Forgiving hitbox insets (px). */
    hitboxInsetX: 6,
    hitboxInsetTop: 4,
    hitboxInsetBottom: 2,
  },

  scoring: {
    technology: 5,
    rarityBonus: {
      common: 0,
      rare: 3,
      special: 7,
    },
    fragment: 2,
    milestone: 5,
    specialBonus: 10,
    combinationBonus: 15,
    challengeBonus: 5,
  },

  stumble: {
    /** Points subtracted when the runner clips a physical obstacle. */
    penalty: 10,
    /** Invulnerability window after clipping an obstacle (milliseconds). */
    iframesMs: 800,
    /** Forward-speed multiplier while recovering from a clipped obstacle. */
    slowFactor: 0.75,
    /** How long the post-hit slowdown lasts before normal running resumes (seconds). */
    slowDurationSeconds: 1.2,
  },
  offer: {
    /**
     * Required score = points of all collectibles spawned in the run times
     * (1 + a percentage sampled per run). The bar can sit above or below the
     * maximum loot, which is the joke: the market moves after you do.
     */
    thresholdRandomMin: -0.12,
    thresholdRandomMax: 0.18,
    /** Each point of hidden absurdity raises the bar by this fraction. */
    absurdityPerPoint: 0.012,
    minThreshold: 1,
  },

  spawn: {
    /** First entity placement at the start of a level (world x). */
    firstX: 960,
    /** Stop spawning obstacles/collectibles this far before the finish line. */
    endMargin: 550,
    /** Probability that a spawned collectible fits the selected role's context. */
    roleContextBias: 0.7,
    /** Minimum clearance between spawn slots and milestone triggers. */
    milestoneClearance: 150,
    /** How far past a milestone zone to nudge spawn slots. */
    zoneNudge: 24,
    /** Physical obstacle spacing = speed * [minGapSeconds, maxGapSeconds]. */
    obstacleGapMinSeconds: 1.15,
    obstacleGapJitterSeconds: 0.35,
    /** Collectible spacing after the fragments finish = speed * gapSeconds. */
    collectibleTailSeconds: 0.85,
    /** Chance to repeat the same slot kind twice in a row (otherwise alternate). */
    repeatKindChance: 0.12,
    /** Approximate distance between power-up spawn candidates. */
    powerUpGap: 1850,
    powerUpSize: 30,
    challengeSize: 30,
    collectibleSize: 36,
    collectibleMinLift: 74,
    collectibleLiftRange: 46,
    /** A minority of technologies spawn in a higher, double-jump lane. */
    highCollectibleChance: 0.24,
    highCollectibleMinLift: 145,
    highCollectibleLiftRange: 40,
    fragmentSize: 22,
    fragmentFirstOffset: 96,
    fragmentSpacing: 100,
    fragmentTail: 30,
  },

} as const;
