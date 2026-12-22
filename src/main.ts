import './style.css';
import { CONFIG } from './config';
import { Game } from './game/Game';
import { Input } from './game/Input';
import { initLocale } from './i18n';

// Resolve EN/UA before any UI is constructed.
initLocale();

const stage = document.getElementById('stage') as HTMLElement;
const canvas = document.getElementById('game') as HTMLCanvasElement;
const uiRoot = document.getElementById('ui') as HTMLElement;

/**
 * Desktop: scale the fixed 960x540 stage to fit the window.
 * Phones: CSS takes over — the stage fills the viewport and the canvas is
 * letterboxed, while HTML UI is laid out in real device pixels.
 */
const compactQuery = window.matchMedia(
  '(max-width: 760px), (orientation: portrait), (orientation: landscape) and (max-height: 520px)',
);

function fitStage(): void {
  if (compactQuery.matches) {
    stage.style.transform = '';
    return;
  }
  const margin = 20;
  const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
  const viewportHeight = document.documentElement.clientHeight || window.innerHeight;
  const scale = Math.min(
    (viewportWidth - margin) / CONFIG.canvas.width,
    (viewportHeight - margin) / CONFIG.canvas.height,
    1.5,
  );
  stage.style.transform = `translate(-50%, -50%) scale(${Math.max(0.3, scale)})`;
}

window.addEventListener('resize', fitStage);
compactQuery.addEventListener?.('change', fitStage);
fitStage();

const input = new Input(window);
const game = new Game({ canvas, uiRoot, input });
window.addEventListener('blur', () => game.onWindowBlur());
game.start();

// Development-only handle for debugging in the browser console and QA scripts.
declare global {
  interface Window {
    __careerSurvival?: Game;
  }
}
if (import.meta.env.DEV) window.__careerSurvival = game;
