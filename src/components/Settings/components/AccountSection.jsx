import React, { useState } from "react";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import { SettingCard } from "../../General/ui/SettingCard";
import AccountEditView from "../views/AccountEditView";
import { useTranslation } from "react-i18next";

export function AccountSection({ profile, activeTheme, dispatch, isMobile }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { t } = useTranslation();
  return (
    <>
      <SettingCard
        icon={faUser}
        title={t("settings.account.title")}
        activeTheme={activeTheme}
        onSave={() => setIsModalOpen(true)}
        saveState="idle" // Keeps button steady in its default style state
        saveLabel={t("settings.account.manage")} // Customizes the action button text cleanly
        isMobile={isMobile}
        isSettings={true}
      >
        <div className="space-y-4 text-left">
          {/* Username Snapshot Display */}
          <div>
            <p
              className={`text-[10px] font-black uppercase tracking-widest ${activeTheme.text.muted ?? "text-slate-400"}`}
            >
              {t("settings.account.username")}
            </p>
            <p className={`font-semibold text-sm ${activeTheme.text.primary}`}>
              {profile?.username ?? t("settings.account.notSet")}
            </p>
          </div>

          {/* Email Snapshot Display */}
          <div>
            <p
              className={`text-[10px] font-black uppercase tracking-widest ${activeTheme.text.muted ?? "text-slate-400"}`}
            >
              {t("settings.account.email")}
            </p>
            <p className={`font-semibold text-sm ${activeTheme.text.primary}`}>
              {profile?.email ?? t("settings.account.notSet")}
            </p>
          </div>
        </div>
      </SettingCard>

      {/* Account Edit Modal Window Layer */}
      <AccountEditView
        profile={profile}
        activeTheme={activeTheme}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        dispatch={dispatch}
      />
    </>
  );
}
