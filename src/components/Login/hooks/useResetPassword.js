import { useState, useEffect } from "react";
import { supabase } from "../../../utils/supabaseClient";
import { endRecovery } from "../../../utils/recoveryLink";
import { useTranslation } from "react-i18next";

export function useResetPassword() {
  const { t } = useTranslation();
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState(null);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  // ── Synchronize Auth Session Event Lifecycles ───────────────────────────
  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;

      if (data?.session) {
        setReady(true);
        setChecking(false);
        window.history.replaceState(null, "", window.location.pathname);
      } else {
        endRecovery(); // expired link
        setChecking(false);
      }
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (session) {
        setReady(true);
        setChecking(false);
        window.history.replaceState(null, "", window.location.pathname);
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  // ── Submit API Transaction Payload ─────────────────────────────────────────
  const handleReset = async (e) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError(t("auth.errors.passwordShort", { count: 6 }));
      return;
    }
    if (password !== confirm) {
      setError(t("account.errors.passwordMismatch"));
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });
      if (updateError) throw updateError;
      endRecovery();
      setCompleted(true);
    } catch (err) {
      setError(err.message || t("auth.errors.resetPasswordFailed"));
    } finally {
      setLoading(false);
    }
  };

  // The link logged the user in: leaving without a new password logs them out again.
  const cancel = async () => {
    endRecovery();
    await supabase.auth.signOut({ scope: "local" });
  };

  return {
    ready,
    checking,
    loading,
    completed,
    error,
    password,
    setPassword,
    confirm,
    setConfirm,
    handleReset,
    cancel,
  };
}
