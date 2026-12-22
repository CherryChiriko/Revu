// Free plan: one short Weak Cards session every 7 days.
// Kept per device, so clearing storage resets it. Move it to profiles if people abuse that.
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const keyFor = (userId) => `revu.weakTaster.${userId}`;

export const canUseFreeWeak = (userId, now = Date.now()) => {
  try {
    return now - Number(localStorage.getItem(keyFor(userId)) || 0) >= WEEK_MS;
  } catch {
    return false; // storage blocked: we could not count sessions
  }
};

export const markFreeWeakUsed = (userId, now = Date.now()) => {
  try {
    localStorage.setItem(keyFor(userId), String(now));
  } catch {
    // storage blocked: canUseFreeWeak already refuses
  }
};
