export const PRESET_AVATARS = Array.from(
  { length: 10 },
  (_, i) => `/avatars/avatar${i + 1}.png`,
);

// Free users get the first few presets; the rest plus photo upload are Pro.
// shortcut: enforced in the UI only (storage policy still allows uploads), add a storage check if abused.
export const FREE_PRESET_COUNT = 4;

/**
 * The avatar to show: a Pro photo or preset falls back to the initial ("") without Pro.
 * The saved choice is kept, so it comes back if the user subscribes again.
 */
export function allowedAvatar({ avatarUrl, avatarIcon }, isPro) {
  const icon = avatarIcon ?? "";
  if (isPro) return { url: avatarUrl ?? null, icon };
  return {
    url: null,
    icon: PRESET_AVATARS.indexOf(icon) >= FREE_PRESET_COUNT ? "" : icon,
  };
}
