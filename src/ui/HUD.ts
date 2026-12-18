import { formatScore, hideElement, showElement } from './dom';

export interface HudLevelInfo {
  eraLabel: string;
  levelNumber: number;
  levelCount: number;
  /** Milestone x positions as fractions (0..1) of the level length. */
  milestoneFractions: number[];
}

export interface HudState {
  score: number;
  fragments: number;
  /** Progress through the current level, 0..1. */
  progress: number;
}

export type ToastKind = 'milestone' | 'fragment' | 'bonus' | 'penalty' | 'tech';

export interface ToastInput {
  kind: ToastKind;
  title: string;
  text?: string;
  points?: number;
}

const TOAST_DURATION_MS: Record<ToastKind, number> = {
  milestone: 2200,
  fragment: 3800,
  bonus: 3000,
  penalty: 1500,
  tech: 2400,
};

const MAX_TOASTS = 3;

/** In-game overlay: era, level, progress bar, score, fragment count and toasts. */
export class HUD {
  private readonly el: HTMLDivElement;
  private readonly eraEl: HTMLElement;
  private readonly levelEl: HTMLElement;
  private readonly scoreEl: HTMLElement;
  private readonly fragEl: HTMLElement;
  private readonly fillEl: HTMLElement;
  private readonly ticksEl: HTMLElement;
  private readonly toastsEl: HTMLElement;

  private lastScore = -1;
  private lastFragments = -1;
  private lastProgress = -1;

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'hud hidden';
    this.el.innerHTML = `
      <div class="hud-top">
        <div class="hud-left">
          <div class="hud-era"></div>
          <div class="hud-level"></div>
        </div>
        <div class="hud-progress">
          <div class="progress-track">
            <div class="progress-fill"></div>
            <div class="progress-ticks"></div>
          </div>
        </div>
        <div class="hud-right">
          <div class="hud-stat"><span class="stat-label">SCORE</span><span class="stat-value hud-score">0</span></div>
          <div class="hud-stat"><span class="stat-label">FRAGMENTS</span><span class="stat-value hud-frags">0</span></div>
        </div>
      </div>
      <div class="toasts" aria-live="polite"></div>`;
    root.appendChild(this.el);

    this.eraEl = this.el.querySelector('.hud-era')!;
    this.levelEl = this.el.querySelector('.hud-level')!;
    this.scoreEl = this.el.querySelector('.hud-score')!;
    this.fragEl = this.el.querySelector('.hud-frags')!;
    this.fillEl = this.el.querySelector('.progress-fill')!;
    this.ticksEl = this.el.querySelector('.progress-ticks')!;
    this.toastsEl = this.el.querySelector('.toasts')!;
  }

  show(): void {
    showElement(this.el);
  }

  hide(): void {
    this.clearToasts();
    hideElement(this.el);
  }

  setLevel(info: HudLevelInfo): void {
    this.eraEl.textContent = info.eraLabel;
    this.levelEl.textContent = `LEVEL ${info.levelNumber} / ${info.levelCount}`;
    this.ticksEl.innerHTML = info.milestoneFractions
      .map(
        (fraction) =>
          `<span class="progress-tick" style="left:${(Math.max(0, Math.min(1, fraction)) * 100).toFixed(2)}%"></span>`,
      )
      .join('');
    this.lastScore = -1;
    this.lastFragments = -1;
    this.lastProgress = -1;
    this.fillEl.style.width = '0%';
  }

  update(state: HudState): void {
    const score = Math.round(state.score);
    const fragments = Math.round(state.fragments);
    const progress = Math.max(0, Math.min(1, state.progress));

    if (score !== this.lastScore) {
      this.lastScore = score;
      this.scoreEl.textContent = formatScore(score);
    }
    if (fragments !== this.lastFragments) {
      this.lastFragments = fragments;
      this.fragEl.textContent = String(fragments);
    }
    if (Math.abs(progress - this.lastProgress) > 0.0005) {
      this.lastProgress = progress;
      this.fillEl.style.width = `${(progress * 100).toFixed(2)}%`;
    }
  }

  toast(t: ToastInput): void {
    const div = document.createElement('div');
    div.className = `toast toast-${t.kind}`;

    const head = document.createElement('div');
    head.className = 'toast-head';
    const title = document.createElement('span');
    title.className = 'toast-title';
    title.textContent = t.title;
    head.appendChild(title);
    if (t.points !== undefined) {
      const points = document.createElement('span');
      points.className = 'toast-points';
      points.textContent = `${t.points > 0 ? '+' : ''}${t.points}`;
      head.appendChild(points);
    }
    div.appendChild(head);

    if (t.text) {
      const body = document.createElement('div');
      body.className = 'toast-text';
      body.textContent = t.text;
      div.appendChild(body);
    }

    this.toastsEl.appendChild(div);
    while (this.toastsEl.children.length > MAX_TOASTS) {
      this.toastsEl.firstElementChild?.remove();
    }

    window.setTimeout(() => {
      div.classList.add('toast-out');
      window.setTimeout(() => div.remove(), 240);
    }, TOAST_DURATION_MS[t.kind]);
  }

  clearToasts(): void {
    this.toastsEl.innerHTML = '';
  }
}
