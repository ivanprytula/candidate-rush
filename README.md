# Career Survival — Iteration 1

A satirical, browser-based 2D platform runner about the job hunt through three eras: **1998** (simpler times), **2010** (digital recruitment) and **2026** (AI, ATS, endless interviews, layoffs and unrealistic expectations).

Iteration 1 validates one thing: **is the core gameplay fun enough to make someone want another run?** It is self-contained and content-driven so AI generation, real vacancies, leaderboards and richer educational mechanics can be added later without touching the engine.

## Quick start

```bash
npm install
npm run dev      # Vite dev server, usually http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
npm test         # Vitest unit tests
```

No backend, database, accounts or network calls. Desktop browsers only (keyboard controls). Player preferences and high scores are stored in `localStorage` under `career-survival.save.v1`.

## Controls

| Key | Action |
| --- | --- |
| `SPACE` / `↑` / `W` | Jump (hold for a higher jump, tap for a short hop) |
| `←` / `A`, `→` / `D` | Move left / right on the ground and in the air |
| `↓` / `S` | Duck (shrinks the hitbox; optional) |
| `ESC` | Pause / resume |
| `SPACE` / `ENTER` | Dismiss event dialogs, continue from the era transition, continue on the final screen |

Menus are mouse-driven HTML overlays; when the menu opens, focus sits on **Start run**, so `ENTER` / `SPACE` starts immediately with the selected career and preferences. Toggling an optional chip with the mouse returns focus to Start. During a run, keyboard focus moves to the focusable game canvas so game keys work reliably after starting or resuming; `TAB` is trapped so focus cannot leave the page (switching windows or apps still auto-pauses the game). In menus and overlays `TAB` moves focus between buttons as usual.

## How a run works

1. **Choose a career direction** (7 predefined options, including the joke *Unicorn Engineer* who must collect everything) and toggle which optional collectibles are preferred. Preferred items spawn more often (~70% bias).
2. **Run automatically at 80% of the level speed** through 1998 → 2010 → 2026, steering left or right on the ground or in mid-air to line up optional pickups and knowledge fragments. Collect floating technologies and jump for the knowledge fragments they spawn in an arc ahead. Jump over physical obstacles (including the narrow HIRING FREEZE barrier); clipping one costs points and slows you to 75% speed for 1.2s while you recover. Event obstacles — LAYOFFS and GHOSTING — trigger on horizontal crossing no matter how high you jump, opening a short satirical dialog with a simple score penalty.
3. **Reach milestones** — mostly a toast and +5 points. 1998 has 3, 2010 has 4, and 2026 has 20 (the infographic's list plus three modern indignities), so milestones are events, not 20 unique mechanics.
4. **Final evaluation** — a score breakdown, an offer or a rejection, and the satirical reason. Rejections can happen even with a great score because the offer roll is capped below 100%.

### Scoring

| Achievement | Points |
| --- | ---: |
| Required technology collected | +10 |
| Optional technology collected (also: any off-profile wildcard item) | +5 |
| Knowledge fragment collected | +2 |
| Milestone reached | +5 |
| Special bonus: all fragments from one technology collected | +10 |
| Stumble into a physical obstacle | −5, then 25% slower for 1.2s while you recover (plus brief invulnerability) |
| Event obstacle (layoffs / hiring freeze / ghosting) | −8 / −6 / −5 |

Penalties never push the score below zero. A run lasts roughly 1¾–2 minutes plus dialogs.

### Offer formula

```typescript
offerChance = clamp(0.15 + 0.75 * (score / maxPossibleScore), 0.15, 0.90)
```

`maxPossibleScore` is the total of every point available from what was actually spawned in the run (each spawned technology's base value + all its fragments + its special bonus, plus all milestones). Even a zero score has a 15% chance of an offer, and a perfect run can still be rejected for a reason from `CONFIG.rejectionReasons` — the market is irrational.

## What is in Iteration 1

- Three historical levels with distinct palettes, speeds, lengths, obstacle pools and milestone lists.
- 7 career directions; 22 technologies across 7 categories; 66 knowledge fragments each with a short explanation shown as a pickup tooltip.
- 6 physical obstacles (including the narrow HIRING FREEZE barrier), 2 event obstacles, 30 milestones.
- Automatic running at 80% speed, horizontal steering (ground and air), variable-height jumping, ducking, AABB collision detection, camera follow, parallax backdrop, procedural placeholder art behind a sprite interface.
- Pause/resume, restart run from pause, return to the home screen from pause, event dialogs, player-controlled era interstitials (wait for SPACE/ENTER or the Continue button), final offer/rejection screen with breakdown, run-again (same career) and change-career actions.
- `localStorage` persistence of the last career, per-career preferred collectibles and per-career high scores.
- Fixed-timestep game loop (`requestAnimationFrame`), TypeScript strict mode, Vite, no runtime dependencies.

Intentionally **out of scope**: AI generation, job-description parsing, CV import, multiplayer, leaderboards, auth, quizzes, mobile controls, multiple characters and advanced physics.

## Project structure

```text
index.html
src/
├── main.ts                     # bootstrap: stage scaling, input, Game
├── config.ts                   # ALL tuning constants and formula parameters
├── style.css                   # DOM overlay UI styling
├── storage.ts                  # localStorage persistence with safe fallbacks
│
├── render/                     # engine layer: how things are drawn
│   ├── Renderer.ts             # canvas drawing: backdrop, ground, entities, placeholder player
│   ├── Sprite.ts               # Sprite interface, ShapeSprite, SpriteRegistry
│   ├── sprites.ts              # builds the registry from content (data-driven)
│   └── Palette.ts              # era palettes + category accent colors
│
├── game/                       # engine layer: simulation and flow
│   ├── Game.ts                 # orchestrator, state machine, level flow
│   ├── GameLoop.ts             # fixed-timestep rAF loop
│   ├── Input.ts                # keyboard state with one-shot action presses
│   ├── Camera.ts               # camera follows the player's world x
│   ├── Physics.ts              # gravity, jump, variable jump cut, ground contact
│   └── Collision.ts            # pure AABB helpers
│
├── entities/                   # plain state objects
│   ├── Player.ts  Obstacle.ts  Collectible.ts  KnowledgeFragment.ts  Milestone.ts
│
├── systems/                    # mechanics layer: rules, no content specifics
│   ├── SpawnSystem.ts          # seeded placement from level + career profile
│   ├── CollectibleSystem.ts    # tech pickup detection
│   ├── KnowledgeSystem.ts      # fragment spawning, tooltips, group special bonus
│   ├── MilestoneSystem.ts      # fires milestones as x is reached
│   ├── EventSystem.ts          # applies event-obstacle penalties
│   ├── ScoringSystem.ts        # categories, penalties, breakdown
│   └── OfferSystem.ts          # offer probability + rejection reason
│
├── career/                     # content layer: career profiles
│   ├── CareerProfile.ts        # types
│   └── careerData.ts           # 7 career definitions
│
├── content/                    # content layer: pure data
│   ├── collectibles.ts  knowledge.ts  obstacles.ts  milestones.ts  rng.ts
│
├── levels/                     # content layer: level configs
│   ├── Level.ts  level1998.ts  level2010.ts  level2026.ts  index.ts
│
└── ui/                         # DOM overlay UI
    ├── dom.ts  index.ts        # helpers + UI bundle factory
    ├── MainMenu.ts             # career + preferred collectible picker
    ├── HUD.ts                  # era, progress, score, fragments, toasts
    ├── Dialog.ts               # modal event card
    ├── PauseOverlay.ts  LevelTransition.ts  GameOver.ts
tests/                          # Vitest unit tests (86 tests)
```

The **engine** (`game/`, `render/`, entities) knows nothing about careers, scoring or specific content. **Mechanics** (`systems/`) work on data passed in. **Content** (`content/`, `career/`, `levels/`) is plain data. The game boots with `npm run dev`; assets today are procedural shapes behind the `Sprite` interface (`render/Sprite.ts`), so pixel-art spritesheets can replace them later without touching gameplay code.

### Dev-only debug handle

In dev mode (`npm run dev`) the game instance is exposed as `window.__careerSurvival` for console inspection and QA scripts. It is not attached in production builds.

## Adding or tuning content

Everything gameplay-facing is data-driven; no new mechanics code is needed for new content.

- **New technology**: add a `CollectibleDef` to `src/content/collectibles.ts` (unique `id`, `name`, `category`, `rarity`, `careers`, `fragments`), add the matching `FragmentDef` entries to `src/content/knowledge.ts`, and reference the id in a career's `required` or `optional` list in `src/career/careerData.ts`. A category diamond sprite already exists for each category.
- **New career**: add a `CareerDef` to `src/career/careerData.ts`. The menu, spawn pools and scoring pick it up automatically.
- **New physical or event obstacle**: add an `ObstacleDef` to `src/content/obstacles.ts`, add its id to the relevant level's `obstaclePool`, and give it a look in `OBSTACLE_SPRITES` in `src/render/sprites.ts` (unmapped ids get a generic fallback sprite).
- **New era / level**: add a `LevelConfig` in `src/levels/` (speed, length, palette, event chance/cap, obstacle pool, milestones), add a palette in `src/render/Palette.ts` if needed, and register it in `src/levels/index.ts`. `Game.ts` iterates `LEVELS`; nothing is hardcoded to three levels.
- **Tuning**: jump velocity/gravity, speeds, gaps, collection heights, scoring values, stumble penalty, offer formula parameters and rejection reasons all live in `src/config.ts`.

Milestones and ceilings are guarded by tests (content integrity, spawn spacing, reachability of fragments, offer bounds), so `npm test` will catch most content mistakes such as unknown ids or impossible placements.

## Testing

```bash
npm test
```

86 unit tests cover:

- `collision.test.ts` — AABB overlap, insets, jump heights/airtime, jump cut.
- `scoring.test.ts` — point categories, breakdown consistency, penalty floor at zero, tech mastery totals.
- `offer.test.ts` — probability bounds, forced offers/rejections, satirical rejection at perfect score, simulated odds.
- `spawn.test.ts` — determinism, bounds, milestone clearance, obstacle spacing, event caps, max-score sums, preference bias, full-catalog unicorn.
- `knowledge.test.ts` — tech pickup, fragment arcs, reachability, +2/+10 bonus, no double bonus, independent groups, pruning.
- `content.test.ts` — catalog integrity, careers, obstacle validity, level order/milestone counts, palette/pool references, jump-clearability.
- `storage.test.ts` — persistence, high-score rules, corrupted data handling, throwing storage.
- `player.test.ts` — 20% slower default running speed, left/right steering on the ground and in the air, world-start clamp, ×0.75 post-hit slowdown for 1.2s then full speed, slowdown extension on a second hit, jumping unaffected while slowed, reset.
- `event.test.ts` — event penalty application, zero-score floor, horizontal-only trigger (jumping cannot avoid event obstacles).
- `input.test.ts` — key code normalization, including left/right steering keys and the `event.key` fallback (`Escape` / `Esc`, arrows) when `event.code` is missing or unmapped.

A manual browser smoke test during development drove the built game with keyboard events from the menu through a naturally played 1998 level, a layoffs dialog, all transitions, the final evaluation, replay, pause/resume/restart and a reload with persisted preferences and high score.

## The feel check (what to do next)

Iteration 1's job is not to be a finished product — it is to answer whether a run makes you want another one. Play 5–10 runs and tune **only `src/config.ts`** until it feels right:

- Jump responsiveness: `player.jumpVelocity`, `gravity`, `jumpCutVelocity` (full jump ≈ 127px, airtime ≈ 0.65s at defaults).
- Obstacle spacing and warning time: `spawn.obstacleGapMinSeconds`, `obstacleGapJitterSeconds`.
- Collectible/fragment rhythm: `collectibleLiftRange`, `fragmentFirstOffset`, `fragmentSpacing`, `collectibleTailSeconds`.
- Pacing: level `speed` / `length`, event chance and caps.
- Stakes: `stumble.penalty`, `iframesMs`, `slowFactor`, `slowDurationSeconds`, event penalties, and the `offer` weights/cap.

The game is intentionally a no-death runner: obstacles cause stumbles and score loss rather than ending the run, which keeps retries frictionless. If playtesting shows that lacks tension, that is the first rule worth experimenting with (for example, ending the run after repeated stumbles in 2026) — and it should be driven by what the feel check reveals rather than added pre-emptively.
