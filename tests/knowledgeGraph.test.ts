import { describe, expect, it } from 'vitest';
import { COLLECTIBLE_BY_ID } from '../src/content/collectibles';
import {
  buildKnowledgeGraph,
  FRAGMENT_RELATIONSHIPS,
  possibleCombinationBonus,
  SKILL_COMBINATIONS,
} from '../src/content/knowledgeGraph';
import { FRAGMENTS } from '../src/content/knowledge';
import { CombinationSystem } from '../src/systems/CombinationSystem';
import { ScoringSystem } from '../src/systems/ScoringSystem';

describe('knowledge graph', () => {
  it('links every fragment to a technology and keeps relationship references valid', () => {
    const graph = buildKnowledgeGraph();
    const parentFragments = new Set(
      graph.edges.filter((edge) => edge.kind === 'contains').map((edge) => edge.to),
    );
    expect(parentFragments).toEqual(new Set(Object.keys(FRAGMENTS)));

    for (const [fragmentId, related] of Object.entries(FRAGMENT_RELATIONSHIPS)) {
      expect(FRAGMENTS[fragmentId]).toBeDefined();
      for (const relatedId of related) expect(FRAGMENTS[relatedId]).toBeDefined();
    }

    for (const edge of graph.edges.filter((entry) => entry.kind === 'contains')) {
      expect(COLLECTIBLE_BY_ID[edge.from]?.fragments).toContain(edge.to);
    }
  });

  it('validates combination requirements and computes only achievable run bonuses', () => {
    for (const combo of SKILL_COMBINATIONS) {
      expect(combo.requiredFragments.length).toBeGreaterThan(1);
      for (const id of combo.requiredFragments) expect(FRAGMENTS[id]).toBeDefined();
    }
    const complete = new Set(SKILL_COMBINATIONS[0].requiredFragments);
    expect(possibleCombinationBonus(complete)).toBe(SKILL_COMBINATIONS[0].bonusPoints);
  });

  it('awards each combination once when its final fragment is collected', () => {
    const scoring = new ScoringSystem();
    const system = new CombinationSystem();
    const combination = SKILL_COMBINATIONS[0];
    for (const id of combination.requiredFragments.slice(0, -1)) {
      expect(system.addFragment(id, scoring)).toHaveLength(0);
    }

    const finalFragment = combination.requiredFragments[combination.requiredFragments.length - 1];
    expect(system.addFragment(finalFragment, scoring)).toHaveLength(1);
    expect(scoring.count('combinationBonus')).toBe(1);
    expect(system.addFragment(combination.requiredFragments[0], scoring)).toHaveLength(0);
    expect(scoring.count('combinationBonus')).toBe(1);
  });
});
