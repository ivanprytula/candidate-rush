import type { CareerProfile } from '../career/CareerProfile';
import { Dialog } from './Dialog';
import { GameOver } from './GameOver';
import { HUD } from './HUD';
import { LevelTransition } from './LevelTransition';
import { MainMenu } from './MainMenu';
import { PauseOverlay } from './PauseOverlay';

export interface UICallbacks {
  onStart: (profile: CareerProfile) => void;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
  onReplay: () => void;
  onChangeCareer: () => void;
  onContinueTransition: () => void;
}

export interface UIBundle {
  mainMenu: MainMenu;
  hud: HUD;
  dialog: Dialog;
  pause: PauseOverlay;
  transition: LevelTransition;
  gameOver: GameOver;
}

/** Build all DOM overlay UI inside the given root element. */
export function createUI(root: HTMLElement, callbacks: UICallbacks): UIBundle {
  return {
    hud: new HUD(root),
    mainMenu: new MainMenu(root, { onStart: callbacks.onStart }),
    pause: new PauseOverlay(root, {
      onResume: callbacks.onResume,
      onRestart: callbacks.onRestart,
      onHome: callbacks.onHome,
    }),
    dialog: new Dialog(root),
    transition: new LevelTransition(root, { onContinue: callbacks.onContinueTransition }),
    gameOver: new GameOver(root, {
      onReplay: callbacks.onReplay,
      onChangeCareer: callbacks.onChangeCareer,
    }),
  };
}

export type { GameOverData } from './GameOver';
export type { ToastInput } from './HUD';
export type { TransitionInfo } from './LevelTransition';
export type { MenuSaveView } from './MainMenu';
