import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { useAccountSettings } from "../hooks/useAccountSettings";
import { inputCls } from "../../General/ui/FormField";
import { ModalTemplate } from "../../General/ui/ModalTemplate";
import { FormField } from "../../General/ui/FormField";
import ConfirmationDialog from "../../General/ui/ConfirmationDialog";
import { useAuthContext } from "../../../context/AuthContext";
import { useTranslation } from "react-i18next";

export default function AccountEditView({
  profile,
  activeTheme,
  isOpen,
  onClose,
  dispatch,
}) {
  const { t } = useTranslation();
  const state = useAccountSettings(profile, dispatch);
  const baseInputCls = inputCls(activeTheme);
  const { deleteAccount, authLoading, error: authError } = useAuthContext();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <ModalTemplate
      isOpen={isOpen}
      onClose={onClose}
      title={t("account.title")}
      subtitle={t("account.subtitle")}
      activeTheme={activeTheme}
    >
      <div className="space-y-5">
        {/* Username field shell encapsulation */}
        <FormField
          label={t("settings.account.username")}
          error={state.usernameError}
          hint={state.usernameStatus === "saved" ? t("account.usernameUpdated") : null}
          activeTheme={activeTheme}
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={state.username}
              onChange={(e) => {
                state.setUsername(e.target.value);
                state.setUsernameStatus("idle");
                state.setUsernameError(null);
              }}
              className={`${baseInputCls} flex-1`}
            />
            <button
              onClick={state.handleSaveUsername}
              disabled={state.usernameStatus === "saving"}
              className={`shrink-0 px-4 rounded-xl text-xs font-bold transition-all ${activeTheme.button.accent2} disabled:opacity-50`}
            >
              {state.usernameStatus === "saving" ? "…" : t("account.update")}
            </button>
          </div>
        </FormField>

        {/* Email field shell encapsulation */}
        <FormField
          label={t("account.emailAddress")}
          error={state.emailError}
          hint={state.emailSuccess}
          activeTheme={activeTheme}
        >
          <div className="flex gap-2">
            <input
              type="email"
              value={state.email || profile?.email || ""}
              onChange={(e) => {
                state.setEmail(e.target.value);
                state.setEmailStatus("idle");
                state.setEmailError(null);
                state.setEmailSuccess(null);
              }}
              className={`${baseInputCls} flex-1`}
            />
            <button
              onClick={state.handleSaveEmail}
              disabled={state.emailStatus === "saving"}
              className={`shrink-0 px-4 rounded-xl text-xs font-bold transition-all ${activeTheme.button.accent2} disabled:opacity-50`}
            >
              {state.emailStatus === "saving" ? "…" : t("account.update")}
            </button>
          </div>
        </FormField>

        {/* Password field shell encapsulation */}
        <FormField
          label={t("account.changePassword")}
          error={state.passwordError}
          hint={state.passwordSuccess}
          activeTheme={activeTheme}
        >
          <div className="flex flex-col gap-2.5">
            {[
              {
                id: "current",
                placeholder: t("account.currentPassword"),
                value: state.currentPassword,
                setter: state.setCurrentPassword,
              },
              {
                id: "new",
                placeholder: t("account.newPassword"),
                value: state.newPassword,
                setter: state.setNewPassword,
              },
              {
                id: "confirm",
                placeholder: t("account.confirmPassword"),
                value: state.confirmPassword,
                setter: state.setConfirmPassword,
              },
            ].map(({ id, placeholder, value, setter }) => (
              <input
                key={id}
                type="password"
                placeholder={placeholder}
                value={value}
                onChange={(e) => {
                  setter(e.target.value);
                  state.setPasswordStatus("idle");
                  state.setPasswordError(null);
                }}
                autoComplete="new-password"
                className={baseInputCls}
              />
            ))}

            <button
              type="button"
              onClick={state.handleSavePassword}
              disabled={state.passwordStatus === "saving"}
              className={`w-full mt-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-all
                ${
                  state.passwordStatus === "saved"
                    ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/30"
                    : state.passwordStatus === "error"
                      ? "bg-red-600/20 text-red-400 border border-red-500/30"
                      : activeTheme.button.accent2
                } disabled:opacity-50`}
            >
              {state.passwordStatus === "saved" && (
                <FontAwesomeIcon icon={faCheck} className="w-3.5 h-3.5" />
              )}
              {state.passwordStatus === "saving"
                ? t("common.saving")
                : state.passwordStatus === "saved"
                  ? t("account.updated")
                  : t("account.updatePassword")}
            </button>
          </div>
        </FormField>

        <FormField
          label={t("account.delete.title")}
          error={authError}
          hint={t("account.delete.hint")}
          activeTheme={activeTheme}
        >
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            disabled={authLoading}
            className={`w-full py-2.5 rounded-xl text-sm font-semibold ${activeTheme.button.danger} disabled:opacity-50`}
          >
            {t(authLoading ? "account.delete.deleting" : "account.delete.title")}
          </button>
        </FormField>
      </div>

      {confirmingDelete && (
        <ConfirmationDialog
          title={t("account.delete.confirmTitle")}
          description={t("account.delete.confirmText")}
          confirmText={t("account.delete.title")}
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={() => {
            setConfirmingDelete(false);
            deleteAccount(); // success signs out, which closes Settings
          }}
          activeTheme={activeTheme}
        />
      )}
    </ModalTemplate>
  );
}
