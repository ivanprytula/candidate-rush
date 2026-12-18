import { blurActive, hideElement, isShown, showElement } from './dom';

export interface TransitionInfo {
  clearedEra: string;
  nextEra: string;
  score: number;
}

export interface TransitionCallbacks {
  onContinue: () => void;
}

/** Interstitial shown between historical levels. Waits for the player to continue. */
export class LevelTransition {
  private readonly el: HTMLDivElement;
  private readonly nextEl: HTMLElement;
  private readonly subEl: HTMLElement;
  private readonly scoreEl: HTMLElement;
  private readonly nextLabelEl: HTMLElement;

  constructor(root: HTMLElement, callbacks: TransitionCallbacks) {
    this.el = document.createElement('div');
    this.el.className = 'overlay transition-overlay hidden';
    this.el.innerHTML = `
      <div class="overlay-card transition-card" role="status">
        <h2 class="tr-title"></h2>
        <p class="transition-sub"></p>
        <div class="transition-score">Score so far: <b class="tr-score">0</b></div>
        <div class="transition-next"></div>
        <div class="transition-hint">Press <kbd>SPACE</kbd> or <kbd>ENTER</kbd> when you are ready</div>
        <div class="overlay-actions">
          <button type="button" class="btn btn-primary tr-continue">Continue</button>
        </div>
      </div>`;
    root.appendChild(this.el);

    this.nextEl = this.el.querySelector('.tr-title')!;
    this.subEl = this.el.querySelector('.transition-sub')!;
    this.scoreEl = this.el.querySelector('.tr-score')!;
    this.nextLabelEl = this.el.querySelector('.transition-next')!;
    this.el.querySelector('.tr-continue')?.addEventListener('click', () => {
      callbacks.onContinue();
    });
  }

  show(info: TransitionInfo): void {
    const clearedName = info.clearedEra.split('—')[0].trim();
    const nextName = info.nextEra.split('—')[0].trim();
    this.nextEl.innerHTML = `${clearedName} <span class="arrow">&rarr;</span> ${nextName}`;
    this.subEl.textContent = `${info.clearedEra} survived.`;
    this.scoreEl.textContent = info.score.toLocaleString('en-US');
    this.nextLabelEl.innerHTML = `Next up: <b>${info.nextEra}</b>`;

    showElement(this.el);
    // Match the other overlays: keyboard focus lands on the primary action.
    this.el.querySelector<HTMLButtonElement>('.tr-continue')?.focus({ preventScroll: true });
  }

  hide(): void {
    hideElement(this.el);
    blurActive();
  }

  get visible(): boolean {
    return isShown(this.el);
  }
}
