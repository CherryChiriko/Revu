import { allowedAvatar, PRESET_AVATARS } from "./avatar";

const preset = (n) => ({ avatarUrl: null, avatarIcon: PRESET_AVATARS[n - 1] });

test("the first four presets are free, the fifth is Pro", () => {
  expect(allowedAvatar(preset(4), false).icon).toBe(PRESET_AVATARS[3]);
  expect(allowedAvatar(preset(5), false).icon).toBe("");
  expect(allowedAvatar(preset(5), true).icon).toBe(PRESET_AVATARS[4]);
});

test("an uploaded photo only shows with Pro; letters always do", () => {
  const photo = { avatarUrl: "https://x/p.jpg", avatarIcon: "A" };
  expect(allowedAvatar(photo, true).url).toBe(photo.avatarUrl);
  expect(allowedAvatar(photo, false)).toEqual({ url: null, icon: "A" });
});
