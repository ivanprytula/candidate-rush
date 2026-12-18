# Career Survival — Iteration 3

A satirical, browser-based 2D platform runner about the job hunt through three eras: **1998** (simpler times), **2010** (digital recruitment) and **2026** (AI, ATS, endless interviews, layoffs and unrealistic expectations).

Iteration 3 establishes the final gameplay identity: choose a role for flavor, collect whatever you like, survive absurd recruitment challenges, and read the complete knowledge you found after the run. Role context can affect spawn frequency but never determines eligibility or the final decision.

## Quick start

```bash
npm install
npm run dev      # Vite dev server, usually http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
npm test         # Vitest unit tests
```

No backend, database or accounts. Desktop browsers only (keyboard controls); external reading links open only when selected. Role selection, high scores, lifetime statistics, discoveries, achievements and the last 20 run outcomes are stored in `localStorage` under `career-survival.save.v4`; v1–v3 saves migrate automatically.

## Controls

| Key | Action |
| --- | --- |
| `SPACE` / `↑` / `W` | Jump (press again in mid-air for a double jump) |
| `←` / `A`, `→` / `D` | Move left / right on the ground and in the air |
| `↓` / `S` | Slide (shrinks the hitbox to duck under meeting walls) |
| `1`–`4` | Choose a response during a recruitment challenge |
| `ESC` | Pause / resume |
| `ESC` during a challenge | Decline to answer (or close its result) |
| `SPACE` / `ENTER` | Dismiss event dialogs, continue from era transition / challenge result / final screen |

Menus are mouse-driven HTML overlays; when the menu opens, focus sits on **Start run**, so `ENTER` / `SPACE` starts immediately with the selected role. During a run, keyboard focus moves to the focusable game canvas so game keys work reliably after starting or resuming; `TAB` is trapped so focus cannot leave the page (switching windows or apps still auto-pauses the game). In menus and overlays `TAB` moves focus between buttons as usual.

## How a run works

1. **Choose a role** from 10 options. Its jokes and weighted content pool add context; there are no required builds or recommended items.
2. **Pick a pace** (Casual, Realistic, Capitalism or AI Apocalypse), then read one short satirical job-market requirement.
3. **Run through 1998 → 2010 → 2026.** Steer, double-jump and slide to collect technologies, tools, concepts, skills and buzzwords. Item names stay above objects; a short mnemonic appears on pickup. Full definitions wait in the journal. Coffee boosts speed, Seniority absorbs one physical collision, and a Referral skips the next obstacle.
4. **Explore fragment combinations.** Collect related fragments for humorous, one-time bonuses. Technologies, fragments and combinations persist in your journal across runs.
5. **Answer recruitment challenges.** Choose one of four responses or decline. There is no technically correct answer; outcomes may reward points, punish honesty, or simply make the recruiter disappear.
6. **Face the market's final decision.** Score nudges offer odds, while hidden absurdity and random events keep the result unpredictable. Endings include offers, rejections, hiring freezes, internal candidates, AI replacement, overqualification and unpaid internships.
7. **Read what you collected.** The results screen groups full definitions by parent technology. Open the journal while paused or browse lifetime discoveries, statistics and achievements in Profile.

### Scoring

| Achievement | Points |
| --- | ---: |
| Common technology collected | +5 |
| Rare technology collected | +8 |
| Special technology collected | +12 |
| Buzzword bonus | +1 |
| Knowledge fragment collected | +2 |
| Milestone reached | +5 |
| Special bonus: all fragments from one technology collected | +10 |
| Knowledge combination unlocked | +15 or +18 |
| Recruitment challenge response | 0–5 |
| Stumble into a physical obstacle | −5, then 25% slower for 1.2s while you recover (plus brief invulnerability) |
| Event obstacle | Penalty varies by event |

Penalties never push the score below zero. Run length varies by difficulty and interview pauses.

The final roll uses the run score as a nudge—not a career-fit evaluation. Difficulty, challenge choices, random events and hidden absurdity modifiers can shift the odds. No role, technology or fragment is a job requirement.

## What is in Iteration 3

- Three historical levels with distinct palettes, speeds, lengths, obstacle pools and milestone lists.
- 10 role presets; 43 collectibles across 11 categories; 129 knowledge fragments with short mnemonics, definitions, difficulty indicators, relationships and optional references.
- Nine data-driven fragment combinations with one-time scoring bonuses.
- Role-weighted collectible spawns without required items, vacancy matching or career-based offer evaluation.
- 8 physical obstacles (including the slide-under MEETING wall), 3 event obstacles, and 3 power-ups.
- Automatic running with progression speed ramp, left/right steering, double jump, slide, collision handling, camera follow, parallax backdrops and procedural Canvas art.
- Four difficulty modes adjust speed, obstacle/event pressure, power-ups, challenges and offer odds.
- Ten absurd recruitment challenges with four choices each and no right answers.
- Ten possible final market outcomes; score is only a light nudge.
- Six humorous achievements, lifetime statistics, a collection profile, per-role bests and the latest 20 run outcomes.
- Visible fragment labels, short collection mnemonics, an in-run Knowledge Journal and full end-of-run definitions.
- Procedural environment props transition within each era (including the 2026 office-to-AI-server-room shift).
- Pause/resume, restart run from pause, return to the home screen from pause, journal access, event dialogs, player-controlled era interstitials, final results with expandable definitions, run-again and change-role actions.
- `localStorage` persistence of role selection, high scores, lifetime statistics, discoveries, interview history and achievements; v1–v3 saves migrate to v4.
- Fixed-timestep game loop (`requestAnimationFrame`), TypeScript strict mode, Vite, no runtime dependencies.

Moving platforms, AI-generated vacancies, job-description parsing, CV import, multiplayer, online leaderboards, authentication and cloud sync remain out of scope.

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
│   ├── Renderer.ts             # Canvas era scenery, illustrated pickups and obstacles, animated runner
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
│   ├── Player.ts  Obstacle.ts  Collectible.ts  KnowledgeFragment.ts
│   ├── Milestone.ts  PowerUp.ts  ChallengePickup.ts
│
├── systems/                    # mechanics layer: rules, no content specifics
│   ├── SpawnSystem.ts          # seeded placement from level + career profile
│   ├── CollectibleSystem.ts    # tech pickup detection
│   ├── KnowledgeSystem.ts      # fragment spawning, tooltips, group special bonus
│   ├── MilestoneSystem.ts      # fires milestones as x is reached
│   ├── EventSystem.ts          # applies event-obstacle penalties
│   ├── ScoringSystem.ts        # categories, penalties, breakdown
│   ├── OfferSystem.ts          # score nudge + unpredictable market ending
│   ├── ChallengeSystem.ts      # absurd recruitment-choice outcomes
│   ├── AchievementSystem.ts    # persistent run/lifetime achievements
│   ├── CombinationSystem.ts    # cross-technology fragment combinations
│   ├── VacancySystem.ts        # satirical job-market context, no skill matching
│   └── PowerUpSystem.ts        # timed and one-use effects
│
├── career/                     # content layer: career profiles
│   ├── CareerProfile.ts        # types
│   └── careerData.ts           # 10 role definitions and contextual item pools
│
├── content/                    # content layer: pure data
│   ├── collectibles.ts  knowledge.ts  knowledgeGraph.ts
│   ├── vacancies.ts  endings.ts  powerUps.ts  challenges.ts  achievements.ts
│   ├── difficulties.ts  obstacles.ts  milestones.ts  rng.ts
│
├── levels/                     # content layer: level configs
│   ├── Level.ts  level1998.ts  level2010.ts  level2026.ts  index.ts
│
└── ui/                         # DOM overlay UI
    ├── dom.ts  index.ts        # helpers + UI bundle factory
    ├── MainMenu.ts             # role selection
    ├── HUD.ts                  # era, progress, score, fragment labels and short toasts
    ├── Dialog.ts               # modal event card
    ├── PauseOverlay.ts  LevelTransition.ts  VacancyBriefing.ts
    ├── ChallengeOverlay.ts  KnowledgeJournal.ts
    ├── ProfileScreen.ts  GameOver.ts
tests/                          # Vitest unit tests
```

The **engine** (`game/`, `render/`, entities) knows nothing about careers, scoring or specific content. **Mechanics** (`systems/`) work on data passed in. **Content** (`content/`, `career/`, `levels/`) is plain data. The game boots with `npm run dev`; assets today are procedural shapes behind the `Sprite` interface (`render/Sprite.ts`), so pixel-art spritesheets can replace them later without touching gameplay code.

### Dev-only debug handle

In dev mode (`npm run dev`) the game instance is exposed as `window.__careerSurvival` for console inspection and QA scripts. It is not attached in production builds.

## Adding or tuning content

Everything gameplay-facing is data-driven. A selected role gently weights the collectible pool; no collectible is required.

- **New collectible**: add a `CollectibleDef` seed to `src/content/collectibles.ts` (unique `id`, `name`, `mnemonic`, `description`, category, rarity, related ids, role context and fragments), add matching `FragmentDef` entries to `src/content/knowledge.ts`, and add the item to relevant role context pools in `src/career/careerData.ts`.
- **Knowledge relationships**: add fragment edges and combinations to `src/content/knowledgeGraph.ts`; integrity and combination requirements are tested.
- **New vacancy flavor**: add a `VacancyTemplate` in `src/content/vacancies.ts`; its requirements are flavor text, never used for scoring.
- **New power-up**: add its definition in `src/content/powerUps.ts`, pickup effect in `PowerUpSystem.ts`, and include it in the pickup renderer/HUD.
- **New interview challenge**: add a `RecruitmentChallengeDef` with four response/outcome pairs to `src/content/challenges.ts`. None are graded as technically correct.
- **New achievement**: add an `AchievementDef` and rule to `src/content/achievements.ts` and `AchievementSystem.ts`.
- **New difficulty**: add a `DifficultyDef` in `src/content/difficulties.ts`; speed, spawn, event, challenge and offer modifiers are consumed by game systems.
- **New role**: add a `CareerDef` to `src/career/careerData.ts` with a funny tagline and contextual collectible ids.
- **New physical or event obstacle**: add an `ObstacleDef` to `src/content/obstacles.ts`, add its id to the relevant level's `obstaclePool`, and give it a look in `OBSTACLE_SPRITES` in `src/render/sprites.ts` (unmapped ids get a generic fallback sprite).
- **New era / level**: add a `LevelConfig` in `src/levels/` (speed, length, palette, event chance/cap, obstacle pool, milestones), add a palette in `src/render/Palette.ts` if needed, and register it in `src/levels/index.ts`. `Game.ts` iterates `LEVELS`; nothing is hardcoded to three levels.
- **Tuning**: jump velocity/gravity, speeds, gaps, collection heights, scoring values, stumble penalty, offer formula parameters and rejection reasons all live in `src/config.ts`.

Milestones and ceilings are guarded by tests (content integrity, spawn spacing, reachability of fragments, offer bounds), so `npm test` will catch most content mistakes such as unknown ids or impossible placements.

## Testing

```bash
npm test
```

108 unit tests cover:

- `collision.test.ts` — AABB overlap, insets, jump heights/airtime, jump cut.
- `scoring.test.ts` — point categories, breakdown consistency, penalty floor at zero, tech mastery totals.
- `offer.test.ts` — score nudges, hidden modifiers, ending variety and simulated odds.
- `spawn.test.ts` — determinism, role-context bias, power-up/challenge placement, bounds, spacing, event caps and max-score sums.
- `knowledge.test.ts` — tech pickup, fragment arcs, reachability, +2/+10 bonus, no double bonus, independent groups, pruning.
- `knowledgeGraph.test.ts` — graph references, valid combinations, potential bonus calculation and one-time combination scoring.
- `vacancy.test.ts` — deterministic job-market flavor with no skill-matching fields.
- `powerUp.test.ts` — coffee duration, one-use charges and reset behavior.
- `challenge.test.ts` — response outcomes without right/wrong grading.
- `achievement.test.ts` — humorous run/lifetime unlock rules.
- `difficulty.test.ts` — four configured modes and fallback behavior.
- `content.test.ts` — expanded catalog metadata/categories, obstacle validity, milestones, palette/pool references and reachability.
- `storage.test.ts` — v1–v3→v4 migration, lifetime statistics, discoveries, run history, corrupted data and throwing storage.
- `player.test.ts` — slower auto-run, ground/air steering, double jump, slide hitbox and stumble recovery.
- `event.test.ts` — event penalty application, zero-score floor, horizontal-only trigger (jumping cannot avoid event obstacles).
- `input.test.ts` — key code normalization, including left/right steering keys and the `event.key` fallback (`Escape` / `Esc`, arrows) when `event.code` is missing or unmapped.

A browser smoke pass verified role selection, the job-market briefing, visible fragment labels, challenge choices, journal access and the final knowledge summary. Full natural-play balance testing remains important.

## Future scope

AI-generated vacancies, job-description parsing, CV import, multiplayer, online leaderboards, authentication, cloud sync and procedural levels remain postponed until playtesting validates the core loop.
