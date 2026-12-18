# Career Survival — Iteration 2

A satirical, browser-based 2D platform runner about the job hunt through three eras: **1998** (simpler times), **2010** (digital recruitment) and **2026** (AI, ATS, endless interviews, layoffs and unrealistic expectations).

Iteration 1 established the playable runner. Iteration 2 adds deeper collection, knowledge relationships, a run-long vacancy, and power-ups while keeping all content local and data-driven.

## Quick start

```bash
npm install
npm run dev      # Vite dev server, usually http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
npm test         # Vitest unit tests
```

No backend, database or accounts. Desktop browsers only (keyboard controls); external reading links open only when selected. Preferences, high scores and discovered knowledge are stored in `localStorage` under `career-survival.save.v2`; existing v1 saves migrate automatically.

## Controls

| Key | Action |
| --- | --- |
| `SPACE` / `↑` / `W` | Jump (press again in mid-air for a double jump) |
| `←` / `A`, `→` / `D` | Move left / right on the ground and in the air |
| `↓` / `S` | Slide (shrinks the hitbox to duck under meeting walls) |
| `ESC` | Pause / resume |
| `SPACE` / `ENTER` | Dismiss event dialogs, continue from the era transition, continue on the final screen |

Menus are mouse-driven HTML overlays; when the menu opens, focus sits on **Start run**, so `ENTER` / `SPACE` starts immediately with the selected career and preferences. Toggling an optional chip with the mouse returns focus to Start. During a run, keyboard focus moves to the focusable game canvas so game keys work reliably after starting or resuming; `TAB` is trapped so focus cannot leave the page (switching windows or apps still auto-pauses the game). In menus and overlays `TAB` moves focus between buttons as usual.

## How a run works

1. **Choose a career preset** (7 options, including the joke *Unicorn Engineer*) and toggle preferred skills. Preferred items spawn more often (~70% bias).
2. **Review one generated vacancy** before the run. Its required skills are guaranteed to appear in the opening era; its requirements stay visible in the HUD through all three eras.
3. **Run through 1998 → 2010 → 2026.** Auto-run starts at 80% level speed and ramps slightly within each era. Steer, double-jump, or slide to collect technologies and their knowledge fragments. Coffee boosts speed, Seniority absorbs one physical collision, and a Referral skips the next obstacle. Existing event obstacles still pause for a short satirical dialog unless a Referral skips them.
4. **Build skill and knowledge matches.** Related fragments can unlock one-time combinations such as Async Systems or Database Performance. Technology, fragment and combination discoveries persist between runs.
5. **Get the final evaluation.** Skill Match, Knowledge and Career Progression each contribute to offer probability. Even a strong application can be rejected by an unexpected restructuring.

### Scoring

| Achievement | Points |
| --- | ---: |
| Required technology collected | +10 |
| Optional technology collected (also: any off-profile wildcard item) | +5 |
| Knowledge fragment collected | +2 |
| Milestone reached | +5 |
| Special bonus: all fragments from one technology collected | +10 |
| Knowledge combination unlocked | +15 |
| Stumble into a physical obstacle | −5, then 25% slower for 1.2s while you recover (plus brief invulnerability) |
| Event obstacle | Penalty varies by event |

Penalties never push the score below zero. A run lasts roughly 1¾–2 minutes plus dialogs.

### Offer formula

```typescript
overallMatch = 0.45 * skillMatch + 0.30 * knowledge + 0.25 * careerProgression
offerChance = clamp(0.15 + 0.75 * (overallMatch / 100), 0.15, 0.90)
```

Each evaluation dimension is a percentage. A successful offer roll can still be overridden by an 8% organizational-restructuring event. The final screen shows the run score against its possible total, including spawned technologies, fragments, milestones and achievable combinations.

## What is in Iteration 2

- Three historical levels with distinct palettes, speeds, lengths, obstacle pools and milestone lists.
- 7 career presets; 29 technologies across 10 categories; 87 knowledge fragments with explanations, relationships and optional reading references.
- Four data-driven knowledge combinations with one-time scoring bonuses.
- A generated vacancy per run, guaranteed required-skill spawns, live HUD match tracking and three-dimensional final evaluation.
- 8 physical obstacles (including the slide-under MEETING wall), 3 event obstacles, and 3 power-ups.
- Automatic running with progression speed ramp, left/right steering, double jump, slide, collision handling, camera follow, parallax backdrops and procedural Canvas art.
- Pause/resume, restart run from pause, return to the home screen from pause, event dialogs, player-controlled era interstitials (wait for SPACE/ENTER or the Continue button), final offer/rejection screen with breakdown, run-again (same career) and change-career actions.
- `localStorage` persistence of career preferences, high scores, discovered technologies/fragments and unlocked combinations; v1 saves migrate to v2.
- Fixed-timestep game loop (`requestAnimationFrame`), TypeScript strict mode, Vite, no runtime dependencies.

Iteration 2.5: knowledge challenges, achievements/run history, difficulty modes, moving platforms, and environmental transitions. AI generation, job-description parsing, CV import, multiplayer, leaderboards, authentication, and cloud sync remain out of scope.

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
│   ├── Player.ts  Obstacle.ts  Collectible.ts  KnowledgeFragment.ts  Milestone.ts  PowerUp.ts
│
├── systems/                    # mechanics layer: rules, no content specifics
│   ├── SpawnSystem.ts          # seeded placement from level + career profile
│   ├── CollectibleSystem.ts    # tech pickup detection
│   ├── KnowledgeSystem.ts      # fragment spawning, tooltips, group special bonus
│   ├── MilestoneSystem.ts      # fires milestones as x is reached
│   ├── EventSystem.ts          # applies event-obstacle penalties
│   ├── ScoringSystem.ts        # categories, penalties, breakdown
│   ├── OfferSystem.ts          # evaluation-based offer probability
│   ├── CombinationSystem.ts    # cross-technology fragment combinations
│   ├── VacancySystem.ts        # seeded vacancy + skill-match scoring
│   └── PowerUpSystem.ts        # timed and one-use effects
│
├── career/                     # content layer: career profiles
│   ├── CareerProfile.ts        # types
│   └── careerData.ts           # 7 career definitions
│
├── content/                    # content layer: pure data
│   ├── collectibles.ts  knowledge.ts  knowledgeGraph.ts
│   ├── vacancies.ts  powerUps.ts  obstacles.ts  milestones.ts  rng.ts
│
├── levels/                     # content layer: level configs
│   ├── Level.ts  level1998.ts  level2010.ts  level2026.ts  index.ts
│
└── ui/                         # DOM overlay UI
    ├── dom.ts  index.ts        # helpers + UI bundle factory
    ├── MainMenu.ts             # career + preferred collectible picker
    ├── HUD.ts                  # era, progress, score, fragments, toasts
    ├── Dialog.ts               # modal event card
    ├── PauseOverlay.ts  LevelTransition.ts  VacancyBriefing.ts  GameOver.ts
tests/                          # Vitest unit tests
```

The **engine** (`game/`, `render/`, entities) knows nothing about careers, scoring or specific content. **Mechanics** (`systems/`) work on data passed in. **Content** (`content/`, `career/`, `levels/`) is plain data. The game boots with `npm run dev`; assets today are procedural shapes behind the `Sprite` interface (`render/Sprite.ts`), so pixel-art spritesheets can replace them later without touching gameplay code.

### Dev-only debug handle

In dev mode (`npm run dev`) the game instance is exposed as `window.__careerSurvival` for console inspection and QA scripts. It is not attached in production builds.

## Adding or tuning content

Everything gameplay-facing is data-driven. Career preferences tune spawn weighting; vacancy-required skills are guaranteed into the opening era.

- **New technology**: add a `CollectibleDef` seed to `src/content/collectibles.ts` (unique `id`, `name`, `description`, `category`, `rarity`, related ids, careers and fragments), add matching `FragmentDef` entries to `src/content/knowledge.ts`, and reference the id in a career's `required` or `optional` list in `src/career/careerData.ts`.
- **Knowledge relationships**: add fragment edges and combinations to `src/content/knowledgeGraph.ts`; integrity and combination requirements are tested.
- **New vacancy style**: add a `VacancyTemplate` in `src/content/vacancies.ts`; skills are generated from the selected career preset.
- **New power-up**: add its definition in `src/content/powerUps.ts`, pickup effect in `PowerUpSystem.ts`, and include it in the pickup renderer/HUD.
- **New career**: add a `CareerDef` to `src/career/careerData.ts`. The menu, spawn pools and scoring pick it up automatically.
- **New physical or event obstacle**: add an `ObstacleDef` to `src/content/obstacles.ts`, add its id to the relevant level's `obstaclePool`, and give it a look in `OBSTACLE_SPRITES` in `src/render/sprites.ts` (unmapped ids get a generic fallback sprite).
- **New era / level**: add a `LevelConfig` in `src/levels/` (speed, length, palette, event chance/cap, obstacle pool, milestones), add a palette in `src/render/Palette.ts` if needed, and register it in `src/levels/index.ts`. `Game.ts` iterates `LEVELS`; nothing is hardcoded to three levels.
- **Tuning**: jump velocity/gravity, speeds, gaps, collection heights, scoring values, stumble penalty, offer formula parameters and rejection reasons all live in `src/config.ts`.

Milestones and ceilings are guarded by tests (content integrity, spawn spacing, reachability of fragments, offer bounds), so `npm test` will catch most content mistakes such as unknown ids or impossible placements.

## Testing

```bash
npm test
```

105 unit tests cover:

- `collision.test.ts` — AABB overlap, insets, jump heights/airtime, jump cut.
- `scoring.test.ts` — point categories, breakdown consistency, penalty floor at zero, tech mastery totals.
- `offer.test.ts` — probability bounds, evaluation dimensions, restructuring override, simulated odds.
- `spawn.test.ts` — determinism, vacancy guarantees, power-up placement, bounds, milestone clearance, obstacle spacing, event caps, max-score sums and preference bias.
- `knowledge.test.ts` — tech pickup, fragment arcs, reachability, +2/+10 bonus, no double bonus, independent groups, pruning.
- `knowledgeGraph.test.ts` — graph references, valid combinations, potential bonus calculation and one-time combination scoring.
- `vacancy.test.ts` — seeded preset-aware vacancies and weighted skill-match scoring.
- `powerUp.test.ts` — coffee duration, one-use charges and reset behavior.
- `content.test.ts` — expanded catalog metadata/categories, obstacle validity, milestones, palette/pool references and reachability.
- `storage.test.ts` — v1→v2 migration, persistent discoveries, corrupted data and throwing storage.
- `player.test.ts` — slower auto-run, ground/air steering, double jump, slide hitbox and stumble recovery.
- `event.test.ts` — event penalty application, zero-score floor, horizontal-only trigger (jumping cannot avoid event obstacles).
- `input.test.ts` — key code normalization, including left/right steering keys and the `event.key` fallback (`Escape` / `Esc`, arrows) when `event.code` is missing or unmapped.

A browser smoke pass verified career selection, the vacancy briefing, live HUD tracking and the final evaluation; the browser console reported no errors. Full natural-play balance testing remains important before Iteration 2.5.

## Iteration 2.5

Knowledge challenges, achievements/run history, difficulty modes, moving platforms and environmental transitions are intentionally postponed until the Iteration 2 core has been playtested.
