# Candidate Rush — Iteration 3

A satirical, browser-based 2D platform runner about the job hunt through **1998** (simpler times), **2010** (digital recruitment) and **2026** (AI, ATS, endless interviews, layoffs and unrealistic expectations), with an optional **2030** gauntlet (verified humans only) you can continue into after seeing your provisional verdict.

Iteration 3 establishes the final gameplay identity: play one software developer across the standard three eras, optionally continue into 2030, collect any hard or soft skill you like, survive absurd recruitment challenges, and read the complete knowledge you found after the run. Your starter kit can affect spawn frequency but never determines eligibility or the final decision. The required score is sampled from the loot in each run plus a random percent — the market moves after you do. Only discoveries, achievements, completed interviews and a rejection streak are saved; scores and run history are not.

## Quick start

```bash
npm install
npm run dev      # Vite dev server, usually http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
npm test         # Vitest unit tests
npm run typecheck
```

`npm install` points git at `.githooks/` via the `prepare` script, so the pre-commit hook (typecheck + tests) is active automatically. Re-enable it with `npm run hooks:install` if needed.

No backend, database or accounts. Keyboard-first and phone-first, with on-screen controls on touch devices; external reading links open only when selected. Difficulty preference, discoveries, achievements, completed interview prompts and the rejection streak are stored in `localStorage` under `candidate-rush.save.v5`; earlier saves (v4/v3/v2/v1, including the previous `career-survival.save.*` keys) migrate automatically.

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

The title screen is an arcade-cabinet attract mode; role and market selection live on a separate application screen. Menus are HTML overlays and work with mouse or keyboard: `ENTER` opens the application form, arrow keys browse the ten applicant cards, and `ESC` returns to the title. Focus starts on the main action of each screen. During a run, keyboard focus moves to the focusable game canvas so game keys work reliably after starting or resuming; `TAB` is trapped so focus cannot leave the page (switching windows or apps still auto-pauses the game). In menus and overlays `TAB` moves focus between buttons as usual.

## How a run works

1. **Meet one software developer.** You do not choose a role; their starter kit gently biases what appears, but nothing is required or recommended.
2. **Pick a pace** (Casual, Realistic, Capitalism or AI Apocalypse), then read one short satirical job-market requirement.
3. **Run through 1998 → 2010 → 2026.** At the provisional verdict, either take that result or continue into the faster, obstacle-dense, AI-heavy **2030** gauntlet. Steer, double-jump and slide to collect technologies, tools, concepts, skills and buzzwords. Item names stay above objects; a short mnemonic appears on pickup. Full definitions wait in the journal. Coffee boosts speed, Seniority absorbs one physical collision, and a Referral skips the next obstacle.
4. **Explore fragment combinations.** Collect related fragments for humorous, one-time bonuses. Technologies, fragments and combinations persist in your journal across runs.
5. **Answer recruitment challenges.** Choose one of four responses or decline. There is no technically correct answer; outcomes may reward points, punish honesty, or simply make the recruiter disappear.
6. **Face the market's final decision.** The required score is sampled from the loot in the run plus a random percent; hidden absurdity and events shift the bar. Endings include offers, rejections, hiring freezes, internal candidates, AI replacement, overqualification and unpaid internships.
7. **Read what you collected.** The results screen groups full definitions by parent technology and shows a market verdict. Open the journal while paused or browse discoveries, achievements and your dossier rank in Profile.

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
- One fixed software developer; 46 collectibles across 11 categories (including new soft-skill items); 138 knowledge fragments with short mnemonics, definitions, difficulty indicators, relationships and optional references.
- Nine data-driven fragment combinations with one-time scoring bonuses.
- Role-weighted collectible spawns without required items, vacancy matching or career-based offer evaluation.
- 8 physical obstacles (including the slide-under MEETING wall), 3 event obstacles, and 3 power-ups.
- Automatic running with progression speed ramp, left/right steering, double jump, slide, collision handling, camera follow, parallax backdrops and procedural Canvas art.
- Four difficulty modes adjust speed, obstacle/event pressure, power-ups, challenges and the offer bar.
- Ten absurd recruitment challenges with four choices each and no right answers.
- Ten possible final market outcomes; the required score is the run's available loot plus a random percent.
- Six humorous achievements, a dossier rank derived from collection, a collection profile, and 21 labeled combinations — nine scoring combos plus twelve label-only bizarre ones.
- Visible fragment labels, short collection mnemonics, an in-run Knowledge Journal and full end-of-run definitions.
- Procedural environment props transition within each era (including the 2026 office-to-AI-server-room shift).
- Pause/resume, restart run from pause, return to the home screen from pause, journal access, event dialogs, player-controlled era interstitials, final results with a market verdict, shareable receipt links, run-again and home actions.
- `localStorage` persistence of discoveries, achievements, completed interviews, a rejection streak and difficulty only; scores and run history are not saved. Older saves migrate their collection and achievements forward.
- Fixed-timestep game loop (`requestAnimationFrame`), TypeScript strict mode, Vite, no runtime dependencies.

Moving platforms, AI-generated vacancies, job-description parsing, CV import, multiplayer, online leaderboards, authentication and cloud sync remain out of scope.

## Project structure

```text
index.html
src/
├── main.ts                     # bootstrap: stage scaling, input, Game
├── config.ts                   # ALL tuning constants and formula parameters
├── style.css                   # global tokens + DOM overlay UI styling
├── storage.ts                  # localStorage persistence with safe fallbacks
│
├── render/                     # engine layer: how things are drawn
│   ├── Renderer.ts             # Canvas era scenery, illustrated pickups and obstacles, animated runner
│   ├── Sprite.ts               # Sprite interface, ShapeSprite, SpriteRegistry
│   ├── sprites.ts              # builds the registry from content (data-driven)
│   ├── LogoRegistry.ts         # preloads and draws official technology marks
│   ├── logos.ts                # collectible id → brand mark manifest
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
│   └── careerData.ts           # the single software developer and starter-kit pool
│
├── content/                    # content layer: pure data
│   ├── collectibles.ts  knowledge.ts  knowledgeGraph.ts
│   ├── vacancies.ts  endings.ts  powerUps.ts  challenges.ts  achievements.ts
│   ├── difficulties.ts  obstacles.ts  milestones.ts  rng.ts
│
├── levels/                     # content layer: level configs
│   ├── Level.ts  level1998.ts  level2010.ts  level2026.ts  index.ts
│
├── i18n/                       # EN/UA dictionaries and content-copy lookups
│   ├── index.ts                # locale state, t(), plural helper, persistence
│   ├── en.ts  uk.ts            # UI chrome messages
│   └── content.ts              # UA copy for levels, vacancies, endings, ranks, …
│
└── ui/                         # DOM overlay UI
    ├── dom.ts  index.ts        # helpers + UI bundle factory
    ├── MainMenu.ts             # attract-mode cabinet + application form
    ├── menu.css                # title cabinet, applicant cards, applicant file
    ├── careerIcons.ts          # ten role marks and file codes
    ├── HUD.ts                  # era, progress, score, fragment labels and short toasts
    ├── Dialog.ts               # modal event card
    ├── PauseOverlay.ts  LevelTransition.ts  VacancyBriefing.ts
    ├── ChallengeOverlay.ts  KnowledgeJournal.ts
    ├── ProfileScreen.ts  GameOver.ts
tests/                          # Vitest unit tests
e2e/                            # Playwright browser tests
playwright.config.ts            # Desktop + mobile projects, dev-server reuse
.githooks/pre-commit            # typecheck + tests before committing
.github/workflows/ci.yml        # typecheck, tests, build; Chromium e2e job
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
- **New starter-kit item**: add a collectible id to `CAREER.contextCollectibles` in `src/career/careerData.ts`; there are no selectable roles.
- **New physical or event obstacle**: add an `ObstacleDef` to `src/content/obstacles.ts`, add its id to the relevant level's `obstaclePool`, and give it a look in `OBSTACLE_SPRITES` in `src/render/sprites.ts` (unmapped ids get a generic fallback sprite).
- **New era / level**: add a `LevelConfig` in `src/levels/` (speed, length, palette, attract ad, event chance/cap, obstacle pool, milestones, plus optional `featuredCollectibles`/`featuredBias`, `slotPattern` and `obstacleGapMultiplier`) and register it in `src/levels/index.ts`. Standard eras go in `BASE_LEVELS`; opt-in eras stay in `LEVELS` only. Add a palette entry in `src/render/Palette.ts` with `accent`/`accentSecondary`; optionally add a background-prop drawer to `ENVIRONMENT_PROPS` and a tint to `ENVIRONMENT_TINT` in `src/render/Renderer.ts`. Attract-mode bulbs, billboard copy, HUD colours and the per-era e2e tests/tags are generated from `LEVELS`, so they need no manual edits. For a dedicated npm filter script, add `test:e2e:<era-id>` using `--grep @<era-id>`.
- **Tuning**: jump velocity/gravity, speeds, gaps, collection heights, scoring values, stumble penalty, offer formula parameters and rejection reasons all live in `src/config.ts`.

Milestones and ceilings are guarded by tests (content integrity, spawn spacing, reachability of fragments, offer bounds), so `npm test` will catch most content mistakes such as unknown ids or impossible placements.

## Localization (EN / UA)

The title screen has an `EN | UA` toggle. The choice is stored in
`localStorage` under `candidate-rush.locale` (separate from the save file), and
`html[lang]` follows it; switching reloads the page so every overlay is rebuilt
in the new language. English is the default.

- UI chrome lives in `src/i18n/en.ts` and `src/i18n/uk.ts`. English is the
  source of truth; the Ukrainian table is typed against its keys, so a missing
  key fails `npm run typecheck`.
- Content copy (level titles, era labels, attract ads, vacancies, achievements,
  challenges, endings, ranks and the career file) stays canonical English in
  `src/content/` and is translated by id in `src/i18n/content.ts`. Unknown ids
  fall back to English.
- Ukrainian plural forms come from `Intl.PluralRules` through `tp()`.
- Cyrillic subsets for IBM Plex Sans/Mono/Serif are committed in
  `public/fonts`. Bowlby One SC is Latin-only, so UA headings use Plex Sans 700
  while the wordmark keeps the arcade face.
- Scores keep `en-US` digit grouping so numbers do not change width between
  languages.

## Testing

```bash
npm test        # Vitest unit and integration tests
npm run test:e2e  # Playwright browser tests (Chromium)
npm run test:e2e:levels  # Only the per-era tests
npm run test:e2e:1998  # Only the 1998 era (also :2010, :2026, :2030, :optional, :toast)
npm run test:e2e:touch  # Phone project (touch-only cases)
npm run test:e2e:keyboard  # Keyboard-first regression cases
npm run test:e2e:i18n  # EN/UA toggle and layout-stability cases
```

The Playwright suite in `e2e/` covers the attract-mode cabinet (including the
2× canvas backing store), a single software-developer dossier, every market-condition
stamp, submitting an application, a complete run with the optional 2030 era through to the final
market decision, shareable receipt links, and opening the journal and player record from the results
screen. It reuses a running dev server on port 5173 when there is one.

Game-era tests in `e2e/levels.spec.ts` are tagged `@1998`, `@2010`, `@2026` and
`@2030`; the optional verdict/continue flow is tagged `@optional`, the sticker
toast treatment is `@toast`, and the full run tests are tagged `@full-run`. Keyboard
regressions are `@keyboard` (desktop project); touch cases are `@touch`
(portrait phone project). Filter any tag directly with
`npx playwright test --grep @2010`, or use the scripts above.

The game is keyboard-first and phone-first: every action has a keyboard path
(Space/W jump, A/D steer, S slide, 1–4 answer, Esc pause/decline), and phones
get an auto-detected on-screen pad with a manual **Auto / On / Off** toggle in
the Pause overlay. The 960×540 canvas is letterboxed on phones while HTML UI
is laid out in device pixels with 44px tap targets.

138 unit tests cover:

- `collision.test.ts` — AABB overlap, insets, jump heights/airtime, jump cut.
- `scoring.test.ts` — point categories, breakdown consistency, penalty floor at zero, tech mastery totals.
- `offer.test.ts` — sampled offer bar, difficulty/absurdity shifts and ending variety.
- `spawn.test.ts` — determinism, role-context bias, power-up/challenge placement, bounds, spacing, event caps and max-score sums.
- `knowledge.test.ts` — tech pickup, fragment arcs, reachability, +2/+10 bonus, no double bonus, independent groups, pruning.
- `knowledgeGraph.test.ts` — graph references, valid combinations, potential bonus calculation and one-time combination scoring.
- `vacancy.test.ts` — deterministic job-market flavor with no skill-matching fields.
- `powerUp.test.ts` — coffee duration, one-use charges and reset behavior.
- `challenge.test.ts` — response outcomes without right/wrong grading.
- `achievement.test.ts` — humorous run/lifetime unlock rules.
- `difficulty.test.ts` — four configured modes and fallback behavior.
- `content.test.ts` — expanded catalog metadata/categories, obstacle validity, milestones, palette/pool references and reachability.
- `storage.test.ts` — legacy save migration of collection and achievements, streak, discoveries, corrupted data and throwing storage.
- `player.test.ts` — slower auto-run, ground/air steering, double jump, slide hitbox and stumble recovery.
- `event.test.ts` — event penalty application, zero-score floor, horizontal-only trigger (jumping cannot avoid event obstacles).
- `input.test.ts` — key code normalization, including left/right steering keys and the `event.key` fallback (`Escape` / `Esc`, arrows) when `event.code` is missing or unmapped.
- `i18n.test.ts` — EN/UA catalog parity, placeholders, Ukrainian plurals, locale storage and UA coverage of every level, vacancy, achievement, challenge, ending, rank and career.

A browser smoke pass verified the single dossier, the job-market briefing, visible fragment labels, challenge choices, journal access and the final knowledge summary. Full natural-play balance testing remains important.

## Tooling and CI

- **Pre-commit:** `.githooks/pre-commit` runs `npm run typecheck` and `npm test`. It is installed by the `prepare` script (`git config core.hooksPath .githooks`); use `git commit --no-verify` to skip it deliberately.
- **GitHub Actions:** `.github/workflows/ci.yml` runs typecheck, tests and the production build on Node 20 and 22, plus the Playwright Chromium suite, for every pull request and every push to `main`.

## Deployment

The game is deployed as a static site on Firebase Hosting (project `candidate-rush`, site `https://candidate-rush.web.app`). Configuration lives in `firebase.json` (serves `dist/`, SPA rewrites, cache headers) and `.firebaserc` (default project).

```bash
npm run deploy          # build and deploy to https://candidate-rush.web.app
npm run deploy:preview  # build and deploy to a temporary preview channel (7 days)
```

One-time machine setup: `npm install -g firebase-tools` and `firebase login`.

## Credits

- **Display type:** Bowlby One SC (SIL Open Font License), self-hosted in `public/fonts/`.
- **UI type:** IBM Plex Sans, IBM Plex Mono and IBM Plex Serif (SIL Open Font License), self-hosted in `public/fonts/`.
- **Technology marks:** [Devicon](https://devicon.dev) (MIT), stored in `public/logos/`. All product names and logos are trademarks of their respective owners and are used only to identify the technologies.
- **Asset sizing:** logos are SVGO-minified and fonts are subset to the glyphs the game uses. If you add new characters, rerun `scripts/subset-fonts.py` (requires `fonttools` and `brotli`).

## Future scope

AI-generated vacancies, job-description parsing, CV import, multiplayer, online leaderboards, authentication, cloud sync and procedural levels remain postponed until playtesting validates the core loop.
