# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Tech workers and people job-hunting in technology, playing a browser-based arcade game about the absurdity of IT recruitment.

## Product Purpose

Candidate Rush is a satirical 2D platformer about one software developer running through the evolution of the IT job market from 1998 through 2010 to 2026, with an optional faster 2030 gauntlet the player can continue into after seeing a provisional verdict. Players dodge recruitment hazards, grow hard and soft skills, collect technologies and knowledge fragments, and receive an unpredictable market outcome. Success means a readable, replayable game that makes the changing eras and the humor clear while making collected knowledge worth revisiting.

## Positioning

There is one fixed runner: a software developer. Their starter kit gently biases what appears, but nothing is required or gated. Technologies, tools, hard/soft skills and fragments are collectibles and an educational journal; none guarantees an offer. The required score is sampled from the loot placed in the run plus a random percentage, so the bar moves after the player does.

## Operating Context

The game runs in a browser with no accounts or backend. It is keyboard-first and phone-first: every action is keyboard-reachable, and phones get auto-detected on-screen controls with a manual Auto/On/Off toggle. The 960×540 game world is letterboxed inside a responsive viewport; HTML interface is sized in device pixels with touch-friendly targets. Only discoveries, achievements, completed interviews, a rejection streak and the difficulty preference persist in localStorage. Scores, per-role bests, run history and aggregate statistics are deliberately not stored. Results can be shared via self-contained URL links.

## Capabilities and Constraints

- Three standard eras (1998, 2010, 2026) plus an optional 2030 gauntlet; the offer is first computed at 2026 and finalized once, either there or after 2030.
- Players choose market conditions, run, steer, jump, slide, collect hard and soft skills, answer recruitment challenges, and review results and knowledge.
- Existing controls, mechanics, business logic, persistence, and humorous copy must remain functional.
- Keep the game world in Canvas and text-heavy interface elements in HTML/CSS.
- Preserve the TypeScript/Vite stack; do not add a framework or unnecessary runtime dependencies.
- Keep gameplay information readable without obscuring the playfield, and support responsive browser presentation.
- The single developer's curated starter kit gently biases spawns; no build or skill-preference toggles are part of the UI.

## Brand Commitments

- Product name: Candidate Rush.
- Satirical, playful voice about recruitment and the IT job market.
- Preserve the pause copy: “Take a breather. The job market will wait. It has nothing else to do.”
- The market remembers what you learned, not what you scored.

## Evidence on Hand

- Existing game and UI source in `src/`.
- Role, collectible, knowledge-fragment, obstacle, event, and ending data in `src/career/` and `src/content/`.
- No supplied external brand assets or testimonials; do not invent them.

## Product Principles

- Gameplay readability comes before decorative detail.
- Roles add flavor and collectible context; they do not prescribe builds.
- The offer bar is sampled from the available loot plus a random percent; strong performance never guarantees an offer.
- Full knowledge explanations belong in the Journal and results, not during active play.
- Visual changes must not alter mechanics or persistence.
