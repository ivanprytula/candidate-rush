import { blurActive, hideElement, isShown, showElement } from './dom';

export interface PauseCallbacks {
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
  onJournal: () => void;
}

/** Pause screen shown when ESC is pressed during play. */
export class PauseOverlay {
  private readonly el: HTMLDivElement;

  constructor(root: HTMLElement, callbacks: PauseCallbacks) {
    this.el = document.createElement('div');
    this.el.className = 'overlay pause-overlay hidden';
    this.el.innerHTML = `
      <section class="pause-card" role="dialog" aria-modal="true" aria-labelledby="pause-title">
        <div class="pause-card-head">
          <span class="pause-led" aria-hidden="true"></span>
          <span class="pause-stamp" aria-hidden="true">PAUSE</span>
        </div>
        <h2 id="pause-title">Take a breather</h2>
        <p class="pause-copy">The job market will wait. It has nothing else to do.</p>
        <div class="overlay-actions">
          <button type="button" class="btn btn-primary" data-act="resume">Resume <span class="key">ESC</span></button>
          <button type="button" class="btn" data-act="journal">Knowledge journal</button>
          <button type="button" class="btn pause-controls-toggle" data-act="controls" aria-expanded="false" aria-controls="pause-controls">Controls</button>
          <button type="button" class="btn" data-act="restart">Restart run</button>
          <button type="button" class="btn" data-act="home">Home screen</button>
        </div>
        <div class="pause-controls hidden" id="pause-controls">
          <div><kbd>SPACE</kbd> / <kbd>W</kbd><span>Jump twice</span></div>
          <div><kbd>A</kbd> / <kbd>D</kbd><span>Steer</span></div>
          <div><kbd>S</kbd><span>Slide</span></div>
          <div><kbd>1</kbd>–<kbd>4</kbd><span>Answer recruiter</span></div>
        </div>
        <small class="pause-footnote">The application is still open. Probably.</small>
      </section>`;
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
