import { useState, useEffect, useCallback, useRef } from "react";
import { Browser } from "@capacitor/browser";
import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { supabase } from "../utils/supabaseClient";
import { useDispatch } from "react-redux";
import { resetAllUserState } from "../app/store";
import { SETTINGS_STORAGE_KEY } from "../slices/settingsSlice";
import { fetchUserProfile } from "../slices/userSlice";
import { GoogleAuth } from "@codetrix-studio/capacitor-google-auth";
import {
  demoSession,
  isDemoModeEnabled,
  isDemoSession,
  setDemoModeEnabled,
} from "../utils/demoMode";
import { APP_URL } from "../utils/links";
import { useTranslation } from "react-i18next";

/**
 * Clears all user-specific localStorage entries before Redux reset.
 * Must run BEFORE resetAllUserState so that loadPersistedSettings()
 * inside settingsSlice doesn't re-hydrate stale values on the next login.
 */
function clearUserLocalStorage() {
  try {
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
  } catch (e) {
    console.error("[clearUserLocalStorage] failed:", e);
  }
}

if (Capacitor.isNativePlatform()) {
  GoogleAuth.initialize({
    clientId: process.env.REACT_APP_GOOGLE_CLIENT_ID,
    scopes: ["profile", "email"],
    grantOfflineAccess: true,
  });
}

/**
 * Derives a starting username from a Google OAuth user's metadata.
 * Falls back to the email local-part if no display name is present.
 */
function deriveBaseUsername(user) {
  const displayName =
    user?.user_metadata?.full_name || user?.user_metadata?.name || "";

  const cleaned = displayName.trim().replace(/\s+/g, "");
  if (cleaned) return cleaned;

  const emailPrefix = user?.email?.split("@")[0] || "user";
  return emailPrefix.replace(/[^a-zA-Z0-9_]/g, "");
}

/**
 * Ensures a `profiles` row exists for the given auth user. Used for
 * Google OAuth sign-ins, which don't go through the manual signup()
 * flow that normally creates this row. If a profile is missing, a
 * username is derived from the Google display name and de-duped
 * against existing usernames (Jane -> Jane2 -> Jane3, etc).
 *
 * No-ops for users that already have a profile, and for email accounts:
 * signup() creates those, and inserting here too would make it fail.
 * Returns true when it created the profile.
 */
async function ensureProfileExists(user) {
  if (!user || user.app_metadata?.provider === "email") return false;

  try {
    const { data: existingProfile, error: fetchError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .single();

    // PGRST116 = no rows found, which is the expected "needs creation" case
    if (existingProfile) return false;
    if (fetchError && fetchError.code !== "PGRST116") {
      console.error("[ensureProfileExists] lookup failed:", fetchError);
      return false;
    }

    const baseUsername = deriveBaseUsername(user);
    let candidate = baseUsername;
    let suffix = 2;
    const MAX_ATTEMPTS = 25;

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const { data: taken } = await supabase.rpc("username_taken", {
        p_username: candidate,
      });

      if (!taken) break;
      candidate = `${baseUsername}${suffix}`;
      suffix += 1;
    }

    const { error: insertError } = await supabase.from("profiles").insert([
      {
        id: user.id,
        username: candidate,
        email: user.email,
        global_streak: 0,
        global_max_streak: 0,
      },
    ]);

    if (insertError) {
      // Ignore duplicate-key races (e.g. duplicate SIGNED_IN events firing
      // ensureProfileExists concurrently) - one of them wins, that's fine.
      if (insertError.code !== "23505") {
        console.error("[ensureProfileExists] insert failed:", insertError);
      }
      return false;
    }
    return true;
  } catch (err) {
    console.error("[ensureProfileExists] unexpected error:", err);
    return false;
  }
}

export default function useAuth() {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const currentUserIdRef = useRef(null);
  const profileCheckedForRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        if (isDemoModeEnabled()) {
          setSession(demoSession);
          currentUserIdRef.current = demoSession.user.id;
          setLoading(false);
          return;
        }

        const { data, error: sessionError } = await supabase.auth.getSession();
        // Offline or server unreachable: the login is still saved and supabase keeps
        // retrying, so wait for TOKEN_REFRESHED below instead of asking to log in.
        if (sessionError?.name === "AuthRetryableFetchError") return;
        if (mounted) {
          const initialSession = data?.session ?? null;
          setSession(initialSession);
          currentUserIdRef.current = initialSession?.user?.id || null;
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to get session:", err);
        if (mounted) setLoading(false);
      }
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      // INITIAL_SESSION: init() above already reads the saved session
      if (!mounted || event === "INITIAL_SESSION") return;

      const nextUserId = nextSession?.user?.id || null;

      if (event === "SIGNED_OUT") {
        // Clear localStorage FIRST so resetAllUserState picks up clean defaults
        clearUserLocalStorage();
        dispatch(resetAllUserState());
      } else if (event === "SIGNED_IN") {
        // Also fires for the saved user at startup and on every return to the app:
        // only a switch from another user clears the cached settings.
        if (currentUserIdRef.current && nextUserId !== currentUserIdRef.current) {
          clearUserLocalStorage();
          dispatch(resetAllUserState());
        }

        // First-time Google sign-ins have no profile yet. Not awaited: supabase
        // calls inside this callback would wait for the callback itself.
        if (nextUserId && profileCheckedForRef.current !== nextUserId) {
          profileCheckedForRef.current = nextUserId;
          ensureProfileExists(nextSession.user).then((created) => {
            if (created) dispatch(fetchUserProfile(nextUserId));
          });
        }
      }

      currentUserIdRef.current = nextUserId;
      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [dispatch]);

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccessMessage(null);
  }, []);

  const signup = useCallback(
    async (username, email, password) => {
      setAuthLoading(true);
      setError(null);
      setSuccessMessage(null);
      try {
        if (!username || !email || !password)
          throw new Error(t("auth.errors.allFields"));
        if (password.length < 6)
          throw new Error(t("auth.errors.passwordShort", { count: 6 }));

        const { data: taken, error: takenError } = await supabase.rpc(
          "username_taken",
          { p_username: username },
        );
        if (takenError) throw takenError;
        if (taken) throw new Error(t("auth.errors.usernameExists"));

        const { data: authData, error: signUpError } =
          await supabase.auth.signUp({
            email,
            password,
            options: { data: { username } },
          });
        if (signUpError) throw signUpError;
        if (!authData.user) throw new Error(t("auth.errors.createFailed"));

        const { error: profileError } = await supabase.from("profiles").insert([
          {
            id: authData.user.id,
            username,
            email,
            global_streak: 0,
            global_max_streak: 0,
          },
        ]);
        if (profileError) throw profileError;

        const { data: loginData, error: loginError } =
          await supabase.auth.signInWithPassword({ email, password });
        if (loginError) throw loginError;
        if (!loginData.session)
          throw new Error(t("auth.errors.loginAfterSignup"));

        return true;
      } catch (err) {
        setError(err.message || t("auth.errors.signupFailed"));
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [t],
  );

  const login = useCallback(
    async (identifier, password) => {
      setAuthLoading(true);
      setError(null);
      setSuccessMessage(null);
      try {
        const trimmedIdentifier = identifier?.trim();
        if (!trimmedIdentifier || !password)
          throw new Error(t("auth.errors.credentialsRequired"));

        let result;
        if (trimmedIdentifier.includes("@")) {
          result = await supabase.auth.signInWithPassword({
            email: trimmedIdentifier.toLowerCase(),
            password,
          });
        } else {
          // Usernames are matched to an email on the server, which never reveals it
          const { data: tokens, error: usernameError } =
            await supabase.functions.invoke("username-login", {
              body: { username: trimmedIdentifier, password },
            });
          if (usernameError)
            throw new Error(
              t(
                usernameError.context?.status === 401
                  ? "auth.errors.invalidCredentials"
                  : "auth.errors.loginFailed",
              ),
            );
          result = await supabase.auth.setSession(tokens);
        }

        const { data: authData, error: signInError } = result;
        if (signInError) throw signInError;
        if (!authData.session) throw new Error(t("auth.errors.loginCheck"));

        return true;
      } catch (err) {
        setError(err.message || t("auth.errors.loginFailed"));
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [t],
  );

  const loginWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const isNative = Capacitor.isNativePlatform();

      if (isNative) {
        // 1. Trigger Native Google Sign-In sheet
        const googleUser = await GoogleAuth.signIn();

        if (!googleUser?.authentication?.idToken) {
          throw new Error(t("auth.errors.googleNoToken"));
        }

        // 2. Pass Native Google idToken directly to Supabase
        const { data, error: idTokenError } =
          await supabase.auth.signInWithIdToken({
            provider: "google",
            token: googleUser.authentication.idToken,
          });

        if (idTokenError) throw idTokenError;

        // ensureProfileExists will be automatically triggered by onAuthStateChange
        return true;
      } else {
        // Fallback for Web browser development environment
        const { error: oauthError } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: window.location.origin,
          },
        });

        if (oauthError) throw oauthError;
        return true;
      }
    } catch (err) {
      console.error("[loginWithGoogle] Error:", err);
      // Don't show error if user simply canceled the native dialog (code 12501 / "popup closed")
      if (err.message?.includes("12501") || err.message?.includes("canceled")) {
        setAuthLoading(false);
        return false;
      }
      setError(err.message || t("auth.errors.googleFailed"));
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, [t]);

  const startDemo = useCallback(() => {
    setAuthLoading(false);
    setError(null);
    setSuccessMessage(null);

    // Clear stale local storage settings before loading demo state
    clearUserLocalStorage();
    dispatch(resetAllUserState());

    currentUserIdRef.current = demoSession.user.id;
    setSession(demoSession);
    setLoading(false);

    return true;
  }, [dispatch]);

  const resetPassword = useCallback(
    async (email) => {
      setAuthLoading(true);
      setError(null);
      setSuccessMessage(null);
      try {
        if (!email) throw new Error(t("auth.errors.emailRequired"));
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email,
          {
            // Inside the Android app the origin is localhost, which an email link can't open
            redirectTo: `${Capacitor.isNativePlatform() ? APP_URL : window.location.origin}/reset-password`,
          },
        );
        if (resetError) throw resetError;
        setSuccessMessage(t("auth.resetSent"));
        return true;
      } catch (err) {
        setError(err.message || t("auth.errors.resetFailed"));
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [t],
  );

  const logout = useCallback(async () => {
    const wasDemo = isDemoSession(session);
    clearMessages();
    setSession(null);
    currentUserIdRef.current = null;
    setLoading(false);
    setAuthLoading(false);
    setDemoModeEnabled(false);
    if (wasDemo) {
      clearUserLocalStorage();
      dispatch(resetAllUserState());
      return;
    }
    await supabase.auth.signOut();
    // onAuthStateChange SIGNED_OUT handler clears localStorage + Redux
  }, [dispatch, session, clearMessages]);

  const deleteAccount = useCallback(async () => {
    setAuthLoading(true);
    setError(null);
    try {
      const { error: deleteError } =
        await supabase.functions.invoke("delete-account");
      if (deleteError) throw deleteError;

      // Local: the server no longer knows this session
      await supabase.auth.signOut({ scope: "local" });
      setSuccessMessage(t("auth.accountDeleted"));
      return true;
    } catch (err) {
      console.error("[deleteAccount] failed:", err);
      setError(t("auth.errors.deleteFailed"));
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, [t]);

  return {
    session,
    loading,
    authLoading,
    error,
    successMessage,
    clearMessages,
    login,
    signup,
    logout,
    deleteAccount,
    resetPassword,
    loginWithGoogle,
    startDemo,
  };
}
