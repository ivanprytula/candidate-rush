import { CAREER } from '../career/careerData';
import { LEVELS } from '../levels';
import { getPalette } from '../render/Palette';
import { COLLECTIBLE_BY_ID } from '../content/collectibles';
import { dossierRank } from '../content/ranks';
import { DIFFICULTIES, getDifficulty, type DifficultyId } from '../content/difficulties';
import { collectibleIconUrl } from '../render/logos';
import { blurActive, hideElement, isShown, showElement } from './dom';
import { getLocale, otherLocale, setLocale, t, writeLocale } from '../i18n';
import {
  attractAd,
  careerMarketRead,
  careerName,
  careerTagline,
  difficultyDescription,
  difficultyName,
  levelTitle,
  rankTitle,
} from '../i18n/content';
import './menu.css';

export interface MenuSaveView {
  lastDifficultyId: string;
  discoveredTechnologies: string[];
  discoveredFragments: string[];
  unlockedAchievements: string[];
}

export interface MainMenuCallbacks {
  onStart: (difficultyId: DifficultyId) => void;
  onProfile: () => void;
  /** Pin the attract-mode era from the marquee bulbs. */
  onSelectEra: (index: number) => void;
}

type MenuView = 'title' | 'apply';

/**
 * Arcade cabinet shell. One applicant, one file, one decision: the title
 * screen is attract mode and the application screen is a single dossier.
 */
export class MainMenu {
  private readonly el: HTMLDivElement;
  private view: MenuView = 'title';
  private selectedDifficultyId: DifficultyId = 'realistic';
  private save: MenuSaveView = {
    lastDifficultyId: 'realistic',
    discoveredTechnologies: [],
    discoveredFragments: [],
    unlockedAchievements: [],
  };
  private detailEl: HTMLElement | null = null;
  private helpOpen = false;
  private eraIndex = -1;

  constructor(
    root: HTMLElement,
    private readonly callbacks: MainMenuCallbacks,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'screen menu-screen hidden';
    root.appendChild(this.el);
    window.addEventListener('keydown', (event) => this.handleKey(event));
  }

  show(save: MenuSaveView): void {
    this.save = save;
    this.selectedDifficultyId = getDifficulty(save.lastDifficultyId).id;
    showElement(this.el);
    this.showTitle();
  }

  hide(): void {
    this.helpOpen = false;
    hideElement(this.el);
    blurActive();
  }

  get visible(): boolean {
    return isShown(this.el);
  }

  focusStart(): void {
    this.el
      .querySelector<HTMLButtonElement>('.title-start, .start-btn')
      ?.focus({ preventScroll: true });
  }

  /** Keeps the marquee bulbs and billboard in sync with the attract-mode era. */
  setEra(index: number): void {
    if (index === this.eraIndex) return;
    this.eraIndex = index;
    if (this.view !== 'title' || !this.visible) return;

    this.el.querySelectorAll('.era-bulb').forEach((bulb, i) => {
      bulb.classList.toggle('active', i === index);
      bulb.setAttribute('aria-pressed', String(i === index));
    });
    const ad = LEVELS[index] ? attractAd(LEVELS[index]) : undefined;
    if (!ad) return;
    const kicker = this.el.querySelector('.billboard-kicker');
    const line = this.el.querySelector('.billboard-line');
    const fine = this.el.querySelector('.billboard-fine');
    if (kicker) kicker.textContent = ad.kicker;
    if (line) line.textContent = ad.line;
    if (fine) fine.textContent = ad.fine;
  }

  // ── Views ────────────────────────────────────────────────────────────

  private showTitle(): void {
    this.view = 'title';
    this.helpOpen = false;
    this.eraIndex = -1;
    this.render();
    this.el.querySelector<HTMLButtonElement>('.title-start')?.focus({ preventScroll: true });
  }

  private showApply(): void {
    this.view = 'apply';
    this.helpOpen = false;
    this.render();
    this.el.querySelector<HTMLButtonElement>('.start-btn')?.focus({ preventScroll: true });
  }

  private render(): void {
    this.el.innerHTML = this.view === 'title' ? this.titleMarkup() : this.applyMarkup();
    if (this.view === 'title') this.bindTitle();
    else this.bindApply();
  }

  // ── Title screen ─────────────────────────────────────────────────────

  private titleMarkup(): string {
    const eraIndex = Math.max(0, this.eraIndex);
    const ad = attractAd(LEVELS[eraIndex] ?? LEVELS[0]);
    const bulbs = LEVELS.map(
      (level, index) => `
        ${index > 0 ? '<span class="bulb-rail" aria-hidden="true"></span>' : ''}
        <button type="button" class="era-bulb${index === eraIndex ? ' active' : ''}" data-era="${level.id}" data-era-index="${index}" aria-pressed="${index === eraIndex}" aria-label="${t('title.switchEra', { era: `${level.id} ${levelTitle(level)}` })}" style="--bulb:${getPalette(level.palette).accent}">
          <i aria-hidden="true"></i><b>${level.id}</b><small>${levelTitle(level).toUpperCase()}</small>
        </button>`,
    ).join('');
    const locale = getLocale();
    return `
      <div class="cabinet">
        <header class="cabinet-marquee">
          <div class="marquee-brand">
            <div class="marquee-logo"><span>CANDIDATE</span><strong>RUSH</strong></div>
            <span class="marquee-edition">${t('title.edition')}</span>
          </div>
          <div class="era-bulbs" role="group" aria-label="${t('title.erasLabel', { eras: LEVELS.map((level) => level.id).join(', ') })}">
            ${bulbs}
          </div>
        </header>
        <div class="cabinet-screen title-screen">
          <div class="screen-effects" aria-hidden="true"></div>
          <p class="attract-prompt" aria-hidden="true"><span>▶</span> ${t('title.insertCoin')}</p>
          <aside class="attract-billboard" aria-label="${t('title.billboardLabel')}">
            <span class="billboard-kicker">${ad.kicker}</span>
            <p class="billboard-line">${ad.line}</p>
            <p class="billboard-fine">${ad.fine}</p>
            <span class="billboard-phone">${t('title.billboardPhone')}</span>
          </aside>
          <section class="menu-help hidden" aria-label="${t('title.helpTitle')}">
            <header class="menu-help-head">
              <h2>${t('title.helpTitle')}</h2>
              <button type="button" class="btn menu-help-close">${t('title.helpClose')}</button>
            </header>
            <dl class="menu-help-list">
              <div><dt><kbd>SPACE</kbd> / <kbd>W</kbd></dt><dd>${t('title.helpJump')}</dd></div>
              <div><dt><kbd>A</kbd> <kbd>D</kbd></dt><dd>${t('title.helpSteer')}</dd></div>
              <div><dt><kbd>S</kbd></dt><dd>${t('title.helpSlide')}</dd></div>
              <div><dt><kbd>1</kbd>–<kbd>4</kbd></dt><dd>${t('title.helpAnswer')}</dd></div>
              <div><dt><kbd>ESC</kbd></dt><dd>${t('title.helpPause')}</dd></div>
            </dl>
            <p class="menu-help-note">${t('title.helpNote')}</p>
          </section>
        </div>
        <footer class="cabinet-deck title-deck">
          <div class="deck-actions">
            <button type="button" class="btn btn-primary title-start">${t('title.applyNow')} <span class="key">ENTER</span></button>
            <button type="button" class="btn title-secondary menu-profile-btn">${t('title.playerRecord')}</button>
            <button type="button" class="btn title-secondary menu-help-btn" aria-expanded="false">${t('title.howToPlay')}</button>
            <div class="locale-toggle" role="group" aria-label="${t('title.language')}">
              <button type="button" class="locale-btn" data-locale="en" aria-pressed="${locale === 'en'}">EN</button>
              <button type="button" class="locale-btn" data-locale="uk" aria-pressed="${locale === 'uk'}">UA</button>
            </div>
          </div>
          <span class="cabinet-credit">
            © 2026 Ivan Prytula
            <a href="https://github.com/ivanprytula/" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://www.linkedin.com/in/ivan-prytula/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </span>
        </footer>
      </div>`;
  }

  private bindTitle(): void {
    this.el.querySelector<HTMLButtonElement>('.title-start')?.addEventListener('click', () => {
      this.showApply();
    });
    this.el.querySelector<HTMLButtonElement>('.menu-profile-btn')?.addEventListener('click', () => {
      this.callbacks.onProfile();
    });
    this.el.querySelector<HTMLButtonElement>('.menu-help-btn')?.addEventListener('click', () => {
      this.toggleHelp(!this.helpOpen);
    });
    this.el.querySelector<HTMLButtonElement>('.menu-help-close')?.addEventListener('click', () => {
      this.toggleHelp(false);
    });
    this.el.querySelectorAll<HTMLButtonElement>('.era-bulb').forEach((button) => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.eraIndex);
        if (!Number.isInteger(index)) return;
        this.setEra(index);
        this.callbacks.onSelectEra(index);
      });
    });
    this.el.querySelectorAll<HTMLButtonElement>('.locale-btn').forEach((button) => {
      button.addEventListener('click', () => {
        const next = button.dataset.locale === 'uk' ? 'uk' : 'en';
        if (next === getLocale()) return;
        writeLocale(next);
        setLocale(next);
        // Every overlay was built in the previous locale; a reload is the
        // smallest reliable way to re-render the whole cabinet.
        window.location.reload();
      });
    });
  }

  private toggleHelp(open: boolean): void {
    this.helpOpen = open;
    this.el.querySelector('.menu-help')?.classList.toggle('hidden', !open);
    this.el.querySelector('.menu-help-btn')?.setAttribute('aria-expanded', String(open));
    if (open) {
      this.el.querySelector<HTMLButtonElement>('.menu-help-close')?.focus({ preventScroll: true });
    } else {
      this.el.querySelector<HTMLButtonElement>('.menu-help-btn')?.focus({ preventScroll: true });
    }
  }

  // ── Application screen ────────────────────────────────────────────────

  private applyMarkup(): string {
    const difficulty = getDifficulty(this.selectedDifficultyId);
    return `
      <div class="cabinet">
        <header class="cabinet-marquee apply-marquee">
          <button type="button" class="btn marquee-back">◀ ${t('apply.back')}</button>
          <div class="marquee-title">
            <span class="marquee-kicker">${t('apply.kicker')}</span>
            <h1>${t('apply.heading')}</h1>
          </div>
          <div class="marquee-meta"><span>${t('apply.market')}</span><b>${difficultyName(difficulty.id, difficulty.name).toUpperCase()}</b></div>
        </header>
        <div class="cabinet-screen apply-screen single-applicant">
          <section class="career-detail" id="career-detail" aria-label="${t('apply.file')}"></section>
        </div>
        <footer class="cabinet-deck apply-deck">
          <p class="deck-status">${t('apply.status')}</p>
          <button type="button" class="btn btn-primary start-btn">${t('apply.submit')}</button>
        </footer>
      </div>`;
  }

  private bindApply(): void {
    this.detailEl = this.el.querySelector<HTMLElement>('#career-detail');
    this.el.querySelector<HTMLButtonElement>('.marquee-back')?.addEventListener('click', () => {
      this.showTitle();
    });
    this.el.querySelector<HTMLButtonElement>('.start-btn')?.addEventListener('click', () => {
      this.start();
    });
    this.renderDetail();
  }

  private renderDetail(): void {
    if (!this.detailEl) return;
    const difficulty = getDifficulty(this.selectedDifficultyId);
    const rank = dossierRank(
      this.save.discoveredTechnologies.length,
      this.save.discoveredFragments.length,
      this.save.unlockedAchievements.length,
    );
    const rankName = rankTitle(rank.id, rank.title);
    const nextRankName = rank.nextId ? rankTitle(rank.nextId, rank.nextTitle ?? '') : null;
    const chips = CAREER.contextCollectibles
      .slice(0, 8)
      .map((id) => {
        const name = COLLECTIBLE_BY_ID[id]?.name ?? id;
        const logo = collectibleIconUrl(id);
        return `<li>${logo ? `<img src="${logo}" alt="" loading="lazy">` : '<i class="chip-dot" aria-hidden="true"></i>'}${name}</li>`;
      })
      .join('');
    const pct = Math.round(rank.progress * 100);

    this.detailEl.innerHTML = `
      <div class="detail-fileline">
        <span>${t('apply.file')} <b>CS-2026-01</b></span>
        <span class="detail-rank">${rankName}</span>
      </div>
      <div class="detail-identity">
        <div class="candidate-portrait" aria-hidden="true">
          <svg viewBox="0 0 160 170" role="presentation">
            <rect x="4" y="4" width="152" height="162" fill="#d3bd8c"/>
            <path d="M22 146h116" stroke="#6b5b3e" stroke-width="4"/>
            <path d="M46 145v-30c0-20 13-31 34-31s34 11 34 31v30" fill="#35525a" stroke="#182521" stroke-width="5"/>
            <path d="M65 91h30l-5 18-10 9-10-9z" fill="#f1dfb8" stroke="#182521" stroke-width="3"/>
            <path d="M77 106h7l5 31-9 10-9-10z" fill="#bd513f" stroke="#182521" stroke-width="3"/>
            <path d="M59 53c0-17 9-28 22-28s23 11 23 28v20c0 16-10 27-23 27S59 89 59 73z" fill="#e1ae78" stroke="#182521" stroke-width="5"/>
            <path d="M57 57c0-25 12-38 27-38 18 0 27 15 24 38l-8-10-12-10c-7 9-17 14-31 14z" fill="#49382a" stroke="#182521" stroke-width="5"/>
            <path d="M72 69h3m16 0h3" stroke="#182521" stroke-width="4" stroke-linecap="square"/>
            <path d="M76 83q7 5 14 0" fill="none" stroke="#8c493b" stroke-width="3"/>
            <path d="M38 131l-12 12 13 5 12-13m59-5 13 13-13 5-12-13" fill="#e8dfc7" stroke="#182521" stroke-width="4"/>
            <path d="M24 147h25m62 0h25" stroke="#bd513f" stroke-width="5"/>
          </svg>
          <span>${t('apply.runner')}</span>
        </div>
        <div class="detail-head">
          <h2>${careerName(CAREER.id, CAREER.name)}</h2>
          <p class="detail-tag">${careerTagline(CAREER.id, CAREER.tagline)}</p>
          <p class="detail-market">${careerMarketRead(CAREER.id, CAREER.marketRead)}</p>
          <div class="rank-track" role="img" aria-label="${nextRankName ? t('apply.nextRank', { rank: nextRankName, pct }) : t('apply.highestRank')}"><i style="width:${pct}%"></i></div>
          <p class="rank-note">${nextRankName ? t('apply.next', { rank: nextRankName, pct }) : t('apply.nothingLeft')}</p>
        </div>
      </div>
      <div class="detail-chips">
        <span class="detail-section-label">${t('apply.starterKit')}</span>
        <ul>${chips}</ul>
      </div>
      <fieldset class="detail-config">
        <legend class="detail-section-label">${t('apply.marketConditions')}</legend>
        <div class="difficulty-stamps">
          ${DIFFICULTIES.map(
            (d) => `
            <label class="difficulty-stamp">
              <input type="radio" name="difficulty" value="${d.id}" ${d.id === this.selectedDifficultyId ? 'checked' : ''}>
              <span>${difficultyName(d.id, d.name)}</span>
            </label>`,
          ).join('')}
        </div>
        <p class="difficulty-hint">${difficultyDescription(difficulty.id, difficulty.description)}</p>
      </fieldset>
      <div class="detail-foot">
        <span class="detail-barcode" aria-hidden="true"></span>
        <span class="detail-disclaimer">${t('apply.disclaimer')}</span>
      </div>`;

    this.detailEl.querySelectorAll<HTMLInputElement>('input[name="difficulty"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        this.selectedDifficultyId = getDifficulty(radio.value).id;
        const next = getDifficulty(this.selectedDifficultyId);
        const hint = this.detailEl?.querySelector<HTMLElement>('.difficulty-hint');
        if (hint) hint.textContent = difficultyDescription(next.id, next.description);
        const meta = this.el.querySelector<HTMLElement>('.marquee-meta b');
        if (meta) meta.textContent = difficultyName(next.id, next.name).toUpperCase();
      });
    });
  }

  private start(): void {
    this.callbacks.onStart(this.selectedDifficultyId);
  }

  // ── Keyboard ────────────────────────────────────────────────────────

  private handleKey(event: KeyboardEvent): void {
    if (!this.visible) return;

    if (event.key === 'Escape') {
      if (this.helpOpen) {
        this.toggleHelp(false);
        event.preventDefault();
        return;
      }
      if (this.view === 'apply') {
        this.showTitle();
        event.preventDefault();
      }
      return;
    }

    if (this.view !== 'apply' || event.key !== 'Enter') return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, input, label')) return;
    event.preventDefault();
    this.start();
  }
}
