import type { RecruitmentChallengeDef } from '../content/challenges';
import { hideElement, isShown, showElement } from './dom';
import { t } from '../i18n';

export interface ChallengeOutcome {
  points: number;
  response: string;
}

/** Pauses the runner for an absurd recruitment decision. */
export class ChallengeOverlay {
  private readonly el: HTMLDivElement;
  private readonly promptEl: HTMLElement;
  private readonly optionsEl: HTMLElement;
  private readonly feedbackEl: HTMLElement;
  private readonly skipBtn: HTMLButtonElement;
  private readonly continueBtn: HTMLButtonElement;
  private active = false;
  private answered = false;
  private onAnswer: ((index: number) => ChallengeOutcome) | null = null;
  private onSkip: (() => void) | null = null;
  private onContinue: (() => void) | null = null;

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'overlay challenge-overlay hidden';
    this.el.innerHTML = `
      <section class="overlay-card challenge-card" role="dialog" aria-modal="true" aria-labelledby="challenge-title">
        <h2 id="challenge-title">${t('challenge.heading')}</h2>
        <p class="challenge-prompt"></p>
        <p class="challenge-note">${t('challenge.note')}</p>
        <div class="challenge-options"></div>
        <div class="challenge-feedback" aria-live="polite"></div>
        <div class="overlay-actions challenge-actions">
          <button type="button" class="btn challenge-skip">${t('challenge.decline')}</button>
          <button type="button" class="btn btn-primary challenge-continue hidden">${t('challenge.continue')}</button>
        </div>
      </section>`;
    root.appendChild(this.el);

    this.promptEl = this.el.querySelector('.challenge-prompt')!;
    this.optionsEl = this.el.querySelector('.challenge-options')!;
    this.feedbackEl = this.el.querySelector('.challenge-feedback')!;
    this.skipBtn = this.el.querySelector('.challenge-skip')!;
    this.continueBtn = this.el.querySelector('.challenge-continue')!;
    this.skipBtn.addEventListener('click', () => this.skip());
    this.continueBtn.addEventListener('click', () => this.continue());
  }

  show(
    challenge: RecruitmentChallengeDef,
    onAnswer: (index: number) => ChallengeOutcome,
    onSkip: () => void,
    onContinue: () => void,
  ): void {
    this.active = true;
    this.answered = false;
    this.onAnswer = onAnswer;
    this.onSkip = onSkip;
    this.onContinue = onContinue;
    this.promptEl.textContent = challenge.prompt;
    this.feedbackEl.textContent = '';
    this.feedbackEl.className = 'challenge-feedback';
    this.optionsEl.replaceChildren(
      ...challenge.options.map((option, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn challenge-option';
        button.dataset.answer = String(index);
        button.append(
          Object.assign(document.createElement('span'), {
            className: 'challenge-key',
            textContent: `${index + 1}`,
          }),
          document.createTextNode(option.label),
        );
        button.addEventListener('click', () => this.choose(index));
        return button;
      }),
    );
    this.skipBtn.classList.remove('hidden');
    this.continueBtn.classList.add('hidden');
    showElement(this.el);
    this.optionsEl.querySelector<HTMLButtonElement>('.challenge-option')?.focus({ preventScroll: true });
  }

  choose(index: number): void {
    if (!this.active || this.answered || index < 0 || index > 3) return;
    const outcome = this.onAnswer?.(index);
    if (!outcome) return;
    this.answered = true;
    this.optionsEl.replaceChildren();
    this.skipBtn.classList.add('hidden');
    this.feedbackEl.classList.add('is-outcome');
    const points =
      outcome.points > 0
        ? t('challenge.pointsPositive', { points: outcome.points })
        : outcome.points < 0
          ? t('challenge.pointsNegative', { points: outcome.points })
          : t('challenge.pointsNone');
    this.feedbackEl.textContent = `${points}. ${outcome.response}`;
    this.continueBtn.classList.remove('hidden');
    this.continueBtn.focus({ preventScroll: true });
  }

  skip(): void {
    if (!this.active || this.answered) return;
    const callback = this.onSkip;
    this.finish();
    callback?.();
  }

  continue(): void {
    if (!this.active || !this.answered) return;
    const callback = this.onContinue;
    this.finish();
    callback?.();
  }

  hide(): void {
    this.finish();
  }

  get visible(): boolean {
    return isShown(this.el);
  }

  get hasAnswered(): boolean {
    return this.answered;
  }

  private finish(): void {
    hideElement(this.el);
    (document.activeElement as HTMLElement | null)?.blur();
    this.active = false;
    this.answered = false;
    this.onAnswer = null;
    this.onSkip = null;
    this.onContinue = null;
  }
}
