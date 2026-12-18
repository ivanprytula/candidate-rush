# 2030 era — initial implementation plan

Status: **implemented**. This document was the implementation spec for the fourth era and is grounded in the current architecture (`LEVELS`, `LevelConfig`, `PALETTES`, `ENVIRONMENT_PROPS`, content catalogs, and the integrity tests in `tests/content.test.ts`).

## 1. Creative thesis and emotional goal

2030 is the logical endpoint of the joke that starts in 1998: the candidate is no longer applying to a company, they are applying to a system that has already decided what a human is worth. The runner is the **same Software Developer** from the new single-role pivot — their hard skills (Python, TypeScript, SQL, Docker, Git, system design) and soft skills (communication, ownership, feedback, boundaries, negotiation) have accumulated across all three earlier eras. In 2030 those skills still count, but the gatekeeper is an agent that was trained on people like them.

- **Tone:** relaxed, fun, self-ironic. The humor is bureaucratic and deadpan, not dystopian dread. Nobody is villainous; the process is just absurdly polite and automated.
- **Emotional beat:** the player should laugh at the CAPTCHA, wince at "train your replacement," and feel the quiet insult of "verified human · still not hired." The cruelty is the *politeness* of the rejection.
- **Satire targets:** verification theatre, AI panels interviewing humans, one-way video, AI-use waivers, avatar-only teams, automated decisions with no escalation path.
- **Narrative arc across four eras:** 1998 paper → 2010 portals → 2026 server racks → 2030 holographic booths and "HUMAN VERIFIED" turnstiles. The scenery keeps getting more automated while the player never changes.

## 2. The level config (`src/levels/level2030.ts` — new file)

```ts
import type { LevelConfig } from './Level';
import { MILESTONES_2030 } from '../content/milestones';

export const level2030: LevelConfig = {
  id: '2030',
  title: 'Verified humans only',
  eraLabel: '2030 — verified humans only',
  speed: 288,
  length: 14200,
  palette: '2030',
  attractAd: {
    kicker: 'NOW HIRING',
    line: 'AI TRAINER · HUMAN BACKUP',
    fine: 'Must pass a test administered by the position you are replacing.',
  },
  eventChance: 0.3,
  maxEvents: 3,
  obstaclePool: [
    'paperwork',
    'ats-wall',
    'ai-replacement',
    'unpaid-assignment',
    'unrealistic-requirements',
    'portfolio-stack',
    'calendar-wall',
    'hiring-freeze',
    'layoffs',
    'ghosting',
    'recruiter-screen',
  ],
  milestones: MILESTONES_2030,
};
```

Why these numbers satisfy the current invariants:

| Invariant | 2030 value | Check |
| --- | --- | --- |
| `speed` increases vs previous era | 288 > 252 | ✅ |
| `length` increases vs previous era | 14200 > 11400 | ✅ |
| `length - endMargin - firstX > 2000` | 14200 − 550 − 960 = 12690 | ✅ |
| Last milestone at least `endMargin` before finish | 14200 − 13610 = 590 > 550 | ✅ |
| Pool contains `hiring-freeze` | included | ✅ |
| ≥1 physical and ≥1 event obstacle | 8 physical, 3 event | ✅ |
| `maxEvents` ≤ event ids in pool | 3 ≤ 3 | ✅ |
| `eventChance < 1` | 0.3 | ✅ |
| Ground obstacles clearable in one jump at 288 px/s | widest ground obstacle 58 px; airtime 0.65 s ⇒ 187 px > 58 + 36 (player width); tallest 78 px < peak ~126.75 px | ✅ |

Note: the finish-line margin is `length - lastMilestone.x > CONFIG.spawn.endMargin` (`tests/content.test.ts:193`), i.e. the last milestone must sit **more than 550 px before** the finish, not after it. The values above respect the actual test.

## 3. Content tables

### 3.1 Milestones (`src/content/milestones.ts` — add `MILESTONES_2030`)

19 milestones, evenly spaced 730 px apart, starting at x=470 and ending at x=13610. Strictly increasing, all inside `length`.

| x | Label | x | Label |
| --- | --- | --- | --- |
| 470 | Create a human profile | 7770 | Appeal an automated rejection |
| 1200 | Pass a CAPTCHA for a job | 8500 | Accept an AI-use waiver |
| 1930 | Confirm you are not an agent | 9230 | Human escalations unavailable |
| 2660 | Upload CV to five portals | 9960 | Meet the team (avatars only) |
| 3390 | Re-upload CV after portal reset | 10690 | Train your replacement |
| 4120 | Complete AI personality scan | 11420 | Second AI panel |
| 4850 | Wait for a bot to review you | 12150 | Interview with the founder's assistant |
| 5580 | Record a one-way video for an AI | 12880 | Await human review (queue position: you) |
| 6310 | Interview with an AI panel | 13610 | Receive final automated decision |
| 7040 | Explain being human to an AI | | |

The milestone `x` values drive the HUD progress ticks automatically via `setLevel({ milestoneFractions })`; no UI code needs changing.

### 3.2 Obstacle pool

Reuse existing ids only for the required pass; sprite fallbacks already exist for every catalog entry (`src/render/sprites.ts:135-143`).

| Id | Kind | Why it fits 2030 |
| --- | --- | --- |
| `paperwork` | physical | The CV that survived four eras. |
| `ats-wall` | physical | The ATS now has an opinion about your humanity. |
| `ai-replacement` | physical | The role you were hired to train. |
| `unpaid-assignment` | physical | "Sample task" for a panel that never watches it. |
| `unrealistic-requirements` | physical | "Must have 10 years of agent experience." |
| `portfolio-stack` | physical | Still somehow needs enterprise architecture. |
| `calendar-wall` | physical (overhead) | Back-to-back panels with no human in them. Slide under. |
| `hiring-freeze` | physical | Mandatory in every era; narrow, jumpable. |
| `layoffs` | event | Restructuring by an org chart nobody can see. |
| `ghosting` | event | The recruiter is now a "no-reply" agent. |
| `recruiter-screen` | event | Salary range disclosed by a bot with half the budget. |

Optional additions (only if deliberate art is provided):

- `agent-gate` — physical, width ≤44, height ≤96; a turnstile that displays "HUMAN VERIFIED?" until you jump through it.
- `automated-rejection` — event, dialog text ≥20 chars, `scorePenalty: 6`; "Your application was reviewed and declined while you were typing this sentence."

Both need entries in `OBSTACLE_SPRITES` (`src/render/sprites.ts`) to avoid the generic grey `roundRect` fallback. Adding the second event raises the event-id count to 4; `maxEvents: 3` remains valid.

### 3.3 Palette (`src/render/Palette.ts` — add `'2030'`)

`getPalette()` throws for unknown ids, so this entry is **required** before the level can render. Machine-mint daylight, cold acid-yellow sun, lime audit windows; rust is reserved for decisions and is deliberately not a palette token.

| Token | Value | Note |
| --- | --- | --- |
| `skyTop` | `#c9d9d0` | Pale machine-mint. |
| `skyBottom` | `#eff0d8` | Washed-out daylight, not a sunset. |
| `sun` | `#f3ef9c` | Cold acid-yellow. |
| `sunRadius` | `46` | Smaller than 1998/2026; clinical. |
| `sunGlow` | `null` | No warmth. |
| `far` | `#a8bcae` | Distant verification halls. |
| `farWindow` | `#dbe2c8` | Lime-audit panes. |
| `mid` | `#7d9587` | Nearer booth structures. |
| `farMinHeight` / `farMaxHeight` | `120` / `300` | Taller than 2026. |
| `midMinHeight` / `midMaxHeight` | `34` / `96` | |
| `ground` | `#1a2420` | Keep the lane dark and readable. |
| `groundTop` | `#c8d66a` | Acid edge line. |
| `groundMark` | `#54604c` | |
| `groundGlow` | `null` | No general-purpose glow. |
| `accent` | `#c8d66a` | HUD progress/completed ticks. |
| `accentSecondary` | `#dbe2c8` | Secondary HUD color. |

Keep `#bd5141` rust for offer/rejection stamps, obstacle labels and real decisions; keep the runner's `DARK/SKIN/HAIR/SHIRT/TIE` constants in `Renderer.ts` unchanged.

### 3.4 Scenery (`src/render/Renderer.ts` — optional but recommended)

Add `ENVIRONMENT_PROPS['2030']`, following the existing 300 px spacing and low-alpha pattern (base props `0.2–0.4`, late-level props `0.2–0.5`):

- Holographic interviewer booths: thin translucent frames with a flickering silhouette that never resolves into a face; small lime status bars. Use the `time` argument for a slow scanline blink.
- "HUMAN VERIFIED" turnstiles: narrow gates with a two-line pill label (`drawPillText` is already imported), late-level copies multiply like 2010's inbox windows and 2026's server racks.
- Keep all drawing above `CONFIG.groundY` (420) and roughly within x+0..280 of each 300 px tile; do not raise alpha into the play lane.
- Optional `ENVIRONMENT_TINT['2030'] = '#c8d66a'` with the existing `alpha * 0.045` overlay — subtle, never a wash.

### 3.5 Challenges (`src/content/challenges.ts` — optional, 4 new defs)

Each def needs a unique id, `prompt.length > 20`, exactly 4 options, `response.length > 20`, `points` 0–5, `absurdity` ≥0. Suggested prompts:

| Proposed id | Prompt | Option shape (points 0–5, absurdity 0–2) |
| --- | --- | --- |
| `describe-human` | "The interviewer is an AI and asks you to describe being human." | Honest answer low points; "I contain processes" high absurdity; deadpan meta-answer 5 points / 0 absurdity. |
| `rate-enthusiasm` | "Rate your enthusiasm for this role from 1 to 5." | Any numeric answer is marked wrong; answering with a question earns the top score. |
| `auto-filled` | "The role was auto-filled before the interview ended." | Ask about the team (0), negotiate (2), thank the model (5), file an appeal (1). |
| `train-replacement` | "You are asked to train the system that rejected you." | Refuse (0), document it thoroughly (5), ask for comp (3), "we're colleagues now" (2). |

These feed the existing challenge → score/absurdity pipeline. Do not change point/weight constants.

### 3.6 Endings (`src/content/endings.ts` — optional)

`evaluateEnding()` filters `FINAL_ENDINGS` by `kind`, so new labels require no roll-math changes.

- Offer: `HUMAN HIRED (TEMPORARILY)` — "The system classified you as a promising edge case and approved a trial quarter."
- Rejections: `REJECTED BY A MODEL YOU TRAINED`, `POSITION RECLASSIFIED AS AGENT`, `VERIFIED HUMAN · STILL NOT HIRED`.

Avoid any real company name, product name, logo, or quoted testimonial.

## 4. Interaction with the single-role pivot and the moving offer bar

- **Single runner:** `src/career/careerData.ts` now exports one `CAREER` (`software-developer`) and `CAREERS = [CAREER]`. 2030 copy, milestones, challenges and endings should address *that* developer and their accumulated hard/soft skills; do not introduce role gates, new archetypes, or role-specific spawns.
- **Moving offer bar:** the HUD recruitment-journey fill is `(levelNumber - 1 + progress) / levelCount` (`src/ui/HUD.ts:157-160`). With four eras, 2030 occupies the last 25% of the bar (75% → 100%), and its milestone fractions become ticks automatically. The `--era-accent` / `--era-secondary` CSS vars come from the new palette. The run-end verdict comes from `evaluateEnding()` using `CONFIG.offer` and `scoring` weights — **do not touch those weights**. 2030 challenges and events feed the same score/absurdity inputs; only the final labels change.
- **Transition/attract:** `Game`, `MainMenu`, `Game attract cycle`, `LevelTransition` and the HUD level count all derive from `LEVELS`, so appending `'2030'` yields four bulbs, four attract ads, three interstitials and `LEVEL n / 4` for free. `e2e/helpers.ts` derives `ERAS` from `LEVELS`, so `@2030` e2e tags and full-run traversal come for free.
- **Difficulty ramp:** `eventChance` 0.15 → 0.2 → 0.25 → 0.3 and `maxEvents` 1 → 2 → 2 → 3; obstacle spacing is `speed * gapSeconds`, so 288 px/s alone tightens the run. No physics tuning needed.

## 5. File-by-file change checklist

### Required

| File | Change |
| --- | --- |
| `src/content/milestones.ts` | Add `MILESTONES_2030` (19 defs from §3.1). |
| `src/levels/level2030.ts` | New `LevelConfig` from §2. |
| `src/levels/index.ts` | Import `level2030` and append it to `LEVELS` (`[level1998, level2010, level2026, level2030]`). |
| `src/render/Palette.ts` | Add the `'2030'` palette from §3.3 — otherwise `getPalette()` throws. |
| `src/game/Game.ts` (~line 513), `src/systems/AchievementSystem.ts`, `src/content/achievements.ts` | Decide `ai-survivor` semantics (§5.1). At minimum `completed2026: this.levelIndex === LEVELS.length - 1` now fires on 2030, so rename/clarify or the achievement description becomes wrong. |
| `tests/content.test.ts` | Extend exact id list to `['1998', '2010', '2026', '2030']` (line 176) and the speed/length ramp with `LEVELS[2] < LEVELS[3]` (lines 197-202). Optionally assert `counts[3] >= 17` (lines 180-184). Generic tests already cover palette, pool, `hiring-freeze`, clearability and spawn space. |
| `e2e/menu.spec.ts` | Change `.era-bulb` count `3` → `4` (line 10). |
| `package.json` | Description: add 2030. Scripts: add `"test:e2e:2030": "playwright test --grep @2030"`; update `test:e2e:levels` grep to `@1998|@2010|@2026|@2030`. |
| `index.html` | Meta description: add 2030 (line 13). |
| `README.md` | Intro (line 3), the "run through 1998 → 2010 → 2026" step (line 40), the new-era guidance (line 178), testing/e2e tag list (lines 188-204) and "final gameplay identity" copy (line 5) if it still implies three eras. |
| `PRODUCT.md` | Lines 15 and 27: extend the era list/context to four eras. |
| `DESIGN.md` | Era-shift rule (line 122), attract cycle `1998 → 2010 → 2026` (line 139), "all three eras" (line 95), marquee bulbs (line 160), do/don't lines 175 and 180. Add a 2030 mint/lime token line near 109-111. |
| `.impeccable/design.json` | Overview (line 153), "all three eras" (line 157), era-shift body (line 169), and do/don't entries (lines 174, 179). |

### Optional (quality upgrades, not required for a working era)

| File | Change |
| --- | --- |
| `src/render/Renderer.ts` | `ENVIRONMENT_PROPS['2030']` and optional `ENVIRONMENT_TINT['2030']` (§3.4). |
| `src/content/obstacles.ts` | Add `agent-gate` and/or `automated-rejection` (§3.2); keep event `text` >20 chars and `scorePenalty` >0. |
| `src/render/sprites.ts` | Add `OBSTACLE_SPRITES` entries for any new obstacle ids. |
| `src/content/challenges.ts` | Four new challenge defs (§3.5). |
| `src/content/endings.ts` | New offer + three rejections (§3.6). |
| `e2e/helpers.ts` | Comment at line 68 says "three eras" → "four eras"; no logic change needed. |

No change is needed in: `src/render/Sprite.ts`, `src/systems/OfferSystem.ts`, `src/config.ts`, `src/ui/HUD.ts`, `src/ui/LevelTransition.ts`, `e2e/levels.spec.ts`, or `e2e/keyboard.spec.ts` (all derive from data).

### 5.1 `ai-survivor` decision

Recommended: keep one achievement but make it era-agnostic.

- Rename the context flag from `completed2026` to `completedFinalEra` in `AchievementSystem.ts`, set it from `this.levelIndex === LEVELS.length - 1` in `Game.ts:513`, keep the rule id `ai-survivor`, and update its description to "survive the automated hiring market through 2030 with your human status intact."
- Alternative: freeze `ai-survivor` to completing 2026 specifically (add `completed2030` to the context plus a new `verified-human` achievement/rule). More code, but lets 2030 have its own badge. Pick one before implementation; do not leave `completed2026` silently meaning 2030.

## 6. What we deliberately do NOT do

- **No invented brand assets or testimonials.** No fake companies, logos, product names, "as seen in" quotes, or real AI vendor names. The only advertising is the existing `attractAd` kicker/line/fine format.
- **No core mechanic or scoring changes.** No new physics, obstacle kinds, collectible categories, power-ups, or weights. `CONFIG.offer`, `CONFIG.scoring`, jump/gravity, and `evaluateEnding()` stay untouched; 2030 only adds content and level parameters.
- **Keep the player and playfield readable.** No recoloring of the runner silhouette; no bright scenery in the central lane; scenery alphas stay low and above the ground line; the rust decision stamp remains the only "real" red.
- **No new screens or states, and no return of the role picker.** The single Software Developer runner stays the whole arcade.
- **No real-world product endorsements or testimonial copy**, and no claims that any of this is how hiring actually works — it is satire.

## 7. Suggested implementation order

1. Palette + level + milestones + `LEVELS` registration (makes the era playable).
2. Achievement decision and content-test updates (keeps CI green).
3. Scenery props and optional new obstacles/sprites (makes it feel like 2030).
4. Challenges + endings (makes it * sting*).
5. e2e bulb count, scripts, HTML meta, and the four docs/design files.
6. Run `npm run typecheck`, `npm test`, `npm run test:e2e:levels`, and a manual full run to confirm four eras and one final verdict.

## 8. Phase 2 — optional gauntlet, era-weighted content and concept marks

This spec shipped 2030 as a mandatory fourth era. A later change made it an
**opt-in epilogue** and broadened its content:

- `BASE_LEVELS` (1998/2010/2026) is the standard run; `LEVELS` still contains all
  four so attract mode, palettes, e2e tags and palette tests keep working. The
  end of 2026 now shows a provisional offer with **Take this result** and
  **Continue to 2030**. Outcome/streak and achievements are recorded once, at
  whichever verdict is final. Continuing lazily generates the 2030 spawn plan,
  appends it to `activeLevels`, and carries score and discoveries forward.
- `LevelConfig` gained `featuredCollectibles`/`featuredBias` (a bias, not a
  gate), `slotPattern` and `obstacleGapMultiplier`. `SpawnSystem` prefers an
  era's featured catalog before the old role-context/global split. 2030 now
  runs at 350 px/s over 29,000 px with a `['collectible','obstacle','obstacle']`
  pattern and a 0.8 gap multiplier — roughly 33 obstacles versus 7 in 2026,
  with gaps still above jump airtime plus reaction time.
- New content: 25 collectibles and ~80 knowledge fragments, era-featured so
  1998/2010 collect foundational system-design terms, 2026 collects AI
  engineering terms, and 2030 collects A2A, GraphRAG, agent orchestration,
  inference, prompt security, kill switches and trust layers. Vendor names were
  generalized into concepts; satirical terms became milestones, challenges,
  obstacles and endings instead of collectibles.
- Marks: abstract collectibles get purpose-made SVG glyphs from
  `src/render/conceptIcons.ts`, exposed as data URLs by `collectibleIconUrl()`
  and loaded by `LogoRegistry` alongside the existing Devicon brand marks.
  `Renderer.collectibleMark()` has explicit monogram fallbacks for every new
  ID. HTML chips and journal rows use the same unified lookup.
- Tests cover featured-ID validity, era bias, 2030 obstacle density, clearable
  gaps under the new multiplier, icon registries, and the new `@optional` e2e
  flow (`e2e/optional.spec.ts`, `npm run test:e2e:optional`).
