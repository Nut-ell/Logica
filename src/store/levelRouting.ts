/* ─── Level → slot configuration ───────────────────────────
 * Each array lists 6 slot indices to draw one question from.
 * Repeating a slot index means picking multiple variants
 * from that topic (handled in pickQuestionsForLevel).
 *
 * Design intent:
 * - Early levels stay cumulative so learners keep earlier skills warm.
 * - Late levels should clearly emphasize their named topic.
 * - Level 10 is a dedicated exam-prep stage, not a mixed review level.
 * ─────────────────────────────────────────────────────────── */
export const LEVEL_SLOT_CONFIG: readonly number[][] = [
  [],                           // 0: unused
  [0, 0, 0, 1, 2, 3],          // 1: truth values / proposition basics
  [0, 1, 1, 2, 2, 3],          // 2: connectives
  [0, 1, 2, 3, 4, 4],          // 3: conditionals
  [3, 4, 4, 6, 6, 6],          // 4: conditional forms
  [4, 5, 5, 5, 6, 6],          // 5: inference rules
  [4, 5, 5, 5, 6, 6],          // 6: fallacies via argument-form contrast
  [4, 5, 6, 7, 7, 7],          // 7: universal quantifier
  [5, 6, 7, 7, 8, 8],          // 8: existential quantifier as bridge stage
  [6, 7, 8, 9, 9, 9],          // 9: negating quantifiers
  [10, 10, 10, 10, 10, 10],    // 10: dedicated exam-ready truth-table proof drill
];
