import { ACHIEVEMENTS } from '../content/achievements';
import { DIFFICULTY_BY_ID } from '../content/difficulties';
import { SKILL_COMBINATIONS } from '../content/knowledgeGraph';
import { dossierRank } from '../content/ranks';
import { RECRUITMENT_CHALLENGES } from '../content/challenges';
import { CAREERS } from '../career/careerData';
import { hideElement, isShown, showElement } from './dom';
import { renderKnowledgeGroups } from './KnowledgeJournal';
import { t, tp } from '../i18n';
import {
  achievementDescription,
  achievementName,
  challengePrompt,
  difficultyName,
  rankTitle,
} from '../i18n/content';

export interface ProfileViewData {
  lastDifficultyId: string;
  discoveredTechnologies: string[];
  discoveredFragments: string[];
  unlockedCombinations: string[];
  completedChallenges: string[];
  unlockedAchievements: string[];
  consecutiveRejections: number;
}

function node<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function appendList(container: HTMLElement, values: string[], emptyText: string): void {
  if (values.length === 0) {
    container.appendChild(node('p', 'profile-empty', emptyText));
    return;
  }
  const list = document.createElement('ul');
  list.className = 'profile-tag-list';
  for (const value of values) list.appendChild(node('li', '', value));
  container.appendChild(list);
}

/** Persistent player record: achievements and the knowledge journal. */
export class ProfileScreen {
  private readonly el: HTMLDivElement;
  private readonly contentEl: HTMLElement;

  constructor(root: HTMLElement, onClose: () => void, onShare: () => void) {
    this.el = document.createElement('div');
    this.el.className = 'overlay profile-overlay hidden';
    this.el.innerHTML = `
      <section class="profile-card" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <header class="profile-head">
          <div>
            <h2 id="profile-title">${t('profile.title')}</h2>
            <p class="profile-subtitle"></p>
          </div>
          <div class="profile-head-actions">
            <button type="button" class="btn profile-share">${t('profile.share')}</button>
            <button type="button" class="btn profile-close">${t('profile.back')}</button>
          </div>
        </header>
        <div class="profile-content"></div>
      </section>`;
    root.appendChild(this.el);
    this.contentEl = this.el.querySelector('.profile-content')!;
    this.el.querySelector<HTMLButtonElement>('.profile-close')?.addEventListener('click', onClose);
    this.el.querySelector<HTMLButtonElement>('.profile-share')?.addEventListener('click', onShare);
  }

  show(data: ProfileViewData): void {
    const rank = dossierRank(
      data.discoveredTechnologies.length,
      data.discoveredFragments.length,
      data.unlockedAchievements.length,
    );
    const difficulty = DIFFICULTY_BY_ID[data.lastDifficultyId as keyof typeof DIFFICULTY_BY_ID] ?? DIFFICULTY_BY_ID.realistic;
    const subtitle = this.el.querySelector<HTMLElement>('.profile-subtitle');
    if (subtitle) {
      subtitle.textContent = t('profile.subtitle', {
        rank: rankTitle(rank.id, rank.title),
        difficulty: difficultyName(difficulty.id, difficulty.name),
        rejections: tp('plural.rejections', data.consecutiveRejections),
      });
    }

    this.contentEl.replaceChildren();
    const summary = document.createElement('div');
    summary.className = 'profile-summary';
    const unlockedCount = ACHIEVEMENTS.filter((achievement) =>
      data.unlockedAchievements.includes(achievement.id),
    ).length;
    const stats: [string, string][] = [
      [t('profile.statRank'), rankTitle(rank.id, rank.title)],
      [t('profile.statTechnologies'), String(data.discoveredTechnologies.length)],
      [t('profile.statFragments'), String(data.discoveredFragments.length)],
      [t('profile.statCombinations'), String(data.unlockedCombinations.length)],
      [t('profile.statChallenges'), String(data.completedChallenges.length)],
      [t('profile.statAchievements'), `${unlockedCount}/${ACHIEVEMENTS.length}`],
    ];
    for (const [label, value] of stats) {
      const stat = document.createElement('div');
      stat.className = 'profile-stat';
      stat.append(node('b', '', value), node('span', '', label));
      summary.appendChild(stat);
    }
    this.contentEl.appendChild(summary);
    const lifetimeNotes = document.createElement('p');
    lifetimeNotes.className = 'profile-lifetime-notes';
    lifetimeNotes.textContent = t('profile.lifetime', {
      next: rank.nextId ? rankTitle(rank.nextId, rank.nextTitle ?? '') : t('profile.nothingLeft'),
    });
    this.contentEl.appendChild(lifetimeNotes);

    const columns = document.createElement('div');
    columns.className = 'profile-columns';
    const achievements = this.section(t('profile.achievements'), t('profile.unlockedCount', { count: unlockedCount }));
    const achievementList = document.createElement('div');
    achievementList.className = 'achievement-list';
    for (const achievement of ACHIEVEMENTS) {
      const unlocked = data.unlockedAchievements.includes(achievement.id);
      const card = document.createElement('article');
      card.className = `achievement-item ${unlocked ? 'is-unlocked' : 'is-locked'}`;
      card.append(
        node('b', 'achievement-name', achievementName(achievement.id, achievement.name)),
        node('span', 'achievement-description', achievementDescription(achievement.id, achievement.description)),
        node('small', 'achievement-state', unlocked ? t('profile.unlocked') : t('profile.locked')),
      );
      achievementList.appendChild(card);
    }
    achievements.appendChild(achievementList);
    columns.appendChild(achievements);

    const collection = this.section(t('profile.knowledgeJournal'), t('profile.discovered'));
    const comboNames = data.unlockedCombinations
      .map((id) => SKILL_COMBINATIONS.find((combo) => combo.id === id)?.name)
      .filter((name): name is string => Boolean(name));
    const challengeNames = data.completedChallenges
      .map((id) => {
        const prompt = RECRUITMENT_CHALLENGES.find((entry) => entry.id === id)?.prompt ?? null;
        return prompt ? challengePrompt(id, prompt) : null;
      })
      .filter((name): name is string => Boolean(name));
    collection.append(
      node(
        'h4',
        'profile-list-heading',
        t('profile.journalHeading', {
          technologies: tp('plural.technologies', data.discoveredTechnologies.length),
          fragments: tp('plural.fragments', data.discoveredFragments.length),
        }),
      ),
    );
    const journal = document.createElement('div');
    journal.className = 'profile-knowledge-journal';
    journal.innerHTML = renderKnowledgeGroups({
      technologyIds: data.discoveredTechnologies,
      fragmentIds: data.discoveredFragments,
    });
    collection.appendChild(journal);
    collection.append(node('h4', 'profile-list-heading', t('profile.combinations', { count: comboNames.length })));
    appendList(collection, comboNames, t('profile.emptyCombinations'));
    collection.append(node('h4', 'profile-list-heading', t('profile.interviews', { count: challengeNames.length })));
    appendList(collection, challengeNames, t('profile.emptyInterviews'));
    columns.appendChild(collection);
    this.contentEl.appendChild(columns);

    showElement(this.el);
    this.el.querySelector<HTMLButtonElement>('.profile-close')?.focus({ preventScroll: true });
  }

  private section(title: string, note: string): HTMLElement {
    const wrapper = document.createElement('section');
    wrapper.className = 'profile-section';
    const header = document.createElement('header');
    header.className = 'profile-section-head';
    header.append(node('h3', '', title), node('small', '', note));
    wrapper.appendChild(header);
    return wrapper;
  }

  hide(): void {
    hideElement(this.el);
  }

  get visible(): boolean {
    return isShown(this.el);
  }
}
