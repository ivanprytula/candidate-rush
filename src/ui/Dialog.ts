import { blurActive, hideElement, isShown, showElement } from './dom';
import { t } from '../i18n';

export interface DialogEvent {
  title: string;
  text: string;
  /** Points actually deducted (0 if none could be). */
  appliedPenalty: number;
}

/** Modal event card (layoffs, hiring freeze, ghosting). Pauses the world. */
export class Dialog {
  private readonly el: HTMLDivElement;
  private readonly titleEl: HTMLElement;
  private readonly textEl: HTMLElement;
  private readonly effectEl: HTMLElement;
  private readonly continueBtn: HTMLButtonElement;
  private onDismiss: (() => void) | null = null;

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'overlay dialog-overlay hidden';
    this.el.innerHTML = `
      <div class="dialog-card" role="dialog" aria-modal="true">
        <h2 class="dialog-title"></h2>
        <p class="dialog-text"></p>
        <div class="dialog-effect"></div>
        <div class="dialog-actions">
          <button type="button" class="btn btn-primary dialog-continue">${t('dialog.continue')} <span class="key">SPACE</span></button>
        </div>
      </div>`;
    root.appendChild(this.el);

    this.titleEl = this.el.querySelector('.dialog-title')!;
    this.textEl = this.el.querySelector('.dialog-text')!;
    this.effectEl = this.el.querySelector('.dialog-effect')!;
    this.continueBtn = this.el.querySelector('.dialog-continue')!;
    this.continueBtn.addEventListener('click', () => this.dismiss());
  }

  show(event: DialogEvent, onDismiss: () => void): void {
    this.onDismiss = onDismiss;
    this.titleEl.textContent = event.title;
    this.textEl.textContent = event.text;
    if (event.appliedPenalty > 0) {
      this.effectEl.textContent = t('dialog.penalty', { points: event.appliedPenalty });
      this.effectEl.classList.remove('no-loss');
    } else {
      this.effectEl.textContent = t('dialog.noLoss');
      this.effectEl.classList.add('no-loss');
    }
    showElement(this.el);
    this.continueBtn.focus({ preventScroll: true });
  }

  /** Hide the dialog and notify the game (button click or key press). */
  dismiss(): void {
    if (!isShown(this.el)) return;
    hideElement(this.el);
    blurActive(); // never leave focus on the hidden Continue button
    const cb = this.onDismiss;
    this.onDismiss = null;
    cb?.();
  }

  hide(): void {
    hideElement(this.el);
    blurActive();
    this.onDismiss = null;
  }

  get visible(): boolean {
    return isShown(this.el);
  }
}
