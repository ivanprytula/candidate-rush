import { CONFIG } from '../config';
import type { CareerProfile } from '../career/CareerProfile';
import { CAREER, getCareer } from '../career/careerData';
import { mulberry32, randomSeed } from '../content/rng';
import type { Collectible } from '../entities/Collectible';
import type { Milestone } from '../entities/Milestone';
import type { Obstacle } from '../entities/Obstacle';
import type { PowerUp } from '../entities/PowerUp';
import type { ChallengePickup } from '../entities/ChallengePickup';
import { Player } from '../entities/Player';
import { BASE_LEVELS, LEVELS, type LevelConfig } from '../levels';
import { Renderer, type PlayerVisual } from '../render/Renderer';
import { getPalette } from '../render/Palette';
import { createSpriteRegistry } from '../render/sprites';
import { Store, type RunRecord } from '../storage';
import { frankenstackTitle, possibleCombinationBonus } from '../content/knowledgeGraph';
import { COLLECTIBLE_BY_ID } from '../content/collectibles';
import { dossierRank } from '../content/ranks';
import {
  readReceiptFromLocation,
  receiptUrl,
  type SharedReceipt,
} from '../content/share';
import { POWER_UPS } from '../content/powerUps';
import { ACHIEVEMENTS } from '../content/achievements';
import { getDifficulty, type DifficultyId } from '../content/difficulties';
import { CombinationSystem } from '../systems/CombinationSystem';
import { ChallengeSystem } from '../systems/ChallengeSystem';
import { AchievementSystem } from '../systems/AchievementSystem';
import { CollectibleSystem } from '../systems/CollectibleSystem';
import { EventSystem, hasReachedEvent } from '../systems/EventSystem';
import { KnowledgeSystem } from '../systems/KnowledgeSystem';
import { MilestoneSystem } from '../systems/MilestoneSystem';
import { evaluateEnding } from '../systems/OfferSystem';
import { PowerUpSystem } from '../systems/PowerUpSystem';
import { collectibleMaxPoints, ScoringSystem } from '../systems/ScoringSystem';
import { SpawnSystem } from '../systems/SpawnSystem';
import { generateVacancy, type Vacancy } from '../systems/VacancySystem';
import { createUI, type ToastInput, type TouchMode, type UIBundle } from '../ui';
import { t } from '../i18n';
import {
  achievementName,
  careerName,
  challengeOptionResponse,
  difficultyName,
  endingLabel,
  endingReason,
  eraLabel,
  localizedChallenge,
  powerUpName,
  rankTitle,
} from '../i18n/content';
import { Camera } from './Camera';
import { aabbOverlap, clamp } from './Collision';
import { GameLoop } from './GameLoop';
import { isEscapeKey } from './Input';
import type { Input } from './Input';

export type GameState =
  | 'MENU'
  | 'VACANCY_BRIEFING'
  | 'PROFILE'
  | 'PLAYING'
  | 'CHALLENGE'
  | 'DIALOG'
  | 'PAUSED'
  | 'LEVEL_TRANSITION'
  | 'KNOWLEDGE_JOURNAL'
  | 'GAMEOVER';

export interface GameOptions {
  canvas: HTMLCanvasElement;
  uiRoot: HTMLElement;
  input: Input;
  store?: Store;
}

/**
 * Pick a backing-store multiplier that matches what the screen can actually
 * show: displayed CSS size x device pixel ratio, clamped to [1, maxRenderScale]
 * and rounded to a quarter so the backing store stays integral. On a phone the
 * canvas is letterboxed to a few hundred CSS pixels, so 2x would rasterize
 * several times more pixels than the display has.
 */
function resolveRenderScale(canvas: HTMLCanvasElement, logicalWidth: number): number {
  const max = CONFIG.canvas.maxRenderScale;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0) return max;
  const dpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
  const raw = Math.min(max, Math.max(1, (rect.width / logicalWidth) * dpr));
  return Math.round(raw * 4) / 4;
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
  private readonly challengeSystem = new ChallengeSystem();
  private readonly powerUpSystem = new PowerUpSystem();
  private readonly achievementSystem = new AchievementSystem();
  private readonly camera = new Camera();
  private readonly player = new Player(CONFIG.player.screenX);

  private state: GameState = 'MENU';
  /** Attract-mode era, advanced automatically but also selectable from the marquee bulbs. */
  private attractEraIndex = 0;
  private attractEraElapsed = 0;
  private profile: CareerProfile | null = null;
  private levelIndex = 0;
  private level: LevelConfig = LEVELS[0];
  /** The standard run stops at 2026; 2030 is appended only on Continue. */
  private activeLevels: LevelConfig[] = BASE_LEVELS;
  private provisionalResult = false;
  private obstacles: Obstacle[] = [];
  private collectibles: Collectible[] = [];
  private milestones: Milestone[] = [];
  private powerUps: PowerUp[] = [];
  private challenges: ChallengePickup[] = [];
  private spawnPlans: ReturnType<SpawnSystem['generate']>[] = [];
  private vacancy: Vacancy | null = null;
  private difficultyId: DifficultyId = 'realistic';
  private profileReturnState: 'MENU' | 'GAMEOVER' = 'MENU';
  private journalReturnState: 'PAUSED' | 'GAMEOVER' = 'PAUSED';
  private activeChallenge: ChallengePickup | null = null;
  private readonly collectedSkills = new Set<string>();
  private readonly collectedFragments = new Set<string>();
  private readonly possibleFragments = new Set<string>();
  private milestonesReached = 0;
  private challengesCompleted = 0;
  private hiddenAbsurdity = 0;
  private maxScoreTotal = 0;
  private lootScoreTotal = 0;
  private lastReceipt: SharedReceipt | null = null;
  private rankTitle = 'Applicant';
  private runSeed = 0;
  private elapsed = 0;
  /** Reused each frame so the render path allocates nothing. */
  private readonly playerVisual: PlayerVisual = {
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    grounded: false,
    ducking: false,
    flash: false,
  };

  constructor(options: GameOptions) {
    const ctx = options.canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D canvas context is not available');
    const width = CONFIG.canvas.width;
    const height = CONFIG.canvas.height;
    const renderScale = resolveRenderScale(options.canvas, width);
    options.canvas.width = Math.round(width * renderScale);
    options.canvas.height = Math.round(height * renderScale);

    this.canvas = options.canvas;
    this.renderer = new Renderer(ctx, width, height, createSpriteRegistry(), renderScale);
    this.input = options.input;
    this.input.setEscapeHandler(() => this.handleEscape());
    // The canvas also handles Escape locally while focused. The global capture
    // handler normally acts first; this is a fallback if the host delivers the
    // event to the canvas but misses the global input listener.
    this.canvas.addEventListener('keydown', (event) => {
      if (isEscapeKey(event) && !event.repeat && this.state === 'PLAYING') {
        event.preventDefault();
        this.pause();
      }
    });
    this.store = options.store ?? new Store();
    this.ui = createUI(options.uiRoot, {
      onStart: (difficultyId) =>
        this.startRun({ careerId: CAREER.id, difficultyId }),
      onResume: () => this.resume(),
      onRestart: () => this.restartRun(),
      onHome: () => this.returnHome(),
      onContinueBriefing: () => this.continueBriefing(),
      onProfile: () => this.openProfile(),
      onCloseProfile: () => this.closeProfile(),
      onJournal: () => this.openKnowledgeJournal(),
      onCloseJournal: () => this.closeKnowledgeJournal(),
      onReplay: () => this.replay(),
      onContinueRun: () => this.continueRun(),
      onFinalizeRun: () => this.finalizeProvisional(),
      onChangeCareer: () => this.changeCareer(),
      onShareReceipt: () => this.shareReceipt(this.lastReceipt),
      onShareProfile: () => this.shareProfile(),
      onContinueTransition: () => this.advanceLevel(),
      onTouchMode: (mode: TouchMode) => {
        this.ui.touchControls.setMode(mode);
        this.ui.pause.setTouchMode(mode);
      },
      onPause: () => this.pause(),
      onSelectEra: (index: number) => this.selectAttractEra(index),
    }, this.input);
    this.loop = new GameLoop(
      CONFIG.fixedDt,
      (dt) => this.update(dt),
      () => this.render(),
    );
    const shared = readReceiptFromLocation();
    if (shared) this.ui.sharedReceipt.show(shared);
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
    this.ui.touchControls.releaseAll();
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
    this.ui.touchControls.sync(next);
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
    this.ui.challenge.hide();
    this.ui.profile.hide();
    this.ui.knowledgeJournal.hide();
    this.ui.pause.hide();
    this.ui.gameOver.hide();
    this.ui.hud.hide();
    this.ui.mainMenu.show({
      lastDifficultyId: this.store.lastDifficultyId,
      discoveredTechnologies: this.store.discoveredTechnologies,
      discoveredFragments: this.store.discoveredFragments,
      unlockedAchievements: this.store.unlockedAchievements,
    });
  }

  private startRun(profile: CareerProfile): void {
    this.difficultyId = getDifficulty(profile.difficultyId).id;
    this.profile = {
      careerId: CAREER.id,
      difficultyId: this.difficultyId,
    };

    this.store.setLastDifficulty(this.difficultyId);

    this.runSeed = randomSeed();
    this.scoring.reset();
    this.combinations.reset();
    this.powerUpSystem.reset();
    this.collectedSkills.clear();
    this.collectedFragments.clear();
    this.possibleFragments.clear();
    this.milestonesReached = 0;
    this.challengesCompleted = 0;
    this.hiddenAbsurdity = 0;
    this.levelIndex = 0;
    this.activeLevels = BASE_LEVELS;
    this.provisionalResult = false;
    this.vacancy = generateVacancy(
      getCareer(profile.careerId),
      mulberry32((this.runSeed ^ 0x51f15e) >>> 0),
    );
    const plannedChallengeIds = new Set(this.store.completedChallenges);
    this.spawnPlans = this.activeLevels.map((level, index) => {
      const seed = (this.runSeed + index * 7919) >>> 0;
      const options = {
        difficultyId: this.difficultyId,
        completedChallengeIds: [...plannedChallengeIds],
      };
      const spawn = new SpawnSystem(mulberry32(seed)).generate(level, this.profile!, options);
      for (const challenge of spawn.challenges) plannedChallengeIds.add(challenge.def.id);
      return spawn;
    });
    for (const spawn of this.spawnPlans) {
      for (const collectible of spawn.collectibles) {
        for (const fragmentId of collectible.def.fragments) this.possibleFragments.add(fragmentId);
      }
    }
    this.maxScoreTotal =
      this.spawnPlans.reduce((total, spawn) => total + spawn.maxScore, 0) +
      possibleCombinationBonus(this.possibleFragments);
    // The offer bar is drawn from the loot the market placed, not the whole
    // score ceiling (milestones and challenge points are not collectibles).
    this.lootScoreTotal = this.spawnPlans.reduce(
      (total, spawn) =>
        total + spawn.collectibles.reduce((sum, item) => sum + collectibleMaxPoints(item.def), 0),
      0,
    );

    this.ui.mainMenu.hide();
    this.ui.gameOver.hide();
    this.ui.pause.hide();
    this.ui.knowledgeJournal.hide();
    this.ui.hud.hide();
    this.ui.dialog.hide();
    this.ui.transition.hide();
    this.ui.challenge.hide();
    this.ui.profile.hide();
    this.ui.vacancyBriefing.show(this.vacancy);
    this.setState('VACANCY_BRIEFING');
  }

  private continueBriefing(): void {
    if (this.state !== 'VACANCY_BRIEFING') return;
    this.ui.vacancyBriefing.hide();
    this.startLevel();
  }

  private startLevel(): void {
    const level = this.activeLevels[this.levelIndex];
    this.level = level;
    this.camera.reset();
    this.player.reset(CONFIG.player.screenX);
    this.knowledge.reset();

    const spawn = this.spawnPlans[this.levelIndex];
    this.obstacles = spawn.obstacles;
    this.collectibles = spawn.collectibles;
    this.milestones = spawn.milestones;
    this.powerUps = spawn.powerUps;
    this.challenges = spawn.challenges;

    const palette = getPalette(level.palette);
    this.ui.hud.setLevel({
      eraId: level.id,
      eraLabel: eraLabel(level),
      accent: palette.accent,
      accentSecondary: palette.accentSecondary,
      levelNumber: this.levelIndex + 1,
      levelCount: this.activeLevels.length,
      milestoneFractions: level.milestones.map((m) => m.x / level.length),
      difficultyName: difficultyName(this.difficultyId, getDifficulty(this.difficultyId).name),
    });
    this.ui.hud.show();
    this.setState('PLAYING');
  }

  private completeLevel(): void {
    if (this.levelIndex >= this.activeLevels.length - 1) {
      // The base run ends with a provisional verdict. Declining it finalizes
      // the current offer; accepting appends the optional 2030 gauntlet.
      if (this.activeLevels.length === BASE_LEVELS.length) this.finishRun(false);
      else this.finishRun();
      return;
    }
    const cleared = this.level;
    const next = this.activeLevels[this.levelIndex + 1];
    this.setState('LEVEL_TRANSITION');
    this.ui.hud.hide();
    this.ui.transition.show({
      clearedEra: eraLabel(cleared),
      nextEra: eraLabel(next),
      score: this.scoring.total,
    });
  }

  private advanceLevel(): void {
    if (this.state !== 'LEVEL_TRANSITION') return;
    this.ui.transition.hide();
    this.levelIndex += 1;
    if (this.levelIndex >= this.activeLevels.length) {
      this.finishRun();
      return;
    }
    this.startLevel();
  }

  /** Accept the 2026 verdict without playing the optional era. */
  private finalizeProvisional(): void {
    if (this.state !== 'GAMEOVER' || !this.provisionalResult) return;
    this.finishRun(true);
  }

  /** Append the optional 2030 era and keep the run's score and discoveries. */
  private continueRun(): void {
    if (this.state !== 'GAMEOVER' || !this.provisionalResult || !this.profile) return;
    this.ui.gameOver.hide();
    this.activeLevels = LEVELS;
    const index = BASE_LEVELS.length;

    const plannedChallengeIds = new Set(this.store.completedChallenges);
    for (const plan of this.spawnPlans) {
      for (const challenge of plan.challenges) plannedChallengeIds.add(challenge.def.id);
    }
    const seed = (this.runSeed + index * 7919) >>> 0;
    const spawn = new SpawnSystem(mulberry32(seed)).generate(this.activeLevels[index], this.profile, {
      difficultyId: this.difficultyId,
      completedChallengeIds: [...plannedChallengeIds],
    });
    this.spawnPlans.push(spawn);
    for (const collectible of spawn.collectibles) {
      for (const fragmentId of collectible.def.fragments) this.possibleFragments.add(fragmentId);
    }
    this.maxScoreTotal =
      this.spawnPlans.reduce((total, plan) => total + plan.maxScore, 0) +
      possibleCombinationBonus(this.possibleFragments);
    this.lootScoreTotal = this.spawnPlans.reduce(
      (total, plan) =>
        total + plan.collectibles.reduce((sum, item) => sum + collectibleMaxPoints(item.def), 0),
      0,
    );

    this.provisionalResult = false;
    this.levelIndex = index;
    this.startLevel();
  }

  private pause(): void {
    if (this.state !== 'PLAYING') return;
    this.setState('PAUSED');
    this.ui.pause.setTouchMode(this.ui.touchControls.getMode());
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
      case 'PROFILE':
        this.closeProfile();
        break;
      case 'KNOWLEDGE_JOURNAL':
        this.closeKnowledgeJournal();
        break;
      case 'CHALLENGE':
        if (this.ui.challenge.hasAnswered) this.ui.challenge.continue();
        else this.ui.challenge.skip();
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

  private openProfile(): void {
    if (this.state !== 'MENU' && this.state !== 'GAMEOVER') return;
    this.profileReturnState = this.state;
    this.setState('PROFILE');
    this.ui.profile.show({
      lastDifficultyId: this.store.lastDifficultyId,
      discoveredTechnologies: this.store.discoveredTechnologies,
      discoveredFragments: this.store.discoveredFragments,
      unlockedCombinations: this.store.unlockedCombinations,
      completedChallenges: this.store.completedChallenges,
      unlockedAchievements: this.store.unlockedAchievements,
      consecutiveRejections: this.store.consecutiveRejections,
    });
  }

  private closeProfile(): void {
    if (this.state !== 'PROFILE') return;
    this.ui.profile.hide();
    this.setState(this.profileReturnState);
    if (this.profileReturnState === 'MENU') this.ui.mainMenu.focusStart();
  }

  private openKnowledgeJournal(): void {
    if (this.state !== 'PAUSED' && this.state !== 'GAMEOVER') return;
    this.journalReturnState = this.state;
    this.setState('KNOWLEDGE_JOURNAL');
    this.ui.knowledgeJournal.show({
      technologyIds: [...this.collectedSkills],
      fragmentIds: [...this.collectedFragments],
    });
  }

  private closeKnowledgeJournal(): void {
    if (this.state !== 'KNOWLEDGE_JOURNAL') return;
    this.ui.knowledgeJournal.hide();
    this.setState(this.journalReturnState);
    if (this.journalReturnState === 'PAUSED') this.ui.pause.focusJournal();
    // On results, Enter means "Run again" — focus that button so the hint holds.
    else this.ui.gameOver.focusReplay();
  }

  private replay(): void {
    if (this.state !== 'GAMEOVER' || !this.profile) return;
    this.startRun(this.profile);
  }

  private changeCareer(): void {
    if (this.state !== 'GAMEOVER') return;
    this.showMenu();
  }

  private shareReceipt(receipt: SharedReceipt | null): void {
    if (receipt) this.copyShare(receiptUrl(receipt));
  }

  private shareProfile(): void {
    const rank = dossierRank(
      this.store.discoveredTechnologies.length,
      this.store.discoveredFragments.length,
      this.store.unlockedAchievements.length,
    );
    const receipt: SharedReceipt = {
      v: 1,
      ending: 'Player Dossier',
      reason: 'The market keeps what you learned, not what you scored.',
      offered: false,
      score: 0,
      threshold: 0,
      variance: 0,
      absurdity: 0,
      technologies: this.store.discoveredTechnologies.length,
      fragments: this.store.discoveredFragments.length,
      rank: rank.title,
      difficulty: getDifficulty(this.store.lastDifficultyId).name,
      streak: this.store.consecutiveRejections,
    };
    this.copyShare(receiptUrl(receipt));
  }

  private copyShare(url: string): void {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url).catch(() => window.prompt('Copy this link', url));
    } else {
      window.prompt('Copy this link', url);
    }
  }

  private onDialogDismissed(): void {
    if (this.state !== 'DIALOG') return;
    this.setState('PLAYING');
  }

  private finishRun(final = true): void {
    if (!this.profile) {
      this.showMenu();
      return;
    }
    this.provisionalResult = !final;
    this.setState('GAMEOVER');
    this.ui.hud.hide();
    this.ui.dialog.hide();
    this.ui.transition.hide();
    this.ui.vacancyBriefing.hide();
    this.ui.challenge.hide();
    this.ui.knowledgeJournal.hide();

    const career = getCareer(this.profile.careerId);
    const difficulty = getDifficulty(this.difficultyId);
    const breakdown = this.scoring.snapshot();
    const technicalScore =
      breakdown.points.technology +
      breakdown.points.fragment +
      breakdown.points.specialBonus +
      breakdown.points.combinationBonus;
    const offer = evaluateEnding(
      this.scoring.total,
      this.lootScoreTotal,
      mulberry32((this.runSeed ^ 0xa53c9e) >>> 0),
      this.hiddenAbsurdity,
      difficulty.offerChanceAdjustment,
    );
    const runRecord: RunRecord = {
      id: `${this.runSeed}-${Date.now()}`,
      playedAt: new Date().toISOString(),
      careerId: career.id,
      careerName: career.name,
      difficultyId: difficulty.id,
      score: this.scoring.total,
      offered: offer.offered,
      rejectionReason: offer.offered ? null : offer.reason,
      endingId: offer.endingId,
      technologyCount: this.collectedSkills.size,
      fragmentCount: this.collectedFragments.size,
      combinationCount: this.combinations.unlockedCombinationIds.size,
      milestonesReached: this.milestonesReached,
      challengeCount: this.challengesCompleted,
      technicalScore,
      collectedTechnologyIds: [...this.collectedSkills],
    };
    // Only the streak is kept; scores and run history are deliberately discarded.
    // A provisional 2026 verdict does not touch it — that happens once, at the
    // final verdict (either "Take this result" or the end of 2030).
    if (final) this.store.recordOutcome(offer.offered);
    const categories = new Set(
      [...this.collectedSkills]
        .map((id) => COLLECTIBLE_BY_ID[id]?.category)
        .filter((category): category is NonNullable<typeof category> => Boolean(category)),
    );
    const newlyUnlockedAchievements = final
      ? this.achievementSystem
          .evaluate(
            {
              ...runRecord,
              categoryCount: categories.size,
              completedFinalEra: this.levelIndex === this.activeLevels.length - 1,
              completed2030: this.levelIndex === LEVELS.length - 1,
              technicalScore,
            },
            this.store,
          )
          .map((id) => {
            const name = ACHIEVEMENTS.find((achievement) => achievement.id === id)?.name ?? id;
            return achievementName(id, name);
          })
      : [];
    const rank = dossierRank(
      this.store.discoveredTechnologies.length,
      this.store.discoveredFragments.length,
      this.store.unlockedAchievements.length,
    );
    this.rankTitle = rank.title;
    const shownRank = rankTitle(rank.id, rank.title);
    const shownDifficulty = difficultyName(difficulty.id, difficulty.name);
    const shownEnding = endingLabel(offer.endingId, offer.endingLabel);
    const shownReason = endingReason(offer.endingId, offer.reasonIndex, offer.reason);
    const shownOffer = { ...offer, endingLabel: shownEnding, reason: shownReason };
    const frankenstack = frankenstackTitle([...this.collectedSkills]);
    this.lastReceipt = {
      v: 1,
      ending: shownEnding,
      reason: shownReason,
      offered: offer.offered,
      score: this.scoring.total,
      threshold: offer.threshold,
      variance:
        this.lootScoreTotal > 0
          ? Math.round((offer.threshold / this.lootScoreTotal - 1) * 100)
          : 0,
      absurdity: Math.min(100, Math.max(0, this.hiddenAbsurdity * 5)),
      technologies: this.collectedSkills.size,
      fragments: this.collectedFragments.size,
      rank: shownRank,
      difficulty: shownDifficulty,
      streak: this.store.consecutiveRejections,
    };
    this.ui.gameOver.show({
      careerName: careerName(career.id, career.name),
      difficultyName: shownDifficulty,
      newlyUnlockedAchievements,
      score: this.scoring.total,
      maxScore: this.maxScoreTotal,
      lootScore: this.lootScoreTotal,
      absurdity: this.lastReceipt.absurdity,
      rank: shownRank,
      frankenstack,
      streak: this.store.consecutiveRejections,
      breakdown,
      offer: shownOffer,
      knowledge: {
        technologyIds: [...this.collectedSkills],
        fragmentIds: [...this.collectedFragments],
      },
      statistics: {
        technologyCount: this.collectedSkills.size,
        fragmentCount: this.collectedFragments.size,
        combinationCount: this.combinations.unlockedCombinationIds.size,
        milestonesReached: this.milestonesReached,
        challengeCount: this.challengesCompleted,
        technicalScore,
      },
      canContinue: !final,
    });
  }

  // ── Simulation ───────────────────────────────────────────────────────

  private update(dt: number): void {
    this.elapsed += dt;
    switch (this.state) {
      case 'MENU':
        this.updateAttract(dt);
        break;
      case 'VACANCY_BRIEFING':
        this.updateVacancyBriefing();
        break;
      case 'PROFILE':
        if (this.profileReturnState === 'MENU') this.updateAttract(dt);
        break;
      case 'KNOWLEDGE_JOURNAL':
        break;
      case 'PLAYING':
        this.updatePlaying(dt);
        break;
      case 'CHALLENGE':
        this.updateChallenge();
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
        getDifficulty(this.difficultyId).speedMultiplier *
        (1 + levelProgress * 0.1) *
        this.powerUpSystem.speedMultiplier,
    );
    this.camera.follow(this.player.x, CONFIG.player.screenX);
    const playerBox = this.player.hitbox;

    for (const type of this.powerUpSystem.collect(this.powerUps, playerBox)) {
      this.emitToast({
        kind: 'bonus',
        title: t('toast.activated', { name: powerUpName(type, POWER_UPS[type].name) }),
        text: POWER_UPS[type].description,
      });
    }

    const challenge = this.challenges.find(
      (pickup) => !pickup.collected && aabbOverlap(pickup.aabb, playerBox),
    );
    if (challenge) {
      challenge.collected = true;
      this.openChallenge(challenge);
      return;
    }

    // Milestones: toast + points.
    for (const milestone of this.milestoneSystem.update(this.milestones, this.player.x)) {
      this.milestonesReached += 1;
      this.scoring.add('milestone');
      this.emitToast({
        kind: 'milestone',
        title: t('toast.milestone', { label: milestone.label }),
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
            title: t('toast.referralUsed'),
            text: t('toast.referralText'),
          });
          continue;
        }
        const outcome = this.eventSystem.trigger(obstacle.def);
        this.hiddenAbsurdity += 1;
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
      this.emitToast({
        kind: 'fragment',
        title: pickup.fragment.name,
        text: pickup.fragment.mnemonic ?? pickup.fragment.name,
        points: CONFIG.scoring.fragment,
      });
      for (const combo of this.combinations.addFragment(pickup.fragment.id, this.scoring)) {
        this.store.recordDiscovery('combination', combo.combination.id);
        this.emitToast({
          kind: 'bonus',
          title: t('toast.unlocked', { name: combo.combination.name }),
          text: combo.combination.mnemonic,
          points: combo.points,
        });
      }
      if (pickup.completedCollectible) {
        this.emitToast({
          kind: 'bonus',
          title: t('toast.specialBonus', { name: pickup.completedCollectible }),
          text: t('toast.completeSet'),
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
          title: t('toast.referralUsed'),
          text: t('toast.referralText'),
        });
        continue;
      }
      if (!aabbOverlap(rect, playerBox)) continue;
      obstacle.consumed = true;
      if (this.player.iframes > 0) continue;
      if (this.powerUpSystem.consumeReferral()) {
        this.emitToast({
          kind: 'bonus',
          title: t('toast.referralUsed'),
          text: t('toast.referralText'),
        });
        continue;
      }
      if (this.powerUpSystem.consumeSeniority()) {
        this.emitToast({
          kind: 'bonus',
          title: t('toast.seniorityHit'),
          text: t('toast.seniorityText'),
        });
        continue;
      }
      const applied = this.scoring.addPenalty(CONFIG.stumble.penalty);
      this.player.startIFrames(CONFIG.stumble.iframesMs / 1000);
      this.player.startSlowdown(CONFIG.stumble.slowDurationSeconds);
      this.emitToast({
        kind: 'penalty',
        title: t('toast.stumble'),
        text: t('toast.stumbleText'),
        points: -applied,
      });
    }

    if (this.player.x >= this.level.length) {
      this.completeLevel();
    }
  }

  private collectTechnology(c: Collectible): void {
    this.collectedSkills.add(c.def.id);
    this.store.recordDiscovery('technology', c.def.id);
    const points = this.scoring.addTechnology(c.def);
    this.emitToast({
      kind: 'tech',
      title: t('toast.collected', { name: c.def.name }),
      text: c.def.mnemonic,
      points,
    });
    this.knowledge.spawnFromCollectible(c.def, c.x);
  }

  private openChallenge(challenge: ChallengePickup): void {
    this.activeChallenge = challenge;
    this.setState('CHALLENGE');
    this.ui.challenge.show(
      localizedChallenge(challenge.def),
      (answer) => this.answerChallenge(answer),
      () => this.finishChallenge(),
      () => this.finishChallenge(),
    );
  }

  private answerChallenge(answer: number): { points: number; response: string } {
    const challenge = this.activeChallenge?.def;
    if (!challenge) return { points: 0, response: '' };
    const result = this.challengeSystem.answer(challenge, answer);
    this.challengesCompleted += 1;
    this.store.recordChallengeCompletion(challenge.id);
    this.hiddenAbsurdity += result.absurdity;
    const points =
      result.points >= 0
        ? this.scoring.add('challengeBonus', result.points)
        : -this.scoring.addPenalty(-result.points);
    return {
      points,
      response: challengeOptionResponse(challenge.id, answer, result.response),
    };
  }

  private finishChallenge(): void {
    if (this.state !== 'CHALLENGE') return;
    this.activeChallenge = null;
    this.setState('PLAYING');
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

  private updateChallenge(): void {
    if (this.input.consumePress('answer1')) this.ui.challenge.choose(0);
    else if (this.input.consumePress('answer2')) this.ui.challenge.choose(1);
    else if (this.input.consumePress('answer3')) this.ui.challenge.choose(2);
    else if (this.input.consumePress('answer4')) this.ui.challenge.choose(3);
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
    if (!this.input.consumePress('confirm')) return;
    if (this.provisionalResult) this.continueRun();
    else this.replay();
  }

  /** Advance the attract-mode era on a timer; manual picks restart the dwell. */
  private updateAttract(dt: number): void {
    this.attractEraElapsed += dt;
    if (this.attractEraElapsed < CONFIG.attract.eraSeconds) return;
    this.attractEraElapsed = 0;
    this.attractEraIndex = (this.attractEraIndex + 1) % LEVELS.length;
  }

  /** Marquee bulb click: pin an era now, then let the cycle resume from it. */
  private selectAttractEra(index: number): void {
    if (!Number.isInteger(index) || index < 0 || index >= LEVELS.length) return;
    this.attractEraIndex = index;
    this.attractEraElapsed = 0;
    this.ui.mainMenu.setEra(index);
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
      case 'CHALLENGE':
        this.renderWorld();
        break;
      case 'KNOWLEDGE_JOURNAL':
        if (this.journalReturnState === 'PAUSED') this.renderWorld();
        else this.renderBackdropOnly(LEVELS[LEVELS.length - 1].palette, this.elapsed * 12);
        break;
      case 'PROFILE':
        if (this.profileReturnState === 'MENU') this.renderAttract();
        else this.renderBackdropOnly(LEVELS[LEVELS.length - 1].palette, this.elapsed * 12);
        break;
      case 'LEVEL_TRANSITION': {
        const next =
          this.activeLevels[Math.min(this.levelIndex + 1, this.activeLevels.length - 1)];
        this.renderBackdropOnly(next.palette, this.elapsed * 40);
        break;
      }
      case 'GAMEOVER':
        this.renderBackdropOnly(LEVELS[LEVELS.length - 1].palette, this.elapsed * 12);
        break;
    }
  }

  private renderAttract(): void {
    // The title cabinet cycles through the eras behind the marquee; the
    // marquee bulbs can also pin one manually.
    const eraIndex = this.attractEraIndex;
    const level = LEVELS[eraIndex];
    this.ui.mainMenu.setEra(eraIndex);
    const drift = this.elapsed * 34;
    const bob = Math.sin(this.elapsed * 3.2) * 2;
    const r = this.renderer;
    r.drawBackdrop(level.palette, drift, this.elapsed, 0.22);
    r.drawGround(level.palette, drift);
    r.drawPlayer(
      {
        x: CONFIG.player.screenX,
        y: CONFIG.groundY - CONFIG.player.height + bob,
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

    const levelProgress = clamp(this.player.x / level.length, 0, 1);
    r.drawBackdrop(level.palette, cameraX, time, levelProgress);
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
        r.drawFragment(f.def, f.x, f.y, f.size, time);
      }

      for (const powerUp of this.powerUps) {
        if (powerUp.collected) continue;
        if (powerUp.x + powerUp.size < cameraX - 40 || powerUp.x > viewRight) continue;
        r.drawPowerUp(powerUp.type, powerUp.x, powerUp.y, powerUp.size, time);
      }

      for (const challenge of this.challenges) {
        if (challenge.collected) continue;
        if (challenge.x + challenge.size < cameraX - 40 || challenge.x > viewRight) continue;
        r.drawChallengePickup(challenge.x, challenge.y, challenge.size, time);
      }

      const p = this.player;
      const visual = this.playerVisual;
      visual.x = p.x;
      visual.y = p.y;
      visual.w = p.width;
      visual.h = p.height;
      visual.grounded = p.grounded;
      visual.ducking = p.ducking;
      visual.flash = p.iframes > 0 && Math.floor((time * 1000) / 70) % 2 === 0;
      r.drawPlayer(visual, time);
    });

    // HUD is DOM, but syncing here keeps it at most once per rendered frame.
    this.ui.hud.update({
      score: this.scoring.total,
      fragments: this.scoring.count('fragment'),
      progress: clamp(this.player.x / this.level.length, 0, 1),
      powerUps: this.powerUpSystem.status,
      roleName: this.profile ? getCareer(this.profile.careerId).name : 'Developer',
    });
  }
}
