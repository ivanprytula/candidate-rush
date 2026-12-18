---
version: 1
slug: "src-ui-mainmenu-ts"
primary_target: "src/ui/MainMenu.ts"
related_targets: ["src/ui/HUD.ts","src/ui/PauseOverlay.ts","src/ui/GameOver.ts","src/ui/KnowledgeJournal.ts","src/render/Renderer.ts"]
---

# Career Survival game experience

- **Scope:** Complete game UI redesign: main menu and role selection, gameplay HUD, Canvas world presentation, collectibles, obstacles, events, milestones, pause, transitions, results, profile, and Knowledge Journal.
- **Mode:** Experience.
- **Audience:** Tech workers and people job-hunting in technology, confirmed by the user.
- **Job:** Choose a role and difficulty, play a short arcade run through three hiring eras, and review an unpredictable recruitment outcome plus collected knowledge.
- **Proof:** The existing playable game, role/context data, three era configurations, score and outcome systems, persistent profile, and grouped knowledge definitions.
- **Constraints:** Preserve current uncommitted code and mechanics; retain role-only collectible weighting, difficulty, score records, keyboard controls, localStorage behavior, satirical copy, and all existing screens. Canvas owns the world; HTML/CSS owns text-heavy interface. No new framework or unnecessary runtime dependency. Keep the HUD legible and the playfield visible. Do not imply that collectibles guarantee employment.
- **Open decisions:** None for this implementation. Skill-preference toggles remain absent, per user choice.

## Direction contract

**THESIS:** A shareware-era arcade game is slowly taken over by the absurd hiring machinery it satirizes, not dressed up as a generic retro game or HR dashboard.

**OWN-WORLD:** Ink-dark game-space, warm paper and beige-computer details in 1998, portal-era cool slate/blue in 2010, and restrained synthetic acid/coral intrusions by 2026. Rectangular ticket, dossier, terminal, and stamp forms; crisp pixel-scale Canvas art; shareware display lettering for the wordmark and outcomes, workhorse sans-serif for body copy, and mono only for keys and measured data.

**STORY:** The player chooses an IT career archetype, runs through CV screening, interviews, and a final market decision. The environment becomes more artificial over time, while the interface stays stable enough to read. Strong play can still end in an absurd rejection. Collected technology and knowledge remain useful records, never job guarantees.

**FIRST VIEWPORT:** At 960×540, show the wordmark and 1998→2010→2026 route across the top; place a compact, keyboard-operable role roster on the left and a larger selected-candidate panel on the right with role joke, role-context clarification, difficulty, best score, and the dominant PLAY action. Keep controls in a slim lower strip. In play, reserve the upper edge for era/level, score, fragments, and a four-stage recruitment timeline; keep the central running lane clear.

**FORM:** `seed: none (pinned)` — “make the game look like a retro arcade game that gradually gets corrupted by corporate recruitment software”; “The 1998 world starts charming and simple; by 2026, the environment becomes increasingly artificial, cluttered and absurd.”

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
