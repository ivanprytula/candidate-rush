import { ACHIEVEMENTS } from '../content/achievements';
import { DIFFICULTY_BY_ID } from '../content/difficulties';
import { COLLECTIBLE_BY_ID } from '../content/collectibles';
import { SKILL_COMBINATIONS } from '../content/knowledgeGraph';
import { RECRUITMENT_CHALLENGES } from '../content/challenges';
import { FINAL_ENDINGS } from '../content/endings';
import { CAREERS } from '../career/careerData';
import type { RunRecord } from '../storage';
import { renderKnowledgeGroups } from './KnowledgeJournal';
import { hideElement, isShown, showElement } from './dom';

export interface ProfileViewData {
  lastCareerId: string | null;
  lastDifficultyId: string;
  highScores: Record<string, number>;
  discoveredTechnologies: string[];
  discoveredFragments: string[];
  unlockedCombinations: string[];
  completedChallenges: string[];
  unlockedAchievements: string[];
  rejectionCount: number;
  totalTechnologiesCollected: number;
  totalFragmentsCollected: number;
  totalInterviewsCompleted: number;
  totalJobOffers: number;
  mostFrequentlyCollectedTechnology: string | null;
  mostAbsurdRejectionReason: string | null;
  runHistory: RunRecord[];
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

/** Persistent player profile: discoveries, achievements, career bests and run history. */
export class ProfileScreen {
  private readonly el: HTMLDivElement;
  private readonly contentEl: HTMLElement;

  constructor(root: HTMLElement, onClose: () => void) {
    this.el = document.createElement('div');
    this.el.className = 'overlay profile-overlay hidden';
    this.el.innerHTML = `
      <section class="profile-card" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <header class="profile-head">
          <div>
            <h2 id="profile-title">Player profile</h2>
            <p class="profile-subtitle"></p>
          </div>
          <button type="button" class="btn profile-close">Back</button>
        </header>
        <div class="profile-content"></div>
      </section>`;
    root.appendChild(this.el);
    this.contentEl = this.el.querySelector('.profile-content')!;
    this.el.querySelector<HTMLButtonElement>('.profile-close')?.addEventListener('click', onClose);
  }

  show(data: ProfileViewData): void {
    const careerName = CAREERS.find((career) => career.id === data.lastCareerId)?.name ?? 'No role selected';
    const difficulty = DIFFICULTY_BY_ID[data.lastDifficultyId as keyof typeof DIFFICULTY_BY_ID]?.name ?? 'Realistic';
    const subtitle = this.el.querySelector<HTMLElement>('.profile-subtitle');
    if (subtitle) subtitle.textContent = `${careerName} · ${difficulty} · ${data.rejectionCount} rejection${data.rejectionCount === 1 ? '' : 's'}`;

    this.contentEl.replaceChildren();
    const summary = document.createElement('div');
    summary.className = 'profile-summary';
    const unlockedCount = ACHIEVEMENTS.filter((achievement) =>
      data.unlockedAchievements.includes(achievement.id),
    ).length;
    const stats: [string, string][] = [
      ['Runs', String(data.totalInterviewsCompleted)],
      ['Technologies collected', String(data.totalTechnologiesCollected)],
      ['Fragments collected', String(data.totalFragmentsCollected)],
      ['Job offers', String(data.totalJobOffers)],
      ['Highest score', Math.max(0, ...Object.values(data.highScores)).toLocaleString('en-US')],
      ['Unique technologies', String(data.discoveredTechnologies.length)],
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
    const frequentName = data.mostFrequentlyCollectedTechnology
      ? COLLECTIBLE_BY_ID[data.mostFrequentlyCollectedTechnology]?.name ?? data.mostFrequentlyCollectedTechnology
      : 'Nothing yet';
    lifetimeNotes.textContent =
      `Most collected: ${frequentName} · Most absurd rejection: ${data.mostAbsurdRejectionReason ?? 'Awaiting the recruiter.'}`;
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

    const collection = this.section('Collection', 'Discovered across all runs');
    const comboNames = data.unlockedCombinations
      .map((id) => SKILL_COMBINATIONS.find((combo) => combo.id === id)?.name)
      .filter((name): name is string => Boolean(name));
    const challengeNames = data.completedChallenges
      .map((id) => {
        const challenge = RECRUITMENT_CHALLENGES.find((entry) => entry.id === id);
        return challenge?.prompt ?? null;
      })
      .filter((name): name is string => Boolean(name));
    collection.append(
      node(
        'h4',
        'profile-list-heading',
        `Knowledge journal · ${data.discoveredTechnologies.length} technologies · ${data.discoveredFragments.length} fragments`,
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
    collection.append(node('h4', 'profile-list-heading', `Challenges · ${challengeNames.length}`));
    appendList(collection, challengeNames, 'Interview conversations will be recorded here.');
    columns.appendChild(collection);
    this.contentEl.appendChild(columns);

    const bests = this.section('Role bests', 'Highest score by role');
    const bestList = document.createElement('div');
    bestList.className = 'profile-best-list';
    for (const career of CAREERS) {
      const score = data.highScores[career.id] ?? 0;
      const row = document.createElement('div');
      row.className = 'profile-best-row';
      row.append(node('span', '', career.name), node('b', '', score.toLocaleString('en-US')));
      bestList.appendChild(row);
    }
    bests.appendChild(bestList);
    this.contentEl.appendChild(bests);

    const history = this.section('Recent runs', `Last ${data.runHistory.length} run${data.runHistory.length === 1 ? '' : 's'}`);
    if (data.runHistory.length === 0) {
      history.appendChild(node('p', 'profile-empty', 'Complete a run to start your history.'));
    } else {
      const list = document.createElement('div');
      list.className = 'run-history-list';
      for (const run of data.runHistory) {
        const row = document.createElement('article');
        row.className = 'run-history-row';
        const career = CAREERS.find((entry) => entry.id === run.careerId)?.name ?? run.careerName;
        const ending = FINAL_ENDINGS.find((entry) => entry.id === run.endingId);
        const decision = run.offered ? 'JOB OFFER' : ending?.label ?? 'REJECTION';
        const date = run.playedAt ? new Date(run.playedAt).toLocaleDateString() : 'Previous run';
        row.append(
          node('span', 'run-history-date', date),
          node('b', 'run-history-career', career),
          node('span', 'run-history-mode', DIFFICULTY_BY_ID[run.difficultyId as keyof typeof DIFFICULTY_BY_ID]?.name ?? run.difficultyId),
          node('span', `run-history-result ${run.offered ? 'offer' : 'reject'}`, `${decision} · ${run.score.toLocaleString('en-US')}`),
          node('span', 'run-history-match', `${run.technologyCount ?? 0} technologies · ${run.fragmentCount ?? 0} fragments · ${run.combinationCount ?? 0} combinations`),
        );
        if (run.rejectionReason) row.appendChild(node('span', 'run-history-reason', run.rejectionReason));
        list.appendChild(row);
      }
      history.appendChild(list);
    }
    this.contentEl.appendChild(history);

    showElement(this.el);
    this.el.querySelector<HTMLButtonElement>('.profile-close')?.focus({ preventScroll: true });
  }

  hide(): void {
    hideElement(this.el);
    (document.activeElement as HTMLElement | null)?.blur();
  }

  get visible(): boolean {
    return isShown(this.el);
  }

  private section(title: string, meta: string): HTMLElement {
    const section = document.createElement('section');
    section.className = 'profile-section';
    const header = document.createElement('header');
    header.className = 'profile-section-head';
    header.append(node('h3', '', title), node('span', '', meta));
    section.appendChild(header);
    return section;
  }
}
