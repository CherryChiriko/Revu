import React from "react";
import { supabase } from "../../../utils/supabaseClient";
import { LabelledSlider } from "../SettingsTemplates";
import { SettingCard } from "../../General/ui/SettingCard";
import { updateSettings } from "../../../slices/settingsSlice";
import { updateLocalProfile } from "../../../slices/userSlice";
import { useSettingSave } from "../hooks/useSettingsSave";
import { isDemoUserId } from "../../../utils/demoMode";
import {
  faFire,
  faLayerGroup,
  faRotate,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation, Trans } from "react-i18next";

export function StudyLimitsSection({
  profile,
  settings,
  activeTheme,
  dispatch,
  isMobile,
}) {
  const { t } = useTranslation();
  const set = (key, value) => dispatch(updateSettings({ [key]: value }));

  const { handleSave, saveState } = useSettingSave(async () => {
    if (!profile?.id) return;
    if (isDemoUserId(profile.id)) {
      dispatch(
        updateLocalProfile({
          review_limit: settings.reviewLimit,
          learn_limit: settings.learnLimit,
        }),
      );
      return;
    }

    const { error } = await supabase.rpc("update_user_study_settings", {
      p_user_id: profile.id,
      p_review_limit: settings.reviewLimit,
      p_learn_limit: settings.learnLimit,
    });
    if (error) throw error;
    dispatch(
      updateLocalProfile({
        review_limit: settings.reviewLimit,
        learn_limit: settings.learnLimit,
      }),
    );
  });

  return (
    <SettingCard
      icon={faFire}
      title={t("settings.limits.title")}
      activeTheme={activeTheme}
      onSave={handleSave}
      saveState={saveState}
      isMobile={isMobile}
      isSettings={true}
    >
      <LabelledSlider
        icon={faRotate}
        label={t("settings.limits.reviews")}
        value={settings.reviewLimit}
        min={10}
        max={100}
        step={10}
        format={(v) => t("common.cardCount", { count: v })}
        onChange={(v) => set("reviewLimit", v)}
        activeTheme={activeTheme}
      />
      <LabelledSlider
        icon={faLayerGroup}
        label={t("settings.limits.newCards")}
        value={settings.learnLimit}
        min={5}
        max={50}
        step={5}
        format={(v) => t("common.cardCount", { count: v })}
        onChange={(v) => set("learnLimit", v)}
        activeTheme={activeTheme}
      />
      <p className={`${activeTheme.text.muted} text-xs mt-2`}>
        <Trans i18nKey="settings.limits.hint" components={{ em: <em /> }} />
      </p>
    </SettingCard>
  );
}
