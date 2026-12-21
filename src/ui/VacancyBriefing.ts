import type { Vacancy } from '../systems/VacancySystem';
import { blurActive, hideElement, isShown, showElement } from './dom';
import { t } from '../i18n';
import { vacancyRequirement, vacancySeniority, vacancyTitle } from '../i18n/content';

/** Brief satirical job-market context; it never tells the player what to collect. */
export class VacancyBriefing {
  private readonly el: HTMLDivElement;
  private readonly titleEl: HTMLElement;
  private readonly companyEl: HTMLElement;
  private readonly absurdEl: HTMLElement;
  private readonly continueBtn: HTMLButtonElement;

  constructor(root: HTMLElement, onContinue: () => void) {
    this.el = document.createElement('div');
    this.el.className = 'overlay vacancy-overlay hidden';
    this.el.innerHTML = `
      <section class="overlay-card vacancy-card" role="dialog" aria-modal="true" aria-labelledby="vacancy-title">
        <h2 class="vacancy-title" id="vacancy-title"></h2>
        <p class="vacancy-company"></p>
        <p class="vacancy-absurd"></p>
        <p class="vacancy-note">${t('vacancy.note')}</p>
        <div class="overlay-actions">
          <button type="button" class="btn btn-primary vacancy-continue">${t('vacancy.start')} <span class="key">ENTER</span></button>
        </div>
      </section>`;
    root.appendChild(this.el);

    this.titleEl = this.el.querySelector('.vacancy-title')!;
    this.companyEl = this.el.querySelector('.vacancy-company')!;
    this.absurdEl = this.el.querySelector('.vacancy-absurd')!;
    this.continueBtn = this.el.querySelector('.vacancy-continue')!;
    this.continueBtn.addEventListener('click', onContinue);
  }

  show(vacancy: Vacancy): void {
    this.titleEl.textContent = vacancyTitle(vacancy);
    this.companyEl.textContent = `${vacancy.company} · ${vacancySeniority(vacancy.seniority)}`;
    this.absurdEl.textContent = t('vacancy.oneRequirement', {
      requirement: vacancyRequirement(vacancy.templateId, vacancy.absurdRequirement),
    });
    showElement(this.el);
    this.continueBtn.focus({ preventScroll: true });
  }

  hide(): void {
    hideElement(this.el);
    blurActive();
  }

  get visible(): boolean {
    return isShown(this.el);
  }
}
