import { blurActive, hideElement, isShown, showElement } from './dom';
import { isEscapeKey } from '../game/Input';
import { t } from '../i18n';
import { touchModeLabel } from '../i18n/content';
import type { TouchMode } from './TouchControls';

export interface PauseCallbacks {
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
  onJournal: () => void;
  onTouchMode: (mode: TouchMode) => void;
}

const TOUCH_MODES: TouchMode[] = ['auto', 'on', 'off'];
const TOUCH_LABELS: Record<TouchMode, string> = {
  auto: 'Auto',
  on: 'On',
  off: 'Off',
};

/** Pause screen shown when ESC is pressed during play. */
export class PauseOverlay {
  private readonly el: HTMLDivElement;
  private touchMode: TouchMode = 'auto';

  constructor(root: HTMLElement, callbacks: PauseCallbacks) {
    this.el = document.createElement('div');
    this.el.className = 'overlay pause-overlay hidden';
    this.el.innerHTML = `
      <section class="pause-card" role="dialog" aria-modal="true" aria-labelledby="pause-title">
        <div class="pause-card-head">
          <span class="pause-led" aria-hidden="true"></span>
          <span class="pause-stamp" aria-hidden="true">${t('pause.stamp')}</span>
        </div>
        <h2 id="pause-title">${t('pause.title')}</h2>
        <p class="pause-copy">${t('pause.copy')}</p>
        <div class="overlay-actions">
          <button type="button" class="btn btn-primary" data-act="resume">${t('pause.resume')} <span class="key">ESC</span></button>
          <button type="button" class="btn" data-act="journal">${t('pause.journal')}</button>
          <button type="button" class="btn pause-controls-toggle" data-act="controls" aria-expanded="false" aria-controls="pause-controls">${t('pause.controls')}</button>
          <button type="button" class="btn pause-touch-toggle" data-act="touch-mode" aria-label="${t('pause.touchModeLabel')}">${t('pause.touchMode', { mode: '<b class="touch-mode-label">' + touchModeLabel(this.touchMode, TOUCH_LABELS[this.touchMode]) + '</b>' })}</button>
          <button type="button" class="btn" data-act="restart">${t('pause.restart')}</button>
          <button type="button" class="btn" data-act="home">${t('pause.home')}</button>
        </div>
        <div class="pause-controls hidden" id="pause-controls">
          <div><kbd>SPACE</kbd> / <kbd>W</kbd><span>${t('pause.jump')}</span></div>
          <div><kbd>A</kbd> / <kbd>D</kbd><span>${t('pause.steer')}</span></div>
          <div><kbd>S</kbd><span>${t('pause.slide')}</span></div>
          <div><kbd>1</kbd>–<kbd>4</kbd><span>${t('pause.answerRecruiter')}</span></div>
          <div><kbd>TOUCH</kbd><span>${t('pause.touchPad')}</span></div>
        </div>
        <small class="pause-footnote">${t('pause.footnote')}</small>
      </section>`;
    root.appendChild(this.el);

    const resumeButton = this.el.querySelector<HTMLButtonElement>('[data-act="resume"]')!;
    resumeButton.addEventListener('click', () => {
      callbacks.onResume();
    });
    // Keep a local fallback on the focused Resume control. The global input
    // handler normally handles Escape first; the state guard avoids toggling
    // twice if both listeners receive the same key event.
    resumeButton.addEventListener('keydown', (event) => {
      if (isEscapeKey(event) && !event.repeat && this.visible) {
        event.preventDefault();
        callbacks.onResume();
      }
    });
    this.el.querySelector<HTMLButtonElement>('[data-act="restart"]')?.addEventListener('click', () => {
      callbacks.onRestart();
    });
    this.el.querySelector<HTMLButtonElement>('[data-act="home"]')?.addEventListener('click', () => {
      callbacks.onHome();
    });
    this.el.querySelector<HTMLButtonElement>('[data-act="journal"]')?.addEventListener('click', () => {
      callbacks.onJournal();
    });
    const controlsToggle = this.el.querySelector<HTMLButtonElement>('[data-act="controls"]');
    const controlsPanel = this.el.querySelector<HTMLElement>('#pause-controls');
    controlsToggle?.addEventListener('click', () => {
      if (!controlsPanel || !controlsToggle) return;
      const expanded = controlsToggle.getAttribute('aria-expanded') === 'true';
      controlsToggle.setAttribute('aria-expanded', String(!expanded));
      controlsPanel.classList.toggle('hidden', expanded);
    });
    this.el.querySelector<HTMLButtonElement>('[data-act="touch-mode"]')?.addEventListener('click', () => {
      const next = TOUCH_MODES[(TOUCH_MODES.indexOf(this.touchMode) + 1) % TOUCH_MODES.length];
      callbacks.onTouchMode(next);
    });
  }

  /** Reflect the persisted touch-control mode on the Pause button. */
  setTouchMode(mode: TouchMode): void {
    this.touchMode = mode;
    this.el
      .querySelector<HTMLElement>('.touch-mode-label')
      ?.replaceChildren(touchModeLabel(mode, TOUCH_LABELS[mode]));
  }

  show(): void {
    showElement(this.el);
    this.el.querySelector<HTMLButtonElement>('[data-act="resume"]')?.focus({ preventScroll: true });
  }

  focusJournal(): void {
    this.el.querySelector<HTMLButtonElement>('[data-act="journal"]')?.focus({ preventScroll: true });
  }

  hide(): void {
    hideElement(this.el);
    blurActive();
  }

  get visible(): boolean {
    return isShown(this.el);
  }
}
