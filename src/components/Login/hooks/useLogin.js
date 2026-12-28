import { useState } from "react";
import { useAuthContext } from "../../../context/AuthContext";

export function useLogin() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSigningUp, setIsSigningUp] = useState(() =>
    typeof window !== "undefined"
      ? window.location.pathname === "/signup"
      : false,
  );
  const [isResetting, setIsResetting] = useState(false);

  const {
    authLoading,
    error,
    successMessage,
    clearMessages,
    login,
    signup,
    resetPassword,
    loginWithGoogle,
    startDemo,
  } = useAuthContext();

  const clearInputs = () => {
    clearMessages();
    setUsername("");
    setEmail("");
    setPassword("");
  };

  const switchToResetMode = () => {
    setIsSigningUp(false);
    setIsResetting(true);
    clearInputs();
  };

  const exitResetMode = () => {
    setIsResetting(false);
    setIsSigningUp(false);
    clearInputs();
  };

  const handleToggleMode = () => {
    setIsSigningUp((prev) => !prev);
    setIsResetting(false);
    clearInputs();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (authLoading) return;

    if (isResetting) {
      await resetPassword(email.trim().toLowerCase());
      return;
    }

    if (isSigningUp) {
      await signup(username.trim(), email.trim().toLowerCase(), password);
      return;
    }

    const identifier = username.trim();
    const normalizedIdentifier = identifier.includes("@")
      ? identifier.toLowerCase()
      : identifier;

    // If your AuthContext.login already accepts either username or email:
    await login(normalizedIdentifier, password);

    // Otherwise, if AuthContext.login expects a structured payload:
    // await login({
    //   email: identifier.includes("@") ? identifier.toLowerCase() : null,
    //   username: identifier.includes("@") ? null : identifier.toLowerCase(),
    //   password,
    // });
  };

  return {
    username,
    setUsername,
    email,
    setEmail,
    password,
    setPassword,
    isSigningUp,
    isResetting,
    authLoading,
    error,
    successMessage,
    loginWithGoogle,
    startDemo,
    handleSubmit,
    switchToResetMode,
    exitResetMode,
    handleToggleMode,
  };
}
