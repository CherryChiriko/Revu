// src/components/Auth/views/ResetPasswordPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useResetPassword } from "../hooks/useResetPassword";
import { inputCls } from "../../General/ui/FormField";
import { useTranslation } from "react-i18next";

export default function ResetPasswordPage({ activeTheme }) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const {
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
  } = useResetPassword();

  return (
    <div
      className={`min-h-[100dvh] flex items-center justify-center p-4 ${activeTheme.background.app}`}
    >
      <div
        className={`w-full max-w-md p-4 md:p-6 rounded-xl md:rounded-2xl shadow-lg border ${activeTheme.background.secondary} ${activeTheme.border.card}`}
      >
        <h1
          className={`text-xl md:text-2xl font-bold mb-4 md:mb-6 text-center ${activeTheme.text.primary}`}
        >
          {t("auth.resetTitle")}
        </h1>

        {checking && (
          <p
            className={`text-center text-sm ${activeTheme.text.secondary} animate-pulse`}
          >
            {t("auth.reset.verifying")}
          </p>
        )}

        {!checking && !ready && (
          <div className="text-center space-y-4">
            <p className="text-red-400 text-sm font-medium">
              {t("auth.reset.invalid")}
            </p>
            <a
              href="/"
              className={`${activeTheme.text.accent1} underline text-sm block`}
            >
              {t("auth.backToLogin")}
            </a>
          </div>
        )}

        {ready && !completed && (
          <form onSubmit={handleReset} className="space-y-4 md:space-y-5">
            <div className="space-y-4">
              <div>
                <label
                  className={`${activeTheme.text.secondary} block mb-1.5 text-xs font-bold uppercase tracking-wider`}
                >
                  {t("account.newPassword")}
                </label>
                <input
                  type="password"
                  className={`${inputCls(activeTheme)} text-base md:text-sm`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("auth.reset.minChars", { count: 6 })}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div>
                <label
                  className={`${activeTheme.text.secondary} block mb-1.5 text-xs font-bold uppercase tracking-wider`}
                >
                  {t("account.confirmPassword")}
                </label>
                <input
                  type="password"
                  className={`${inputCls(activeTheme)} text-base md:text-sm`}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder={t("auth.reset.repeat")}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-xs font-medium px-1">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 md:py-2.5 rounded-xl font-bold text-sm shadow transition-all active:scale-[0.98] ${activeTheme.button.accent2} disabled:opacity-50`}
            >
              {loading ? t("auth.reset.updating") : t("auth.reset.submit")}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                await cancel();
                navigate("/");
              }}
              className={`${activeTheme.text.accent1} underline text-sm block mx-auto`}
            >
              {t("auth.backToLogin")}
            </button>
          </form>
        )}

        {completed && (
          <div className="text-center space-y-4">
            <p className="text-emerald-400 text-sm font-semibold">
              {t("account.passwordUpdated")}
            </p>
            <button
              type="button"
              onClick={() => navigate("/")}
              className={`px-4 py-2.5 rounded-lg text-sm font-semibold ${activeTheme.button.accent2}`}
            >
              {t("common.continue")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
