// Password-reset links. The link in the email logs the user in, so until the new password is
// saved (or the reset is cancelled) every page load goes to /reset-password, not into the app.
const PENDING_KEY = "revu.passwordReset";
export const RESET_PATH = "/reset-password";

/**
 * Runs before Supabase reads (and removes) the tokens in the URL, and before the router starts.
 * If /reset-password isn't in Supabase's allowed redirect URLs, the link lands on "/" instead.
 */
export function openRecoveryLink() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const isRecovery = params.get("type") === "recovery";
  if (isRecovery) localStorage.setItem(PENDING_KEY, "true");

  const goToReset =
    isRecovery ||
    params.get("error_code") === "otp_expired" || // expired or already used link
    localStorage.getItem(PENDING_KEY) === "true";
  if (goToReset && window.location.pathname !== RESET_PATH) {
    window.history.replaceState(null, "", RESET_PATH + window.location.hash);
  }
}

export const endRecovery = () => localStorage.removeItem(PENDING_KEY);
