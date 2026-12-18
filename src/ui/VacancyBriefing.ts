import { COLLECTIBLE_BY_ID } from '../content/collectibles';
import type { Vacancy } from '../systems/VacancySystem';
import { blurActive, hideElement, isShown, showElement } from './dom';

/** Run briefing: the same vacancy requirements stay active across all eras. */
export class VacancyBriefing {
  private readonly el: HTMLDivElement;
  private readonly titleEl: HTMLElement;
  private readonly companyEl: HTMLElement;
  private readonly requiredEl: HTMLElement;
  private readonly niceEl: HTMLElement;
  private readonly absurdEl: HTMLElement;
  private readonly continueBtn: HTMLButtonElement;

  constructor(root: HTMLElement, onContinue: () => void) {
    this.el = document.createElement('div');
    this.el.className = 'overlay vacancy-overlay hidden';
    this.el.innerHTML = `
      <section class="overlay-card vacancy-card" role="dialog" aria-modal="true" aria-labelledby="vacancy-title">
        <div class="kicker">YOUR THREE-ERA JOB HUNT</div>
        <h2 class="vacancy-title" id="vacancy-title"></h2>
        <p class="vacancy-company"></p>
        <div class="vacancy-skills">
          <div>
            <h3>Required skills</h3>
            <div class="vacancy-tags vacancy-required"></div>
          </div>
          <div>
            <h3>Nice to have</h3>
            <div class="vacancy-tags vacancy-nice"></div>
          </div>
        </div>
        <p class="vacancy-absurd"></p>
        <div class="overlay-actions">
          <button type="button" class="btn btn-primary vacancy-continue">Start job hunt <span class="key">ENTER</span></button>
        </div>
      </section>`;
    root.appendChild(this.el);

    this.titleEl = this.el.querySelector('.vacancy-title')!;
    this.companyEl = this.el.querySelector('.vacancy-company')!;
    this.requiredEl = this.el.querySelector('.vacancy-required')!;
    this.niceEl = this.el.querySelector('.vacancy-nice')!;
    this.absurdEl = this.el.querySelector('.vacancy-absurd')!;
    this.continueBtn = this.el.querySelector('.vacancy-continue')!;
    this.continueBtn.addEventListener('click', onContinue);
  }

  show(vacancy: Vacancy): void {
    this.titleEl.textContent = vacancy.title;
    this.companyEl.textContent = `${vacancy.company} · ${vacancy.seniority}`;
    this.renderSkills(this.requiredEl, vacancy.requiredSkills);
    this.renderSkills(this.niceEl, vacancy.niceToHaveSkills);
    this.absurdEl.textContent = `One small extra requirement: “${vacancy.absurdRequirement}”`;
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

  private renderSkills(container: HTMLElement, ids: string[]): void {
    container.replaceChildren(
      ...ids.map((id) => {
        const tag = document.createElement('span');
        tag.className = 'vacancy-tag';
        tag.textContent = COLLECTIBLE_BY_ID[id]?.name ?? id;
        return tag;
      }),
    );
  }
}
