import React, { useState } from "react";
import { faImage } from "@fortawesome/free-solid-svg-icons";
import { SettingCard } from "../../General/ui/SettingCard";
import { AvatarDisplay } from "../../General/ui/AvatarDisplay";
import { AvatarPick } from "./AvatarPick";
import { useTranslation } from "react-i18next";

export function AvatarSection({ profile, settings, activeTheme, isMobile }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <>
      <SettingCard
        icon={faImage}
        title={t("settings.avatar.title")}
        activeTheme={activeTheme}
        onSave={() => setPickerOpen(true)}
        saveState="idle"
        saveLabel="Customize"
        isMobile={isMobile}
      >
        <div className="flex justify-center">
          <div className="w-32 h-32 rounded-xl overflow-hidden flex-shrink-0 shadow-md">
            <AvatarDisplay
              settings={settings}
              username={profile?.username}
              className="w-full h-full text-5xl"
            />
          </div>
        </div>
      </SettingCard>

      <AvatarPick
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        profile={profile}
        settings={settings}
        activeTheme={activeTheme}
      />
    </>
  );
}
