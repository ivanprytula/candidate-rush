import { ACHIEVEMENTS } from '../content/achievements';
import { DIFFICULTY_BY_ID } from '../content/difficulties';
import { SKILL_COMBINATIONS } from '../content/knowledgeGraph';
import { dossierRank } from '../content/ranks';
import { RECRUITMENT_CHALLENGES } from '../content/challenges';
import { CAREERS } from '../career/careerData';
import { hideElement, isShown, showElement } from './dom';
import { renderKnowledgeGroups } from './KnowledgeJournal';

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
            <h2 id="profile-title">Player record</h2>
            <p class="profile-subtitle"></p>
          </div>
          <div class="profile-head-actions">
            <button type="button" class="btn profile-share">Share dossier</button>
            <button type="button" class="btn profile-close">Back</button>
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
    const difficulty = DIFFICULTY_BY_ID[data.lastDifficultyId as keyof typeof DIFFICULTY_BY_ID]?.name ?? 'Realistic';
    const subtitle = this.el.querySelector<HTMLElement>('.profile-subtitle');
    if (subtitle) {
      subtitle.textContent = `${rank.title} · ${difficulty} · ${data.consecutiveRejections} rejection${data.consecutiveRejections === 1 ? '' : 's'} in a row`;
    }

    this.contentEl.replaceChildren();
    const summary = document.createElement('div');
    summary.className = 'profile-summary';
    const unlockedCount = ACHIEVEMENTS.filter((achievement) =>
      data.unlockedAchievements.includes(achievement.id),
    ).length;
    const stats: [string, string][] = [
      ['Dossier rank', rank.title],
      ['Technologies', String(data.discoveredTechnologies.length)],
      ['Fragments', String(data.discoveredFragments.length)],
      ['Combinations', String(data.unlockedCombinations.length)],
      ['Challenges', String(data.completedChallenges.length)],
      ['Achievements', `${unlockedCount}/${ACHIEVEMENTS.length}`],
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
    lifetimeNotes.textContent = `The market never saved your score. It kept what you learned. Next title: ${rank.nextTitle ?? 'nothing left to prove'}.`;
    this.contentEl.appendChild(lifetimeNotes);

    const columns = document.createElement('div');
    columns.className = 'profile-columns';
    const achievements = this.section('Achievements', `${unlockedCount} unlocked`);
    const achievementList = document.createElement('div');
    achievementList.className = 'achievement-list';
    for (const achievement of ACHIEVEMENTS) {
      const unlocked = data.unlockedAchievements.includes(achievement.id);
      const card = document.createElement('article');
      card.className = `achievement-item ${unlocked ? 'is-unlocked' : 'is-locked'}`;
      card.append(
        node('b', 'achievement-name', achievement.name),
        node('span', 'achievement-description', achievement.description),
        node('small', 'achievement-state', unlocked ? 'UNLOCKED' : 'LOCKED'),
      );
      achievementList.appendChild(card);
    }
    achievements.appendChild(achievementList);
    columns.appendChild(achievements);

    const collection = this.section('Knowledge journal', 'Discovered across all runs');
    const comboNames = data.unlockedCombinations
      .map((id) => SKILL_COMBINATIONS.find((combo) => combo.id === id)?.name)
      .filter((name): name is string => Boolean(name));
    const challengeNames = data.completedChallenges
      .map((id) => RECRUITMENT_CHALLENGES.find((entry) => entry.id === id)?.prompt ?? null)
      .filter((name): name is string => Boolean(name));
    collection.append(
      node(
        'h4',
        'profile-list-heading',
        `Journal · ${data.discoveredTechnologies.length} technologies · ${data.discoveredFragments.length} fragments`,
      ),
    );
    const journal = document.createElement('div');
    journal.className = 'profile-knowledge-journal';
    journal.innerHTML = renderKnowledgeGroups({
      technologyIds: data.discoveredTechnologies,
      fragmentIds: data.discoveredFragments,
    });
    collection.appendChild(journal);
    collection.append(node('h4', 'profile-list-heading', `Combinations · ${comboNames.length}`));
    appendList(collection, comboNames, 'Collect related fragments to unlock combinations.');
    collection.append(node('h4', 'profile-list-heading', `Interviews · ${challengeNames.length}`));
    appendList(collection, challengeNames, 'Interview conversations will be recorded here.');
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
