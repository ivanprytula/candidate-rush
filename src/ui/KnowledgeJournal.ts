import {
  COLLECTIBLES,
  COLLECTIBLE_BY_ID,
  type Category,
  type CollectibleDef,
} from '../content/collectibles';
import { FRAGMENTS, type FragmentDef } from '../content/knowledge';
import { FRAGMENT_RELATIONSHIPS } from '../content/knowledgeGraph';
import { collectibleIconUrl } from '../render/logos';
import { hideElement, isShown, showElement } from './dom';

export interface KnowledgeCollection {
  technologyIds: readonly string[];
  fragmentIds: readonly string[];
}

interface KnowledgeGroup {
  collectible: CollectibleDef;
  technologyCollected: boolean;
  fragments: FragmentDef[];
}

const CATEGORY_LABELS: Record<Category, string> = {
  language: 'Language',
  framework: 'Framework',
  database: 'Database',
  cloud: 'Cloud',
  tool: 'Tool',
  concept: 'Concept',
  skill: 'Soft skill',
  architecture: 'Architecture',
  infrastructure: 'Infrastructure',
  ai: 'AI',
  buzzword: 'Buzzword',
};

function esc(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

export function buildKnowledgeGroups(collection: KnowledgeCollection): KnowledgeGroup[] {
  const technologyIds = new Set(collection.technologyIds);
  const fragmentIds = new Set(collection.fragmentIds);

  return COLLECTIBLES.filter(
    (collectible) =>
      technologyIds.has(collectible.id) ||
      collectible.fragments.some((fragmentId) => fragmentIds.has(fragmentId)),
  ).map((collectible) => ({
    collectible,
    technologyCollected: technologyIds.has(collectible.id),
    fragments: collectible.fragments
      .filter((fragmentId) => fragmentIds.has(fragmentId))
      .map((fragmentId) => FRAGMENTS[fragmentId])
      .filter((fragment): fragment is FragmentDef => Boolean(fragment)),
  }));
}

function relatedNames(ids: readonly string[]): string[] {
  return ids
    .map((id) => COLLECTIBLE_BY_ID[id]?.name ?? FRAGMENTS[id]?.name)
    .filter((name): name is string => Boolean(name));
}

function renderRelated(names: string[]): string {
  if (names.length === 0) return '';
  return `<p class="knowledge-related"><span>Related</span> ${names.map(esc).join(' · ')}</p>`;
}

function renderReference(fragment: FragmentDef): string {
  if (!fragment.readingUrl) return '';
  try {
    const url = new URL(fragment.readingUrl);
    if (url.protocol !== 'https:') return '';
    return `<a class="knowledge-reference" href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">Read more ↗</a>`;
  } catch {
    return '';
  }
}

export function renderKnowledgeGroups(collection: KnowledgeCollection): string {
  const groups = buildKnowledgeGroups(collection);
  if (groups.length === 0) {
    return `<p class="knowledge-empty">No knowledge collected this run. The job market learned nothing, either.</p>`;
  }

  return `<div class="knowledge-groups">${groups
    .map(({ collectible, technologyCollected, fragments }) => {
      const fragmentRows = fragments
        .map((fragment) => {
          const related = (FRAGMENT_RELATIONSHIPS[fragment.id] ?? [])
            .map((id) => FRAGMENTS[id]?.name)
            .filter((name): name is string => Boolean(name));
          return `
            <details class="knowledge-fragment">
              <summary>
                <span class="knowledge-item-name">${esc(fragment.name)}</span>
                <span class="knowledge-mnemonic">${esc(fragment.mnemonic ?? fragment.name)}</span>
              </summary>
              <div class="knowledge-entry-body">
                <p>${esc(fragment.explanation)}</p>
                ${renderRelated(related)}
                ${renderReference(fragment)}
              </div>
            </details>`;
        })
        .join('');
      const relatedTech = relatedNames(collectible.relatedIds);
      const logo = collectibleIconUrl(collectible.id);

      return `
        <details class="knowledge-group">
          <summary class="knowledge-group-summary">
            <span class="knowledge-item-name">${logo ? `<img class="tech-logo" src="${logo}" alt="" loading="lazy">` : ''}${esc(collectible.name)}</span>
            <span class="knowledge-mnemonic">${esc(collectible.mnemonic)}</span>
            <span class="knowledge-group-count">${CATEGORY_LABELS[collectible.category]} · ${technologyCollected ? 'Collected' : 'Fragment only'} · ${fragments.length} fragment${fragments.length === 1 ? '' : 's'}</span>
          </summary>
          <div class="knowledge-group-body">
            ${technologyCollected ? `<p class="knowledge-definition">${esc(collectible.description)}</p>` : ''}
            ${technologyCollected ? renderRelated(relatedTech) : ''}
            ${fragmentRows || `<p class="knowledge-empty">No fragments collected from this one. Yet.</p>`}
          </div>
        </details>`;
    })
    .join('')}</div>`;
}

/** Run-scoped reference library, opened from pause or the final results screen. */
export class KnowledgeJournal {
  private readonly el: HTMLDivElement;
  private readonly contentEl: HTMLElement;
  private readonly countEl: HTMLElement;

  constructor(root: HTMLElement, onClose: () => void) {
    this.el = document.createElement('div');
    this.el.className = 'overlay knowledge-journal-overlay hidden';
    this.el.innerHTML = `
      <section class="knowledge-journal-card" role="dialog" aria-modal="true" aria-labelledby="knowledge-journal-title">
        <header class="knowledge-journal-head">
          <div>
            <h2 id="knowledge-journal-title">Knowledge journal</h2>
            <p class="knowledge-journal-subtitle">A slower look at what you picked up.</p>
          </div>
          <button type="button" class="btn knowledge-journal-close">Back</button>
        </header>
        <div class="knowledge-journal-content"></div>
      </section>`;
    root.appendChild(this.el);

    this.contentEl = this.el.querySelector('.knowledge-journal-content')!;
    this.countEl = this.el.querySelector('.knowledge-journal-subtitle')!;
    this.el
      .querySelector<HTMLButtonElement>('.knowledge-journal-close')
      ?.addEventListener('click', onClose);
  }

  show(collection: KnowledgeCollection): void {
    const groups = buildKnowledgeGroups(collection);
    const itemCount =
      new Set(collection.technologyIds).size + new Set(collection.fragmentIds).size;
    this.countEl.textContent = `${itemCount} item${itemCount === 1 ? '' : 's'} collected · definitions can wait until you do.`;
    this.contentEl.innerHTML = renderKnowledgeGroups(collection);
    showElement(this.el);
    this.el
      .querySelector<HTMLButtonElement>('.knowledge-journal-close')
      ?.focus({ preventScroll: true });
    if (groups.length === 0) this.contentEl.setAttribute('aria-live', 'polite');
    else this.contentEl.removeAttribute('aria-live');
  }

  hide(): void {
    hideElement(this.el);
    (document.activeElement as HTMLElement | null)?.blur();
  }

  get visible(): boolean {
    return isShown(this.el);
  }
}
