import { createClient, processLock } from "@supabase/supabase-js";
import { openRecoveryLink } from "./recoveryLink";

openRecoveryLink();

export const supabase = createClient(
  process.env.REACT_APP_SUPABASE_URL,
  process.env.REACT_APP_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      // In-process lock: avoids Navigator LockManager deadlocks, but still serializes
      // token refreshes (a no-op lock let parallel refreshes reuse the token and revoke the session).
      lock: processLock,
    },
  },
);
