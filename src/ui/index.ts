import type { DifficultyId } from '../content/difficulties';
import type { Input } from '../game/Input';
import { Dialog } from './Dialog';
import { GameOver } from './GameOver';
import { HUD } from './HUD';
import { LevelTransition } from './LevelTransition';
import { MainMenu } from './MainMenu';
import { PauseOverlay } from './PauseOverlay';
import { VacancyBriefing } from './VacancyBriefing';
import { ChallengeOverlay } from './ChallengeOverlay';
import { ProfileScreen } from './ProfileScreen';
import { KnowledgeJournal } from './KnowledgeJournal';
import { TouchControls, type TouchMode } from './TouchControls';
import { SharedReceiptOverlay } from './SharedReceipt';

export interface UICallbacks {
  onStart: (difficultyId: DifficultyId) => void;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
  onContinueBriefing: () => void;
  onProfile: () => void;
  onCloseProfile: () => void;
  onJournal: () => void;
  onCloseJournal: () => void;
  onReplay: () => void;
  onContinueRun: () => void;
  onFinalizeRun: () => void;
  onChangeCareer: () => void;
  onShareReceipt: () => void;
  onShareProfile: () => void;
  onContinueTransition: () => void;
  onTouchMode: (mode: TouchMode) => void;
  onPause: () => void;
  /** Marquee bulb click: pin the attract-mode era. */
  onSelectEra: (index: number) => void;
}

export interface UIBundle {
  mainMenu: MainMenu;
  hud: HUD;
  dialog: Dialog;
  pause: PauseOverlay;
  transition: LevelTransition;
  vacancyBriefing: VacancyBriefing;
  challenge: ChallengeOverlay;
  profile: ProfileScreen;
  knowledgeJournal: KnowledgeJournal;
  gameOver: GameOver;
  touchControls: TouchControls;
  sharedReceipt: SharedReceiptOverlay;
}

/** Build all DOM overlay UI inside the given root element. */
export function createUI(root: HTMLElement, callbacks: UICallbacks, input: Input): UIBundle {
  return {
    hud: new HUD(root, callbacks.onPause),
    mainMenu: new MainMenu(root, {
      onStart: callbacks.onStart,
      onProfile: callbacks.onProfile,
      onSelectEra: callbacks.onSelectEra,
    }),
    pause: new PauseOverlay(root, {
      onResume: callbacks.onResume,
      onRestart: callbacks.onRestart,
      onHome: callbacks.onHome,
      onJournal: callbacks.onJournal,
      onTouchMode: callbacks.onTouchMode,
    }),
    dialog: new Dialog(root),
    transition: new LevelTransition(root, { onContinue: callbacks.onContinueTransition }),
    vacancyBriefing: new VacancyBriefing(root, callbacks.onContinueBriefing),
    challenge: new ChallengeOverlay(root),
    gameOver: new GameOver(root, {
      onReplay: callbacks.onReplay,
      onContinue: callbacks.onContinueRun,
      onFinalize: callbacks.onFinalizeRun,
      onChangeCareer: callbacks.onChangeCareer,
      onProfile: callbacks.onProfile,
      onJournal: callbacks.onJournal,
      onShare: callbacks.onShareReceipt,
    }),
    profile: new ProfileScreen(root, callbacks.onCloseProfile, callbacks.onShareProfile),
    knowledgeJournal: new KnowledgeJournal(root, callbacks.onCloseJournal),
    touchControls: new TouchControls(root, input),
    sharedReceipt: new SharedReceiptOverlay(root),
  };
}

export type { GameOverData } from './GameOver';
export type { ToastInput } from './HUD';
export type { TransitionInfo } from './LevelTransition';
export type { Vacancy } from '../systems/VacancySystem';
export type { MenuSaveView } from './MainMenu';
export type { TouchMode } from './TouchControls';
