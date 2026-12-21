import { formatScore, hideElement, showElement } from './dom';
import { POWER_UPS } from '../content/powerUps';
import type { PowerUpStatus } from '../systems/PowerUpSystem';
import { t } from '../i18n';
import { powerUpName } from '../i18n/content';

export interface HudLevelInfo {
  eraId: string;
  eraLabel: string;
  accent: string;
  accentSecondary: string;
  levelNumber: number;
  levelCount: number;
  difficultyName?: string;
  /** Milestone x positions as fractions (0..1) of the level length. */
  milestoneFractions: number[];
}

export interface HudState {
  score: number;
  fragments: number;
  /** Progress through the current level, 0..1. */
  progress: number;
  powerUps: PowerUpStatus[];
  roleName: string;
}

export type ToastKind = 'milestone' | 'fragment' | 'bonus' | 'penalty' | 'tech';

export interface ToastInput {
  kind: ToastKind;
  title: string;
  text?: string;
  points?: number;
  link?: { label: string; url: string };
}

const TOAST_DURATION_MS: Record<ToastKind, number> = {
  milestone: 2200,
  fragment: 1800,
  bonus: 3000,
  penalty: 1500,
  tech: 1800,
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
  private readonly progressTrackEl: HTMLElement;
  private readonly ticksEl: HTMLElement;
  private readonly journeyStepsEl: HTMLElement;
  private readonly toastsEl: HTMLElement;
  private readonly powerUpsEl: HTMLElement;
  private readonly vacancyEl: HTMLElement;

  private lastScore = -1;
  private lastFragments = -1;
  private lastProgress = -1;
  private lastPowerUps = '';
  private lastRoleName = '';
  private levelNumber = 1;
  private levelCount = 3;

  constructor(
    root: HTMLElement,
    onPause?: () => void,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'hud hidden';
    this.el.innerHTML = `
      <div class="hud-top">
        <div class="hud-left">
          <div class="hud-era"></div>
          <div class="hud-level"></div>
          <div class="hud-vacancy" aria-live="polite"></div>
        </div>
        <div class="hud-progress" role="group" aria-label="${t('hud.journey')}">
          <div class="journey-steps">
            <span class="journey-step" data-step="0"><i>1</i><b>${t('hud.stepFiled')}</b></span>
            <span class="journey-step" data-step="1"><i>2</i><b>${t('hud.stepScreening')}</b></span>
            <span class="journey-step" data-step="2"><i>3</i><b>${t('hud.stepInterviews')}</b></span>
            <span class="journey-step" data-step="3"><i>4</i><b>${t('hud.stepVerdict')}</b></span>
          </div>
          <div class="progress-track" role="progressbar" aria-label="${t('hud.progressLabel')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
            <div class="progress-fill"></div>
            <div class="progress-ticks"></div>
          </div>
        </div>
        <div class="hud-right">
          <div class="hud-stat score-stat"><span class="stat-label">${t('hud.score')}</span><span class="stat-value hud-score">0</span></div>
          <div class="hud-stat fragment-stat"><span class="stat-label">${t('hud.fragments')}</span><span class="fragment-count"><i aria-hidden="true"></i><span class="stat-value hud-frags">0</span></span></div>
          <button type="button" class="hud-pause" aria-label="${t('hud.pause')}">II</button>
        </div>
      </div>
      <div class="hud-powerups" aria-live="polite"></div>
      <div class="toasts" aria-live="polite"></div>`;
    root.appendChild(this.el);

    this.eraEl = this.el.querySelector('.hud-era')!;
    this.levelEl = this.el.querySelector('.hud-level')!;
    this.scoreEl = this.el.querySelector('.hud-score')!;
    this.fragEl = this.el.querySelector('.hud-frags')!;
    this.fillEl = this.el.querySelector('.progress-fill')!;
    this.progressTrackEl = this.el.querySelector('.progress-track')!;
    this.ticksEl = this.el.querySelector('.progress-ticks')!;
    this.journeyStepsEl = this.el.querySelector('.journey-steps')!;
    this.toastsEl = this.el.querySelector('.toasts')!;
    this.powerUpsEl = this.el.querySelector('.hud-powerups')!;
    this.vacancyEl = this.el.querySelector('.hud-vacancy')!;
    this.el.querySelector<HTMLButtonElement>('.hud-pause')?.addEventListener('click', () => onPause?.());
  }

  show(): void {
    showElement(this.el);
  }

  hide(): void {
    this.clearToasts();
    hideElement(this.el);
  }

  setLevel(info: HudLevelInfo): void {
    this.levelNumber = info.levelNumber;
    this.levelCount = info.levelCount;
    this.el.dataset.era = info.eraId;
    this.el.style.setProperty('--era-accent', info.accent);
    this.el.style.setProperty('--era-secondary', info.accentSecondary);
    this.eraEl.textContent = info.eraLabel;
    this.levelEl.textContent =
      t('hud.level', { current: info.levelNumber, total: info.levelCount }) +
      (info.difficultyName ? ` · ${info.difficultyName.toUpperCase()}` : '');
    this.ticksEl.innerHTML = info.milestoneFractions
      .map((fraction) => {
        const levelPosition =
          (this.levelNumber - 1 + Math.max(0, Math.min(1, fraction))) / this.levelCount;
        return `<span class="progress-tick" style="left:${(levelPosition * 100).toFixed(2)}%"></span>`;
      })
      .join('');
    this.lastScore = -1;
    this.lastFragments = -1;
    this.lastProgress = -1;
    this.lastPowerUps = '';
    this.lastRoleName = '';
    this.renderPowerUps([]);
    this.fillEl.style.width = '0%';
    this.progressTrackEl.setAttribute('aria-valuenow', '0');
    this.updateJourney(0);
  }

  update(state: HudState): void {
    const score = Math.round(state.score);
    const fragments = Math.round(state.fragments);
    const progress = Math.max(0, Math.min(1, state.progress));
    const journeyProgress = Math.max(
      0,
      Math.min(1, (this.levelNumber - 1 + progress) / Math.max(1, this.levelCount)),
    );

    if (score !== this.lastScore) {
      const changed = this.lastScore >= 0;
      this.lastScore = score;
      this.scoreEl.textContent = formatScore(score);
      if (changed) this.pulse(this.scoreEl);
    }
    if (fragments !== this.lastFragments) {
      const changed = this.lastFragments >= 0;
      this.lastFragments = fragments;
      this.fragEl.textContent = String(fragments);
      if (changed) this.pulse(this.fragEl);
    }
    if (Math.abs(journeyProgress - this.lastProgress) > 0.0005) {
      this.lastProgress = journeyProgress;
      this.fillEl.style.width = `${(journeyProgress * 100).toFixed(2)}%`;
      this.progressTrackEl.setAttribute(
        'aria-valuenow',
        String(Math.round(journeyProgress * 100)),
      );
      this.updateJourney(journeyProgress);
    }
    const powerUpKey = state.powerUps
      .map((powerUp) => `${powerUp.type}:${Math.ceil(powerUp.remainingSeconds ?? 0)}:${powerUp.charges ?? 0}`)
      .join('|');
    if (powerUpKey !== this.lastPowerUps) {
      this.lastPowerUps = powerUpKey;
      this.renderPowerUps(state.powerUps);
    }
    if (state.roleName !== this.lastRoleName) {
      this.lastRoleName = state.roleName;
      this.vacancyEl.textContent = t('hud.roleContext', { role: state.roleName.toUpperCase() });
    }
  }

  toast(input: ToastInput): void {
    const div = document.createElement('div');
    div.className = `toast toast-${input.kind}`;

    if (input.kind === 'milestone') {
      const badge = document.createElement('span');
      badge.className = 'toast-badge';
      badge.textContent = t('hud.milestone');
      div.appendChild(badge);
    }

    const head = document.createElement('div');
    head.className = 'toast-head';
    const title = document.createElement('span');
    title.className = 'toast-title';
    title.textContent = input.title;
    head.appendChild(title);
    if (input.points !== undefined) {
      const points = document.createElement('span');
      points.className = 'toast-points';
      points.textContent = `${input.points > 0 ? '+' : ''}${input.points}`;
      head.appendChild(points);
    }
    div.appendChild(head);

    if (input.text) {
      const body = document.createElement('div');
      body.className = 'toast-text';
      body.textContent = input.text;
      div.appendChild(body);
    }
    if (input.link) {
      try {
        const url = new URL(input.link.url);
        if (url.protocol === 'https:') {
          const link = document.createElement('a');
          link.className = 'toast-link';
          link.href = url.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = input.link.label;
          div.appendChild(link);
        }
      } catch {
        // Ignore invalid content URLs; the pickup toast remains useful.
      }
    }

    this.toastsEl.appendChild(div);
    while (this.toastsEl.children.length > MAX_TOASTS) {
      this.toastsEl.firstElementChild?.remove();
    }

    window.setTimeout(() => {
      div.classList.add('toast-out');
      window.setTimeout(() => div.remove(), 240);
    }, TOAST_DURATION_MS[input.kind]);
  }

  clearToasts(): void {
    this.toastsEl.innerHTML = '';
  }

  private pulse(element: HTMLElement): void {
    element.classList.remove('stat-pop');
    // Restart the short acknowledgement animation when a value changes again.
    void element.offsetWidth;
    element.classList.add('stat-pop');
  }

  private renderPowerUps(status: PowerUpStatus[]): void {
    this.powerUpsEl.replaceChildren(
      ...status.map((powerUp) => {
        const badge = document.createElement('span');
        badge.className = `powerup-badge powerup-${powerUp.type}`;
        const mark = document.createElement('i');
        mark.className = 'powerup-mark';
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = powerUp.type === 'coffee' ? 'CF' : powerUp.type === 'seniority' ? 'SR' : 'RF';
        const amount =
          powerUp.remainingSeconds !== undefined
            ? `${Math.ceil(powerUp.remainingSeconds)}s`
            : `×${powerUp.charges ?? 0}`;
        const label = document.createElement('span');
        label.textContent = `${powerUpName(powerUp.type, POWER_UPS[powerUp.type].name)} ${amount}`;
        badge.append(mark, label);
        return badge;
      }),
    );
  }

  private updateJourney(progress: number): void {
    const activeStep = Math.min(3, Math.floor(progress * 4));
    this.journeyStepsEl.querySelectorAll<HTMLElement>('.journey-step').forEach((step, index) => {
      step.classList.toggle('is-complete', progress >= (index + 1) / 4);
      step.classList.toggle('is-current', index === activeStep && progress < 1);
    });
  }
}
