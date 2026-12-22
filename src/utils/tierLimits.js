// src/utils/tierLimits.js

export const TIER_LIMITS = {
  FREE: {
    MAX_CHARACTER_PRACTICE_SESSIONS: 1,
    MAX_CHARACTER_PRACTICE_CARDS: 5,
    MAX_WEAK_CARDS: 10, // per free Weak Cards session, one a week (utils/weakTaster.js)
  },

  PRO: {
    MAX_CHARACTER_PRACTICE_SESSIONS: Infinity,
    MAX_CHARACTER_PRACTICE_CARDS: Infinity,
    MAX_WEAK_CARDS: Infinity,
  },
};
