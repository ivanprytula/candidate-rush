import { blurActive, hideElement, isShown, showElement } from './dom';

export interface PauseCallbacks {
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}

/** Pause screen shown when ESC is pressed during play. */
export class PauseOverlay {
  private readonly el: HTMLDivElement;

  constructor(root: HTMLElement, callbacks: PauseCallbacks) {
    this.el = document.createElement('div');
    this.el.className = 'overlay pause-overlay hidden';
    this.el.innerHTML = `
      <div class="overlay-card" role="dialog" aria-modal="true">
        <div class="kicker">PAUSED</div>
        <h2>Take a breather</h2>
        <p>The job market will wait. It has nothing else to do.</p>
        <div class="overlay-actions">
          <button type="button" class="btn btn-primary" data-act="resume">Resume <span class="key">ESC</span></button>
          <button type="button" class="btn" data-act="restart">Restart run</button>
          <button type="button" class="btn" data-act="home">Home screen</button>
        </div>
      </div>`;
    root.appendChild(this.el);

    this.el.querySelector<HTMLButtonElement>('[data-act="resume"]')?.addEventListener('click', () => {
      callbacks.onResume();
    });
    this.el.querySelector<HTMLButtonElement>('[data-act="restart"]')?.addEventListener('click', () => {
      callbacks.onRestart();
    });
    this.el.querySelector<HTMLButtonElement>('[data-act="home"]')?.addEventListener('click', () => {
      callbacks.onHome();
    });
  }

  show(): void {
    showElement(this.el);
    this.el.querySelector<HTMLButtonElement>('[data-act="resume"]')?.focus({ preventScroll: true });
  }

  hide(): void {
    hideElement(this.el);
    blurActive();
  }

  get visible(): boolean {
    return isShown(this.el);
  }
}
