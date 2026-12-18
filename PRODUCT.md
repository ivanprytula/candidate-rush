# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Tech workers and people job-hunting in technology, playing a browser-based arcade game about the absurdity of IT recruitment.

## Product Purpose

Candidate Rush is a satirical 2D platformer about surviving the evolution of the IT job market from 1998 through 2010 to 2026. Players run through recruitment hazards, collect technologies and knowledge fragments, and receive an unpredictable market outcome. Success means a readable, replayable game that makes the changing eras and the humor clear while making collected knowledge worth revisiting.

## Positioning

Career roles affect flavor text and collectible frequency, not eligibility or job-offer decisions. Technologies and fragments are both game collectibles and an educational journal; neither guarantees an offer.

## Operating Context

The game runs in a browser with no accounts or backend. It is keyboard-first and phone-first: every action is keyboard-reachable, and phones get auto-detected on-screen controls with a manual Auto/On/Off toggle. The 960×540 game world is letterboxed inside a responsive viewport; HTML interface is sized in device pixels with touch-friendly targets. Role selection, difficulty, best scores, discoveries, achievements, profile statistics, and recent outcomes persist in localStorage.

## Capabilities and Constraints

- Three eras: 1998, 2010, and 2026.
- Players select a role and difficulty, run, steer, jump, slide, collect items, answer recruitment challenges, and review results and knowledge.
- Existing controls, mechanics, business logic, persistence, and humorous copy must remain functional.
- Keep the game world in Canvas and text-heavy interface elements in HTML/CSS.
- Preserve the TypeScript/Vite stack; do not add a framework or unnecessary runtime dependencies.
- Keep gameplay information readable without obscuring the playfield, and support responsive browser presentation.
- The current working tree uses role-only collectible weighting. Separate skill-preference toggles are not part of the current UI and are intentionally not being restored.

## Brand Commitments

- Product name: Candidate Rush.
- Satirical, playful voice about recruitment and the IT job market.
- Preserve the pause copy: “Take a breather. The job market will wait. It has nothing else to do.”

## Evidence on Hand

- Existing game and UI source in `src/`.
- Role, collectible, knowledge-fragment, obstacle, event, and ending data in `src/career/` and `src/content/`.
- No supplied external brand assets or testimonials; do not invent them.

## Product Principles

- Gameplay readability comes before decorative detail.
- Roles add flavor and collectible context; they do not prescribe builds.
- Strong performance never guarantees an offer.
- Full knowledge explanations belong in the Journal and results, not during active play.
- Visual changes must not alter mechanics or persistence.
