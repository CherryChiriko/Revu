import React from "react";
import { supabase } from "../../../utils/supabaseClient";
import { Toggle, LabelledSlider } from "../SettingsTemplates";
import { SettingCard } from "../../General/ui/SettingCard";
import { updateSettings } from "../../../slices/settingsSlice";
import { updateLocalProfile } from "../../../slices/userSlice"; // If keeping track in user state too
import { useSettingSave, useSettingsDraft } from "../hooks/useSettingsSave";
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
  const { draft, set } = useSettingsDraft({
    autoPlayAudio: settings.autoPlayAudio,
    writeKana: settings.writeKana, // kept on this device only
    autoflipModeA: settings.autoflipModeA,
    autoflipSpeed: settings.autoflipSpeed,
    characterAnimationSpeed: settings.characterAnimationSpeed,
  });

  // 🌟 Connect the exact same saving hook structure for UX consistency
  const { handleSave, saveState } = useSettingSave(async () => {
    dispatch(updateSettings(draft)); // apply on Save, not on toggle
    if (!profile?.id) return;
    if (isDemoUserId(profile.id)) {
      dispatch(
        updateLocalProfile({
          autoflip_mode_a: draft.autoflipModeA,
          autoflip_speed: draft.autoflipSpeed,
          character_animation_speed: draft.characterAnimationSpeed,
          auto_play_audio: draft.autoPlayAudio,
        }),
      );
      return;
    }

    // Update the database layout with current frontend configuration values
    const { error } = await supabase
      .from("profiles") // assuming profiles or user_settings is your target table
      .update({
        autoflip_mode_a: draft.autoflipModeA,
        autoflip_speed: draft.autoflipSpeed,
        character_animation_speed: draft.characterAnimationSpeed,
        auto_play_audio: draft.autoPlayAudio,
      })
      .eq("id", profile.id);

    if (error) throw error;

    dispatch(
      updateLocalProfile({
        autoflip_mode_a: draft.autoflipModeA,
        autoflip_speed: draft.autoflipSpeed,
        character_animation_speed: draft.characterAnimationSpeed,
        auto_play_audio: draft.autoPlayAudio,
      }),
    );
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
          checked={draft.autoPlayAudio}
          onChange={(v) => set("autoPlayAudio", v)}
          label={t("settings.studyFlow.autoPlay")}
          description={t("settings.studyFlow.autoPlayDescription")}
          activeTheme={activeTheme}
        />

        {/* Autoflip toggle */}
        <Toggle
          checked={draft.autoflipModeA}
          onChange={(v) => set("autoflipModeA", v)}
          label={t("settings.studyFlow.autoflip")}
          description={t("settings.studyFlow.autoflipDescription")}
          activeTheme={activeTheme}
        />

        {/* Autoflip speed — conditionally rendered */}
        {draft.autoflipModeA && (
          <LabelledSlider
            icon={faClock}
            label={t("settings.studyFlow.autoflipDelay")}
            value={draft.autoflipSpeed}
            min={1}
            max={8}
            step={0.5}
            format={(v) =>
              formatNumber(v, undefined, {
                style: "unit",
                unit: "second",
                unitDisplay: "narrow",
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })
            }
            onChange={(v) => set("autoflipSpeed", v)}
            activeTheme={activeTheme}
          />
        )}

        {/* Japanese: write or skip the kana of words with kanji */}
        <Toggle
          checked={draft.writeKana}
          onChange={(v) => set("writeKana", v)}
          label={t("settings.studyFlow.writeKana")}
          description={t("settings.studyFlow.writeKanaDescription")}
          activeTheme={activeTheme}
        />

        {/* Character animation speed */}
        <LabelledSlider
          icon={faGaugeHigh}
          label={t("settings.studyFlow.charSpeed")}
          value={draft.characterAnimationSpeed}
          min={0.5}
          max={3}
          step={0.25}
          format={(v) =>
            t("settings.studyFlow.speedValue", {
              value: formatNumber(v, undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }),
            })
          }
          onChange={(v) => set("characterAnimationSpeed", v)}
          activeTheme={activeTheme}
        />
      </div>
    </SettingCard>
  );
}
