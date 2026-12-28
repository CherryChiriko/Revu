import { endRecovery, openRecoveryLink } from "./recoveryLink";

const load = (url) => {
  window.history.replaceState(null, "", url);
  openRecoveryLink();
  return window.location.pathname + window.location.hash;
};
beforeEach(() => localStorage.clear());

test("a reset link opens the reset page and keeps its tokens", () => {
  const hash = "#access_token=a&refresh_token=r&type=recovery";
  expect(load("/" + hash)).toBe("/reset-password" + hash);
  // leaving without a new password doesn't open the app
  expect(load("/")).toBe("/reset-password");
  endRecovery();
  expect(load("/")).toBe("/");
});

test("an expired link opens the reset page once; other links are left alone", () => {
  expect(load("/#error=access_denied&error_code=otp_expired")).toMatch(/^\/reset-password/);
  expect(load("/decks")).toBe("/decks");
  expect(load("/#access_token=a&refresh_token=r")).toMatch(/^\/#/); // Google sign-in
});
