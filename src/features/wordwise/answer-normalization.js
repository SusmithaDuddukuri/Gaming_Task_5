/**
 * Answer Normalization
 *
 * Normalize user answers consistently while preserving meaningful characters.
 *
 * WordWise feature utility.
 * Pure local helpers; no external services or account requirements.
 */

export const FEATURE = Object.freeze({"summary":"Normalize user answers consistently while preserving meaningful characters.","title":"Answer Normalization","id":"answer-normalization","area":"Core Gameplay"});

export function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ");
}

export function normalizeAnswer(value) {
  return normalizeText(value)
    .toLocaleLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[‐‑‒–—]/g, "-");
}

export function validateAnswer(input, acceptedAnswers = []) {
  if (!Array.isArray(acceptedAnswers)) {
    throw new TypeError("acceptedAnswers must be an array.");
  }

  const submitted = normalizeAnswer(input);
  const accepted = acceptedAnswers
    .map(normalizeAnswer)
    .filter(Boolean);

  return {
    valid: submitted.length > 0 && accepted.includes(submitted),
    submitted,
    matchedAnswer: accepted.find(answer => answer === submitted) ?? null
  };
}

export function calculateScore({
  correct = false,
  difficulty = 1,
  hintsUsed = 0,
  elapsedSeconds = 0
} = {}) {
  const safeDifficulty = Math.max(1, Math.min(5, Number(difficulty) || 1));
  const safeHints = Math.max(0, Number(hintsUsed) || 0);
  const safeTime = Math.max(0, Number(elapsedSeconds) || 0);

  if (!correct) return 0;

  const base = safeDifficulty * 100;
  const hintPenalty = safeHints * 20;
  const timeBonus = Math.max(0, 50 - Math.floor(safeTime / 10));

  return Math.max(10, base - hintPenalty + timeBonus);
}

export function summarizeSession(answers = []) {
  if (!Array.isArray(answers)) {
    throw new TypeError("answers must be an array.");
  }

  const correct = answers.filter(item => item?.correct === true).length;
  const attempted = answers.length;

  return {
    total: attempted,
    correct,
    incorrect: attempted - correct,
    accuracy: attempted === 0
      ? 0
      : Math.round((correct / attempted) * 100),
    score: answers.reduce(
      (total, item) => total + Math.max(0, Number(item?.score) || 0),
      0
    )
  };
}

export function shuffleItems(items = [], random = Math.random) {
  if (!Array.isArray(items)) {
    throw new TypeError("items must be an array.");
  }

  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const value = Number(random());
    const safeRandom = Number.isFinite(value)
      ? Math.max(0, Math.min(0.999999999, value))
      : 0;

    const j = Math.floor(safeRandom * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export function createProgressStore(initialState = {}) {
  let state = {
    completed: 0,
    totalScore: 0,
    bestScore: 0,
    streak: 0,
    ...initialState
  };

  function snapshot() {
    return { ...state };
  }

  function recordResult({ correct = false, score = 0 } = {}) {
    const safeScore = Math.max(0, Number(score) || 0);

    state = {
      ...state,
      completed: state.completed + 1,
      totalScore: state.totalScore + safeScore,
      bestScore: Math.max(state.bestScore, safeScore),
      streak: correct ? state.streak + 1 : 0
    };

    return snapshot();
  }

  function reset() {
    state = {
      completed: 0,
      totalScore: 0,
      bestScore: 0,
      streak: 0
    };

    return snapshot();
  }

  return Object.freeze({ snapshot, recordResult, reset });
}
