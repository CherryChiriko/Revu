import { useState } from "react";
import { useAuthContext } from "../../../context/AuthContext";

export function useLogin() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSigningUp, setIsSigningUp] = useState(
    window.location.pathname === "/signup", // link from the website
  );
  const [isResetting, setIsResetting] = useState(false);

  const {
    authLoading,
    error,
    successMessage,
    login,
    signup,
    resetPassword,
    loginWithGoogle,
    startDemo,
  } = useAuthContext();

  const clearInputs = () => {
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

    if (isResetting) {
      await resetPassword(email);
      return;
    }

    if (isSigningUp) {
      await signup(username, email, password);
    } else {
      await login(username, password);
    }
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
