import { useState, useEffect } from "react";
import { supabase } from "../../../utils/supabaseClient";
import { updateLocalProfile } from "../../../slices/userSlice";
import { isDemoUserId } from "../../../utils/demoMode";
import { useTranslation } from "react-i18next";

export function useAccountSettings(profile, dispatch) {
  const { t } = useTranslation();
  // ── Username State ──
  const [username, setUsername] = useState(profile?.username ?? "");
  const [usernameStatus, setUsernameStatus] = useState("idle");
  const [usernameError, setUsernameError] = useState(null);

  useEffect(() => {
    setUsername(profile?.username ?? "");
  }, [profile?.username]);

  const handleSaveUsername = async () => {
    const clean = username.trim();
    if (!clean) return setUsernameError(t("account.errors.usernameEmpty"));
    if (clean === profile?.username)
      return setUsernameError(t("account.errors.usernameSame"));
    if (clean.length < 3)
      return setUsernameError(t("account.errors.usernameShort", { count: 3 }));

    setUsernameError(null);
    setUsernameStatus("saving");
    try {
      if (isDemoUserId(profile?.id)) {
        dispatch(updateLocalProfile({ username: clean }));
        setUsernameStatus("saved");
        setTimeout(() => setUsernameStatus("idle"), 2000);
        return;
      }

      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", clean)
        .neq("id", profile.id)
        .maybeSingle();

      if (existing) throw new Error(t("account.errors.usernameTaken"));

      const { error } = await supabase
        .from("profiles")
        .update({ username: clean })
        .eq("id", profile.id);
      if (error) throw error;

      dispatch(updateLocalProfile({ username: clean }));
      setUsernameStatus("saved");
      setTimeout(() => setUsernameStatus("idle"), 2000);
    } catch (err) {
      setUsernameError(err.message);
      setUsernameStatus("error");
    }
  };

  // ── Email State ──
  const [email, setEmail] = useState(profile?.email ?? "");
  const [emailStatus, setEmailStatus] = useState("idle");
  const [emailError, setEmailError] = useState(null);
  const [emailSuccess, setEmailSuccess] = useState(null);

  const handleSaveEmail = async () => {
    const clean = email.trim().toLowerCase();
    if (!clean) return setEmailError(t("account.errors.emailEmpty"));
    if (clean === profile?.email)
      return setEmailError(t("account.errors.emailSame"));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean))
      return setEmailError(t("account.errors.emailInvalid"));

    setEmailError(null);
    setEmailSuccess(null);
    setEmailStatus("saving");
    try {
      if (isDemoUserId(profile?.id)) {
        setEmailSuccess(t("account.demoLocal"));
        setEmailStatus("saved");
        setTimeout(() => setEmailStatus("idle"), 4000);
        return;
      }

      const { error } = await supabase.auth.updateUser({ email: clean });
      if (error) throw error;

      setEmailSuccess(
        t("account.emailConfirmationSent", { email: clean }),
      );
      setEmailStatus("saved");
      setTimeout(() => setEmailStatus("idle"), 4000);
    } catch (err) {
      setEmailError(err.message);
      setEmailStatus("error");
    }
  };

  // ── Password State ──
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("idle");
  const [passwordError, setPasswordError] = useState(null);
  const [passwordSuccess, setPasswordSuccess] = useState(null);

  const handleSavePassword = async () => {
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword)
      return setPasswordError(t("account.errors.currentPasswordMissing"));
    if (newPassword.length < 6)
      return setPasswordError(t("account.errors.passwordShort", { count: 6 }));
    if (newPassword !== confirmPassword)
      return setPasswordError(t("account.errors.passwordMismatch"));
    if (newPassword === currentPassword)
      return setPasswordError(t("account.errors.passwordSame"));

    setPasswordStatus("saving");
    try {
      if (isDemoUserId(profile?.id)) {
        setPasswordSuccess(t("account.demoLocal"));
        setPasswordStatus("saved");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => {
          setPasswordStatus("idle");
          setPasswordSuccess(null);
        }, 3000);
        return;
      }

      const { error: reAuthError } = await supabase.auth.signInWithPassword({
        email: profile.email,
        password: currentPassword,
      });
      if (reAuthError) throw new Error(t("account.errors.currentPasswordWrong"));

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;

      setPasswordSuccess(t("account.passwordUpdated"));
      setPasswordStatus("saved");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setPasswordStatus("idle");
        setPasswordSuccess(null);
      }, 3000);
    } catch (err) {
      setPasswordError(err.message);
      setPasswordStatus("error");
    }
  };

  return {
    username,
    setUsername,
    usernameStatus,
    usernameError,
    handleSaveUsername,
    email,
    setEmail,
    emailStatus,
    emailError,
    emailSuccess,
    handleSaveEmail,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    passwordStatus,
    passwordError,
    passwordSuccess,
    handleSavePassword,
  };
}
