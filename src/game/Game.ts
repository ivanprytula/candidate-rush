import { CONFIG } from '../config';
import type { CareerProfile } from '../career/CareerProfile';
import { CAREERS, getCareer } from '../career/careerData';
import { mulberry32, randomSeed } from '../content/rng';
import type { Collectible } from '../entities/Collectible';
import type { Milestone } from '../entities/Milestone';
import type { Obstacle } from '../entities/Obstacle';
import type { PowerUp } from '../entities/PowerUp';
import { Player } from '../entities/Player';
import { LEVELS, type LevelConfig } from '../levels';
import { Renderer } from '../render/Renderer';
import { createSpriteRegistry } from '../render/sprites';
import { Store } from '../storage';
import { FRAGMENTS } from '../content/knowledge';
import { FRAGMENT_RELATIONSHIPS, possibleCombinationBonus } from '../content/knowledgeGraph';
import { POWER_UPS } from '../content/powerUps';
import { CombinationSystem } from '../systems/CombinationSystem';
import { CollectibleSystem } from '../systems/CollectibleSystem';
import { EventSystem, hasReachedEvent } from '../systems/EventSystem';
import { KnowledgeSystem } from '../systems/KnowledgeSystem';
import { MilestoneSystem } from '../systems/MilestoneSystem';
import { evaluateCareerOffer, type CareerEvaluation } from '../systems/OfferSystem';
import { PowerUpSystem } from '../systems/PowerUpSystem';
import { ScoringSystem } from '../systems/ScoringSystem';
import { SpawnSystem } from '../systems/SpawnSystem';
import { generateVacancy, vacancyMatchPercent, type Vacancy } from '../systems/VacancySystem';
import { createUI, type ToastInput, type UIBundle } from '../ui';
import { Camera } from './Camera';
import { aabbOverlap, clamp } from './Collision';
import { GameLoop } from './GameLoop';
import type { Input } from './Input';

export type GameState =
  | 'MENU'
  | 'VACANCY_BRIEFING'
  | 'PLAYING'
  | 'DIALOG'
  | 'PAUSED'
  | 'LEVEL_TRANSITION'
  | 'GAMEOVER';

export interface GameOptions {
  canvas: HTMLCanvasElement;
  uiRoot: HTMLElement;
  input: Input;
  store?: Store;
}

/**
 * Orchestrates the whole game: state machine, level flow and the glue between
 * the engine, the mechanics systems and the DOM UI. Content lives elsewhere.
 */
export class Game {
  private readonly renderer: Renderer;
  private readonly ui: UIBundle;
  private readonly input: Input;
  private readonly store: Store;
  private readonly loop: GameLoop;
  private readonly canvas: HTMLCanvasElement;

  private readonly scoring = new ScoringSystem();
  private readonly eventSystem = new EventSystem(this.scoring);
  private readonly collectibleSystem = new CollectibleSystem();
  private readonly milestoneSystem = new MilestoneSystem();
  private readonly knowledge = new KnowledgeSystem();
  private readonly combinations = new CombinationSystem();
  private readonly powerUpSystem = new PowerUpSystem();
  private readonly camera = new Camera();
  private readonly player = new Player(CONFIG.player.screenX);

  private state: GameState = 'MENU';
  private profile: CareerProfile | null = null;
  private levelIndex = 0;
  private level: LevelConfig = LEVELS[0];
  private obstacles: Obstacle[] = [];
  private collectibles: Collectible[] = [];
  private milestones: Milestone[] = [];
  private powerUps: PowerUp[] = [];
  private spawnPlans: ReturnType<SpawnSystem['generate']>[] = [];
  private vacancy: Vacancy | null = null;
  private readonly collectedSkills = new Set<string>();
  private readonly collectedFragments = new Set<string>();
  private readonly possibleFragments = new Set<string>();
  private milestonesReached = 0;
  private milestonesTotal = 0;
  private maxScoreTotal = 0;
  private runSeed = 0;
  private elapsed = 0;

  constructor(options: GameOptions) {
    const ctx = options.canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context is not available');
    const width = CONFIG.canvas.width;
    const height = CONFIG.canvas.height;
    options.canvas.width = width;
    options.canvas.height = height;

    this.canvas = options.canvas;
    this.renderer = new Renderer(ctx, width, height, createSpriteRegistry());
    this.input = options.input;
    this.input.setEscapeHandler(() => this.handleEscape());
    this.store = options.store ?? new Store();
    this.ui = createUI(options.uiRoot, {
      onStart: (profile) => this.startRun(profile),
      onResume: () => this.resume(),
      onRestart: () => this.restartRun(),
      onHome: () => this.returnHome(),
      onContinueBriefing: () => this.continueBriefing(),
      onReplay: () => this.replay(),
      onChangeCareer: () => this.changeCareer(),
      onContinueTransition: () => this.advanceLevel(),
    });
    this.loop = new GameLoop(
      CONFIG.fixedDt,
      (dt) => this.update(dt),
      () => this.render(),
    );
  }

  start(): void {
    this.showMenu();
    this.loop.start();
  }

  stop(): void {
    this.loop.stop();
  }

  /** Auto-pause when the browser window loses focus. */
  onWindowBlur(): void {
    if (this.state === 'PLAYING') this.pause();
  }

  get currentState(): GameState {
    return this.state;
  }

  // ── Flow ─────────────────────────────────────────────────────────────

  /**
   * Central state transition. Traps Tab during play so focus cannot leave the
   * page (which fires window blur and would auto-pause the run). Menus and
   * overlays keep native Tab navigation across their buttons.
   */
  private setState(next: GameState): void {
    this.state = next;
    this.input.setTabTrap(next === 'PLAYING');
    // Keep keyboard events inside the game document after clicking Start,
    // resuming, or dismissing a dialog. Some browsers otherwise leave focus
    // on body after the overlay button is hidden.
    if (next === 'PLAYING') this.canvas.focus({ preventScroll: true });
  }

  private showMenu(): void {
    this.setState('MENU');
    this.ui.dialog.hide();
    this.ui.transition.hide();
    this.ui.vacancyBriefing.hide();
    this.ui.pause.hide();
    this.ui.gameOver.hide();
    this.ui.hud.hide();
    this.ui.mainMenu.show({
      lastCareerId: this.store.lastCareerId,
      preferredByCareer: this.store.preferredByCareer,
      highScores: this.store.highScores,
    });
  }

  private startRun(profile: CareerProfile): void {
    if (!CAREERS.some((c) => c.id === profile.careerId)) return;
    this.profile = { careerId: profile.careerId, preferredIds: [...profile.preferredIds] };

    this.store.setLastCareer(profile.careerId);
    this.store.setPreferences(profile.careerId, profile.preferredIds);

    this.runSeed = randomSeed();
    this.scoring.reset();
    this.combinations.reset();
    this.powerUpSystem.reset();
    this.collectedSkills.clear();
    this.collectedFragments.clear();
    this.possibleFragments.clear();
    this.milestonesReached = 0;
    this.levelIndex = 0;
    this.vacancy = generateVacancy(
      getCareer(profile.careerId),
      mulberry32((this.runSeed ^ 0x51f15e) >>> 0),
    );
    this.spawnPlans = LEVELS.map((level, index) => {
      const seed = (this.runSeed + index * 7919) >>> 0;
      const options = index === 0 ? { guaranteedCollectibleIds: this.vacancy!.requiredSkills } : {};
      return new SpawnSystem(mulberry32(seed)).generate(level, this.profile!, options);
    });
    this.milestonesTotal = this.spawnPlans.reduce((total, spawn) => total + spawn.milestones.length, 0);
    for (const spawn of this.spawnPlans) {
      for (const collectible of spawn.collectibles) {
        for (const fragmentId of collectible.def.fragments) this.possibleFragments.add(fragmentId);
      }
    }
    this.maxScoreTotal =
      this.spawnPlans.reduce((total, spawn) => total + spawn.maxScore, 0) +
      possibleCombinationBonus(this.possibleFragments);

    this.ui.mainMenu.hide();
    this.ui.gameOver.hide();
    this.ui.pause.hide();
    this.ui.hud.hide();
    this.ui.dialog.hide();
    this.ui.transition.hide();
    this.ui.vacancyBriefing.show(this.vacancy);
    this.setState('VACANCY_BRIEFING');
  }

  private continueBriefing(): void {
    if (this.state !== 'VACANCY_BRIEFING') return;
    this.ui.vacancyBriefing.hide();
    this.startLevel();
  }

  private startLevel(): void {
    const level = LEVELS[this.levelIndex];
    this.level = level;
    this.camera.reset();
    this.player.reset(CONFIG.player.screenX);
    this.knowledge.reset();

    const spawn = this.spawnPlans[this.levelIndex];
    this.obstacles = spawn.obstacles;
    this.collectibles = spawn.collectibles;
    this.milestones = spawn.milestones;
    this.powerUps = spawn.powerUps;

    this.ui.hud.setLevel({
      eraLabel: level.eraLabel,
      levelNumber: this.levelIndex + 1,
      levelCount: LEVELS.length,
      milestoneFractions: level.milestones.map((m) => m.x / level.length),
    });
    this.ui.hud.show();
    this.setState('PLAYING');
  }

  private completeLevel(): void {
    if (this.levelIndex >= LEVELS.length - 1) {
      this.finishRun();
      return;
    }
    const cleared = this.level;
    const next = LEVELS[this.levelIndex + 1];
    this.setState('LEVEL_TRANSITION');
    this.ui.hud.hide();
    this.ui.transition.show({
      clearedEra: cleared.eraLabel,
      nextEra: next.eraLabel,
      score: this.scoring.total,
    });
  }

  private advanceLevel(): void {
    if (this.state !== 'LEVEL_TRANSITION') return;
    this.ui.transition.hide();
    this.levelIndex += 1;
    if (this.levelIndex >= LEVELS.length) {
      this.finishRun();
      return;
    }
    this.startLevel();
  }

  private pause(): void {
    if (this.state !== 'PLAYING') return;
    this.setState('PAUSED');
    this.ui.pause.show();
  }

  /** Escape behavior is immediate and independent of simulation frame timing. */
  private handleEscape(): void {
    switch (this.state) {
      case 'PLAYING':
        this.pause();
        break;
      case 'VACANCY_BRIEFING':
        this.showMenu();
        break;
      case 'PAUSED':
        this.resume();
        break;
      case 'DIALOG':
        this.ui.dialog.dismiss();
        break;
      case 'LEVEL_TRANSITION':
        this.advanceLevel();
        break;
    }
  }

  private resume(): void {
    if (this.state !== 'PAUSED') return;
    this.ui.pause.hide();
    this.setState('PLAYING');
  }

  private restartRun(): void {
    if (this.state !== 'PAUSED') return;
    if (!this.profile) {
      this.showMenu();
      return;
    }
    this.ui.pause.hide();
    this.startRun(this.profile);
  }

  private returnHome(): void {
    if (this.state !== 'PAUSED') return;
    this.showMenu();
  }

  private replay(): void {
    if (this.state !== 'GAMEOVER' || !this.profile) return;
    this.startRun(this.profile);
  }

  private changeCareer(): void {
    if (this.state !== 'GAMEOVER') return;
    this.showMenu();
  }

  private onDialogDismissed(): void {
    if (this.state !== 'DIALOG') return;
    this.setState('PLAYING');
  }

  private finishRun(): void {
    if (!this.profile) {
      this.showMenu();
      return;
    }
    this.setState('GAMEOVER');
    this.ui.hud.hide();
    this.ui.dialog.hide();
    this.ui.transition.hide();
    this.ui.vacancyBriefing.hide();

    const career = getCareer(this.profile.careerId);
    const evaluation: CareerEvaluation = {
      skillMatch: vacancyMatchPercent(this.vacancy!, this.collectedSkills),
      knowledge:
        this.possibleFragments.size > 0
          ? Math.round((this.collectedFragments.size / this.possibleFragments.size) * 100)
          : 0,
      careerProgression:
        this.milestonesTotal > 0
          ? Math.round((this.milestonesReached / this.milestonesTotal) * 100)
          : 100,
    };
    const offer = evaluateCareerOffer(evaluation, mulberry32((this.runSeed ^ 0xa53c9e) >>> 0));
    const { best, isNewHigh } = this.store.submitScore(career.id, this.scoring.total);
    this.ui.gameOver.show({
      careerName: career.name,
      vacancyTitle: this.vacancy!.title,
      evaluation,
      score: this.scoring.total,
      maxScore: this.maxScoreTotal,
      breakdown: this.scoring.snapshot(),
      offer,
      best,
      isNewHigh,
    });
  }

  // ── Simulation ───────────────────────────────────────────────────────

  private update(dt: number): void {
    this.elapsed += dt;
    switch (this.state) {
      case 'MENU':
        break;
      case 'VACANCY_BRIEFING':
        this.updateVacancyBriefing();
        break;
      case 'PLAYING':
        this.updatePlaying(dt);
        break;
      case 'DIALOG':
        this.updateDialog();
        break;
      case 'PAUSED':
        this.updatePaused();
        break;
      case 'LEVEL_TRANSITION':
        this.updateTransition();
        break;
      case 'GAMEOVER':
        this.updateGameOver();
        break;
    }
    this.input.endFrame();
  }

  private updatePlaying(dt: number): void {
    const input = this.input;
    this.powerUpSystem.update(dt);
    const levelProgress = clamp(this.player.x / this.level.length, 0, 1);

    this.player.update(
      dt,
      {
        jumpPressed: input.consumePress('jump'),
        jumpHeld: input.isDown('jump'),
        duckHeld: input.isDown('duck'),
        leftHeld: input.isDown('left'),
        rightHeld: input.isDown('right'),
      },
      this.level.speed *
        (1 + levelProgress * 0.1) *
        this.powerUpSystem.speedMultiplier,
    );
    this.camera.follow(this.player.x, CONFIG.player.screenX);
    const playerBox = this.player.hitbox;

    for (const type of this.powerUpSystem.collect(this.powerUps, playerBox)) {
      this.emitToast({
        kind: 'bonus',
        title: `${POWER_UPS[type].name} activated`,
        text: POWER_UPS[type].description,
      });
    }

    // Milestones: toast + points.
    for (const milestone of this.milestoneSystem.update(this.milestones, this.player.x)) {
      this.milestonesReached += 1;
      this.scoring.add('milestone');
      this.emitToast({
        kind: 'milestone',
        title: `Milestone: ${milestone.label}`,
        points: CONFIG.scoring.milestone,
      });
    }

    // Event obstacles open a dialog and freeze the run until dismissed.
    for (const obstacle of this.obstacles) {
      if (obstacle.def.kind !== 'event' || obstacle.triggered) continue;
      if (hasReachedEvent(this.player.x + this.player.width * 0.5, obstacle.x)) {
        obstacle.triggered = true;
        if (this.powerUpSystem.consumeReferral()) {
          this.emitToast({
            kind: 'bonus',
            title: 'Referral used',
            text: 'A contact got you past this obstacle. Networking works, apparently.',
          });
          continue;
        }
        const outcome = this.eventSystem.trigger(obstacle.def);
        this.setState('DIALOG');
        this.ui.dialog.show(
          {
            title: outcome.title,
            text: outcome.text,
            appliedPenalty: outcome.appliedPenalty,
          },
          () => this.onDialogDismissed(),
        );
        return;
      }
    }

    // Technologies.
    for (const collectible of this.collectibleSystem.update(this.collectibles, playerBox)) {
      this.collectTechnology(collectible);
    }

    // Knowledge fragments.
    for (const pickup of this.knowledge.update(playerBox, this.scoring, this.camera.x)) {
      this.collectedFragments.add(pickup.fragment.id);
      this.store.recordDiscovery('fragment', pickup.fragment.id);
      const related = (FRAGMENT_RELATIONSHIPS[pickup.fragment.id] ?? [])
        .map((id) => FRAGMENTS[id]?.name)
        .filter((name): name is string => Boolean(name));
      const relatedText = related.length > 0 ? `Related: ${related.join(', ')}.` : '';
      this.emitToast({
        kind: 'fragment',
        title: pickup.fragment.name,
        text: [pickup.fragment.explanation, relatedText].filter(Boolean).join(' '),
        points: CONFIG.scoring.fragment,
        ...(pickup.fragment.readingUrl
          ? { link: { label: 'Further reading', url: pickup.fragment.readingUrl } }
          : {}),
      });
      for (const combo of this.combinations.addFragment(pickup.fragment.id, this.scoring)) {
        this.store.recordDiscovery('combination', combo.combination.id);
        this.emitToast({
          kind: 'bonus',
          title: `${combo.combination.name} unlocked`,
          text: combo.combination.description,
          points: combo.points,
        });
      }
      if (pickup.completedCollectible) {
        this.emitToast({
          kind: 'bonus',
          title: `Special bonus — ${pickup.completedCollectible} mastered`,
          text: 'Every knowledge fragment from this technology collected.',
          points: CONFIG.scoring.specialBonus,
        });
      }
    }

    // Physical obstacles: stumble unless invulnerable.
    for (const obstacle of this.obstacles) {
      if (obstacle.def.kind !== 'physical' || obstacle.consumed) continue;
      const rect = obstacle.hitbox;
      if (rect.x + rect.w < playerBox.x - 40) {
        obstacle.consumed = true;
        continue;
      }
      if (this.powerUpSystem.hasReferral && rect.x < playerBox.x + playerBox.w) {
        this.powerUpSystem.consumeReferral();
        obstacle.consumed = true;
        this.emitToast({
          kind: 'bonus',
          title: 'Referral used',
          text: 'A contact got you past this obstacle. Networking works, apparently.',
        });
        continue;
      }
      if (!aabbOverlap(rect, playerBox)) continue;
      obstacle.consumed = true;
      if (this.player.iframes > 0) continue;
      if (this.powerUpSystem.consumeReferral()) {
        this.emitToast({
          kind: 'bonus',
          title: 'Referral used',
          text: 'A contact got you past this obstacle. Networking works, apparently.',
        });
        continue;
      }
      if (this.powerUpSystem.consumeSeniority()) {
        this.emitToast({
          kind: 'bonus',
          title: 'Seniority absorbed the hit',
          text: 'The collision was handled by someone more junior.',
        });
        continue;
      }
      const applied = this.scoring.addPenalty(CONFIG.stumble.penalty);
      this.player.startIFrames(CONFIG.stumble.iframesMs / 1000);
      this.player.startSlowdown(CONFIG.stumble.slowDurationSeconds);
      this.emitToast({
        kind: 'penalty',
        title: 'Stumble',
        text: 'You clipped an obstacle. Slowed while you recover.',
        points: -applied,
      });
    }

    if (this.player.x >= this.level.length) {
      this.completeLevel();
    }
  }

  private collectTechnology(c: Collectible): void {
    const career = getCareer(this.profile!.careerId);
    const required = career.required.includes(c.def.id);
    this.collectedSkills.add(c.def.id);
    this.store.recordDiscovery('technology', c.def.id);
    this.scoring.add(required ? 'requiredTech' : 'optionalTech');
    this.emitToast({
      kind: 'tech',
      title: `${c.def.name} collected`,
      text: required
        ? `Required for ${career.name}. Jump for its knowledge fragments!`
        : `Optional pick for ${career.name}. Jump for its knowledge fragments!`,
      points: CONFIG.scoring[required ? 'requiredTech' : 'optionalTech'],
    });
    this.knowledge.spawnFromCollectible(c.def, c.x);
  }

  private emitToast(toast: ToastInput): void {
    this.ui.hud.toast(toast);
  }

  private updateDialog(): void {
    const dismissed = this.input.consumePress('confirm') || this.input.consumePress('jump');
    if (dismissed) this.ui.dialog.dismiss();
  }

  private updateVacancyBriefing(): void {
    const continued =
      this.input.consumePress('confirm') ||
      this.input.consumePress('jump');
    if (continued) this.continueBriefing();
  }

  private updatePaused(): void {
    if (this.input.consumePress('confirm')) this.resume();
  }

  private updateTransition(): void {
    const continued =
      this.input.consumePress('confirm') ||
      this.input.consumePress('jump');
    if (continued) this.advanceLevel();
  }

  private updateGameOver(): void {
    if (this.input.consumePress('confirm')) this.replay();
  }

  // ── Rendering ────────────────────────────────────────────────────────

  private render(): void {
    const r = this.renderer;
    r.resetTransform();
    r.clear('#070a12');

    switch (this.state) {
      case 'MENU':
        this.renderAttract();
        break;
      case 'VACANCY_BRIEFING':
        this.renderBackdropOnly(LEVELS[0].palette, this.elapsed * 12);
        break;
      case 'PLAYING':
      case 'DIALOG':
      case 'PAUSED':
        this.renderWorld();
        break;
      case 'LEVEL_TRANSITION': {
        const next = LEVELS[Math.min(this.levelIndex + 1, LEVELS.length - 1)];
        this.renderBackdropOnly(next.palette, this.elapsed * 40);
        break;
      }
      case 'GAMEOVER':
        this.renderBackdropOnly(LEVELS[LEVELS.length - 1].palette, this.elapsed * 12);
        break;
    }
  }

  private renderAttract(): void {
    const paletteId = LEVELS[LEVELS.length - 1].palette;
    const drift = this.elapsed * 46;
    const r = this.renderer;
    r.drawBackdrop(paletteId, drift, this.elapsed);
    r.drawGround(paletteId, drift);
    r.drawPlayer(
      {
        x: CONFIG.player.screenX,
        y: CONFIG.groundY - CONFIG.player.height,
        w: CONFIG.player.width,
        h: CONFIG.player.height,
        grounded: true,
        ducking: false,
        flash: false,
      },
      this.elapsed,
    );
  }

  private renderBackdropOnly(paletteId: string, cameraX: number): void {
    const r = this.renderer;
    r.drawBackdrop(paletteId, cameraX, this.elapsed);
    r.drawGround(paletteId, cameraX);
  }

  private renderWorld(): void {
    const level = this.level;
    const cameraX = this.camera.x;
    const time = this.elapsed;
    const r = this.renderer;
    const viewRight = cameraX + CONFIG.canvas.width + 60;

    r.drawBackdrop(level.palette, cameraX, time);
    r.drawGround(level.palette, cameraX);

    r.withWorld(cameraX, () => {
      if (level.length > cameraX - 100 && level.length < viewRight) {
        r.drawFinishGate(level.length);
      }

      for (const m of this.milestones) {
        if (m.x < cameraX - 60 || m.x > viewRight) continue;
        r.drawMilestone(m.x, time, m.triggered);
      }

      for (const o of this.obstacles) {
        if (o.x + o.def.width < cameraX - 40 || o.x > viewRight) continue;
        r.drawObstacle(o.def, o.x, o.y, o.def.width, o.def.height, time);
      }

      for (const c of this.collectibles) {
        if (c.collected) continue;
        if (c.x + c.size < cameraX - 40 || c.x > viewRight) continue;
        r.drawCollectible(c.def, c.x, c.y, c.size, c.size, time);
      }

      for (const f of this.knowledge.fragments) {
        if (f.collected) continue;
        if (f.x + f.size < cameraX - 40 || f.x > viewRight) continue;
        r.drawFragment(f.x, f.y, f.size, time);
      }

      for (const powerUp of this.powerUps) {
        if (powerUp.collected) continue;
        if (powerUp.x + powerUp.size < cameraX - 40 || powerUp.x > viewRight) continue;
        r.drawPowerUp(powerUp.type, powerUp.x, powerUp.y, powerUp.size, time);
      }

      const p = this.player;
      const flash = p.iframes > 0 && Math.floor((time * 1000) / 70) % 2 === 0;
      r.drawPlayer(
        {
          x: p.x,
          y: p.y,
          w: p.width,
          h: p.height,
          grounded: p.grounded,
          ducking: p.ducking,
          flash,
        },
        time,
      );
    });

    // HUD is DOM, but syncing here keeps it at most once per rendered frame.
    this.ui.hud.update({
      score: this.scoring.total,
      fragments: this.scoring.count('fragment'),
      progress: clamp(this.player.x / this.level.length, 0, 1),
      powerUps: this.powerUpSystem.status,
      vacancy: {
        requiredMatched: this.vacancy!.requiredSkills.filter((id) => this.collectedSkills.has(id)).length,
        requiredTotal: this.vacancy!.requiredSkills.length,
        niceMatched: this.vacancy!.niceToHaveSkills.filter((id) => this.collectedSkills.has(id)).length,
        niceTotal: this.vacancy!.niceToHaveSkills.length,
      },
    });
  }
}
