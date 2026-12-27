// src/components/Auth/views/LoginPage.jsx
import React, { useEffect, useState } from "react";
import { useLogin } from "../hooks/useLogin";
import { inputCls } from "../../General/ui/FormField";
import LoadingSpinner from "../../General/ui/LoadingSpinner";
import { useTranslation } from "react-i18next";
import LegalLinks from "../../General/ui/LegalLinks";
import LanguageSwitcher from "../../General/ui/LanguageSwitcher";

const LoginPage = ({ activeTheme }) => {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);

  const {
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
  } = useLogin();

  useEffect(() => {
    if (isResetting) {
      setShowPassword(false);
    }
  }, [isResetting]);

  return (
    <div
      className={`min-h-[100dvh] flex flex-col items-center justify-center p-4 ${activeTheme.background.app}`}
    >
      {authLoading ? (
        <LoadingSpinner />
      ) : (
        <div
          className={`w-full max-w-md border shadow-xl rounded-2xl p-5 md:p-6 ${activeTheme.background.secondary} ${activeTheme.border.card}`}
        >
          <h2
            className={`text-lg md:text-xl ${activeTheme.text.primary} font-bold mb-4 md:mb-6 text-center`}
          >
            {isResetting
              ? t("auth.resetTitle")
              : isSigningUp
              ? t("auth.signUp")
              : t("auth.login")}
          </h2>

          {!isResetting && (
            <>
              <button
                type="button"
                onClick={loginWithGoogle}
                disabled={authLoading}
                className={`w-full flex items-center justify-center gap-2 border py-2.5 rounded-xl font-semibold text-sm transition-all active:scale-[0.98] disabled:opacity-50 ${activeTheme.border.card} ${activeTheme.background.canvas} ${activeTheme.text.primary}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  className="shrink-0"
                >
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28V6.63H1.29A11.98 11.98 0 0 0 0 12c0 1.94.47 3.77 1.29 5.37l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.94 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.63l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
                  />
                </svg>
                {t("auth.google")}
              </button>

              <button
                type="button"
                onClick={async () => {
                  await startDemo();
                }}
                disabled={authLoading}
                className={`mt-3 w-full flex items-center justify-center gap-2 border py-2.5 rounded-xl font-semibold text-sm transition-all active:scale-[0.98] disabled:opacity-50 ${activeTheme.button.accent} ${activeTheme.text.activeButton}`}
              >
                {t("auth.demo")}
              </button>

              <div className="flex items-center gap-3 my-4">
                <div className={`flex-1 h-px ${activeTheme.border.card}`} />
                <span
                  className={`text-[10px] font-bold tracking-widest ${activeTheme.text.secondary}`}
                >
                  {t("auth.or")}
                </span>
                <div className={`flex-1 h-px ${activeTheme.border.card}`} />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
            <div className="space-y-4">
              {!isResetting && (
                <div>
                  <label
                    htmlFor="login-identifier"
                    className={`${activeTheme.text.secondary} block mb-1.5 text-xs font-bold uppercase tracking-wider`}
                  >
                    {isSigningUp
                      ? t("settings.account.username")
                      : t("auth.usernameOrEmail", {
                          defaultValue: "Username or email",
                        })}
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    autoComplete={isSigningUp ? "username" : "username email"}
                    className={`${inputCls(activeTheme)} text-base md:text-sm`}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={
                      isSigningUp
                        ? t("auth.usernamePlaceholder")
                        : t("auth.usernameOrEmailPlaceholder", {
                            defaultValue: "Enter your username or email",
                          })
                    }
                    required={!isResetting}
                  />
                </div>
              )}

              {(isSigningUp || isResetting) && (
                <div>
                  <label
                    className={`${activeTheme.text.secondary} block mb-1.5 text-xs font-bold uppercase tracking-wider`}
                  >
                    {t("settings.account.email")}
                  </label>
                  <input
                    type="email"
                    className={`${inputCls(activeTheme)} text-base md:text-sm`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("auth.emailPlaceholder")}
                    required
                  />
                </div>
              )}

              {!isResetting && (
                <div>
                  <label
                    htmlFor="login-password"
                    className={`${activeTheme.text.secondary} block mb-1.5 text-xs font-bold uppercase tracking-wider`}
                  >
                    {t("auth.password")}
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      className={`${inputCls(
                        activeTheme,
                      )} text-base md:text-sm pr-11`}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t("auth.passwordPlaceholder")}
                      required={!isResetting}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword
                          ? t("auth.hidePassword", {
                              defaultValue: "Hide password",
                            })
                          : t("auth.showPassword", {
                              defaultValue: "Show password",
                            })
                      }
                      aria-pressed={showPassword}
                      className={`absolute inset-y-0 right-0 flex items-center px-3 ${activeTheme.text.secondary} hover:${activeTheme.text.primary} focus:outline-none`}
                    >
                      {showPassword ? (
                        // Eye-off icon
                        <svg
                          viewBox="0 0 24 24"
                          width="18"
                          height="18"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        // Eye icon
                        <svg
                          viewBox="0 0 24 24"
                          width="18"
                          height="18"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <p className="text-red-400 text-xs font-medium px-1">{error}</p>
            )}
            {successMessage && (
              <p className="text-emerald-400 text-xs font-medium px-1">
                {successMessage}
              </p>
            )}

            <button
              type="submit"
              className={`w-full mt-5 py-2.5 rounded-xl font-bold text-sm shadow transition-all active:scale-[0.98] disabled:opacity-50 ${
                activeTheme?.button?.accent2 || "bg-indigo-600 text-white"
              }`}
            >
              {isResetting
                ? t("auth.sendReset")
                : isSigningUp
                ? t("auth.signUp")
                : t("auth.login")}
            </button>
          </form>

          <div className="mt-5 space-y-3 text-center">
            {!isResetting && !isSigningUp && (
              <button
                type="button"
                className={`${activeTheme.text.accent1} underline text-xs font-medium`}
                onClick={switchToResetMode}
              >
                {t("auth.forgot")}
              </button>
            )}

            {isResetting && (
              <button
                type="button"
                className={`${activeTheme.text.accent1} hover:underline font-semibold text-xs`}
                onClick={exitResetMode}
              >
                {t("auth.backToLogin")}
              </button>
            )}

            {!isResetting && (
              <button
                type="button"
                className={`${activeTheme.text.accent1} hover:underline font-semibold text-xs block w-full`}
                onClick={handleToggleMode}
              >
                {isSigningUp ? t("auth.haveAccount") : t("auth.noAccount")}
              </button>
            )}

            {!isResetting && (
              <>
                <p className={`text-xs ${activeTheme.text.secondary}`}>
                  {t("auth.agreement")}
                </p>
                <LegalLinks activeTheme={activeTheme} />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
