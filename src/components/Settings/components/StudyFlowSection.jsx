import React from "react";
import { supabase } from "../../../utils/supabaseClient";
import { Toggle, LabelledSlider } from "../SettingsTemplates";
import { SettingCard } from "../../General/ui/SettingCard";
import { updateSettings } from "../../../slices/settingsSlice";
import { updateLocalProfile } from "../../../slices/userSlice"; // If keeping track in user state too
import { useSettingSave } from "../hooks/useSettingsSave";
import { isDemoUserId } from "../../../utils/demoMode";
import {
  faBolt,
  faClock,
  faGaugeHigh,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";
import { formatNumber } from "../../../lib/format";

export function StudyFlowSection({
  profile,
  settings,
  activeTheme,
  dispatch,
  isMobile,
}) {
  const { t } = useTranslation();
  const set = (key, value) => dispatch(updateSettings({ [key]: value }));

  // 🌟 Connect the exact same saving hook structure for UX consistency
  const { handleSave, saveState } = useSettingSave(async () => {
    if (!profile?.id) return;
    if (isDemoUserId(profile.id)) {
      dispatch(
        updateLocalProfile({
          autoflip_mode_a: settings.autoflipModeA,
          autoflip_speed: settings.autoflipSpeed,
          character_animation_speed: settings.characterAnimationSpeed,
          auto_play_audio: settings.autoPlayAudio,
        }),
      );
      return;
    }

    // Update the database layout with current frontend configuration values
    const { error } = await supabase
      .from("profiles") // assuming profiles or user_settings is your target table
      .update({
        autoflip_mode_a: settings.autoflipModeA,
        autoflip_speed: settings.autoflipSpeed,
        character_animation_speed: settings.characterAnimationSpeed,
        auto_play_audio: settings.autoPlayAudio,
      })
      .eq("id", profile.id);

    if (error) throw error;

    // Optional: Synchronize your deep userSlice profile if needed
    if (dispatch(updateLocalProfile)) {
      dispatch(
        updateLocalProfile({
          autoflip_mode_a: settings.autoflipModeA,
          autoflip_speed: settings.autoflipSpeed,
          character_animation_speed: settings.characterAnimationSpeed,
          auto_play_audio: settings.autoPlayAudio,
        }),
      );
    }
  });

  return (
    <SettingCard
      icon={faBolt}
      title={t("settings.studyFlow.title")}
      activeTheme={activeTheme}
      onSave={handleSave} // Added the explicit save trigger action
      saveState={saveState} // Syncs loading/error styles on the button
      isMobile={isMobile}
      isSettings={true}
    >
      <div className="space-y-6">
        {/* Audio auto-play toggle */}
        <Toggle
          checked={settings.autoPlayAudio}
          onChange={(v) => set("autoPlayAudio", v)}
          label={t("settings.studyFlow.autoPlay")}
          description={t("settings.studyFlow.autoPlayDescription")}
          activeTheme={activeTheme}
        />

        {/* Autoflip toggle */}
        <Toggle
          checked={settings.autoflipModeA}
          onChange={(v) => set("autoflipModeA", v)}
          label={t("settings.studyFlow.autoflip")}
          description={t("settings.studyFlow.autoflipDescription")}
          activeTheme={activeTheme}
        />

        {/* Autoflip speed — conditionally rendered */}
        {settings.autoflipModeA && (
          <LabelledSlider
            icon={faClock}
            label={t("settings.studyFlow.autoflipDelay")}
            value={settings.autoflipSpeed}
            min={1}
            max={8}
            step={0.5}
            format={(v) => formatNumber(v, undefined, { style: "unit", unit: "second", unitDisplay: "narrow", minimumFractionDigits: 1, maximumFractionDigits: 1 })}
            onChange={(v) => set("autoflipSpeed", v)}
            activeTheme={activeTheme}
          />
        )}

        {/* Character animation speed */}
        <LabelledSlider
          icon={faGaugeHigh}
          label={t("settings.studyFlow.charSpeed")}
          value={settings.characterAnimationSpeed}
          min={0.5}
          max={3}
          step={0.25}
          format={(v) => t("settings.studyFlow.speedValue", { value: formatNumber(v, undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) })}
          onChange={(v) => set("characterAnimationSpeed", v)}
          activeTheme={activeTheme}
        />
      </div>
    </SettingCard>
  );
}
