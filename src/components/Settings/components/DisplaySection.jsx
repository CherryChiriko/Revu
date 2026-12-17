import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { SegmentButton } from "../SettingsTemplates";
import { SettingCard } from "../../General/ui/SettingCard";
import { updateSettings } from "../../../slices/settingsSlice";
import { updateLocalProfile } from "../../../slices/userSlice";
import { supabase } from "../../../utils/supabaseClient";
import { useSettingSave, useSettingsDraft } from "../hooks/useSettingsSave";
import { isDemoUserId } from "../../../utils/demoMode";
import { useTranslation } from "react-i18next";
import i18n, { SUPPORTED_LANGUAGES, systemLanguage } from "../../../i18n";
import {
  faCalendarDays,
  faGlobe,
  faLayerGroup,
  faRotate,
} from "@fortawesome/free-solid-svg-icons";

export function DisplaySection({
  profile,
  settings,
  activeTheme,
  dispatch,
  isMobile,
}) {
  const { t } = useTranslation();
  const { draft, set } = useSettingsDraft({
    language: profile?.language ?? null,
    dateFormat: settings.dateFormat,
    defaultDeckView: settings.defaultDeckView,
    heatmapMetric: settings.heatmapMetric,
  });

  const { handleSave, saveState } = useSettingSave(async () => {
    const { language, ...display } = draft;
    dispatch(updateSettings(display)); // apply on Save, not on toggle
    i18n.changeLanguage(language ?? systemLanguage());
    if (!profile?.id) return;
    if (isDemoUserId(profile.id)) {
      dispatch(
        updateLocalProfile({
          date_format: draft.dateFormat,
          default_deck_view: draft.defaultDeckView,
          heatmap_metric: draft.heatmapMetric,
          language,
        }),
      );
      return;
    }

    const { error } = await supabase.rpc("update_user_display_settings", {
      p_user_id: profile.id,
      p_date_format: draft.dateFormat,
      p_default_deck_view: draft.defaultDeckView,
      p_heatmap_metric: draft.heatmapMetric,
    });
    if (error) throw error;
    const { error: langError } = await supabase
      .from("profiles")
      .update({ language }) // null = follow the system language
      .eq("id", profile.id);
    if (langError) throw langError;
    dispatch(
      updateLocalProfile({
        date_format: draft.dateFormat,
        default_deck_view: draft.defaultDeckView,
        heatmap_metric: draft.heatmapMetric,
        language,
      }),
    );
  });

  return (
    <SettingCard
      icon={faLayerGroup}
      title={t("settings.display.title")}
      activeTheme={activeTheme}
      onSave={handleSave}
      saveState={saveState}
      isMobile={isMobile}
      isSettings={true}
    >
      {/* UI language: null = system language */}
      <div>
        <div className="font-semibold mb-2 text-sm md:text-base">
          <FontAwesomeIcon icon={faGlobe} className="mr-2" />
          {t("settings.display.language")}
        </div>
        <div
          className={`p-1 rounded-xl ${activeTheme.background.canvas} flex flex-wrap gap-1`}
        >
          {[
            { code: null, name: t("settings.display.systemLanguage") },
            ...SUPPORTED_LANGUAGES,
          ].map(({ code, name }) => (
            <SegmentButton
              key={code ?? "system"}
              active={draft.language === code}
              onClick={() => set("language", code)}
              activeTheme={activeTheme}
            >
              {name}
            </SegmentButton>
          ))}
        </div>
      </div>

      {/* Week start */}
      <div>
        <div className="font-semibold mb-2 text-sm md:text-base ">
          <FontAwesomeIcon icon={faCalendarDays} className="mr-2" />
          {t("settings.display.weekStart")}
        </div>
        <div
          className={`p-1 rounded-xl ${activeTheme.background.canvas} flex flex-wrap gap-1`}
        >
          <SegmentButton
            active={draft.dateFormat === "monday"}
            onClick={() => set("dateFormat", "monday")}
            activeTheme={activeTheme}
          >
            {t("settings.display.monday")}
          </SegmentButton>
          <SegmentButton
            active={draft.dateFormat === "sunday"}
            onClick={() => set("dateFormat", "sunday")}
            activeTheme={activeTheme}
          >
            {t("settings.display.sunday")}
          </SegmentButton>
        </div>
      </div>

      {/* Default deck view */}
      <div>
        <div className="font-semibold mb-2 text-sm md:text-base">
          <FontAwesomeIcon icon={faRotate} className="mr-2" />
          {t("settings.display.deckView")}
        </div>
        <div
          className={`p-1 rounded-xl ${activeTheme.background.canvas} flex flex-wrap gap-1`}
        >
          <SegmentButton
            active={draft.defaultDeckView === "large"}
            onClick={() => set("defaultDeckView", "large")}
            activeTheme={activeTheme}
          >
            {t("settings.display.largeCard")}
          </SegmentButton>
          <SegmentButton
            active={draft.defaultDeckView === "compact"}
            onClick={() => set("defaultDeckView", "compact")}
            activeTheme={activeTheme}
          >
            {t("settings.display.compactList")}
          </SegmentButton>
        </div>
      </div>

      {/* Heatmap metric */}
      {/* <div>
        <div className="font-semibold mb-2">
          <FontAwesomeIcon icon={faChartSimple} className="mr-2" />
          Heatmap
        </div>
        <div
          className={`p-1 rounded-xl ${activeTheme.background.canvas} flex flex-wrap gap-1`}
        >
          <SegmentButton
            active={draft.heatmapMetric === "consistency"}
            onClick={() => set("heatmapMetric", "consistency")}
            activeTheme={activeTheme}
          >
            Consistency
          </SegmentButton>
          <SegmentButton
            active={draft.heatmapMetric === "studied"}
            onClick={() => set("heatmapMetric", "studied")}
            activeTheme={activeTheme}
          >
            Cards studied
          </SegmentButton>
          <SegmentButton
            active={draft.heatmapMetric === "learned"}
            onClick={() => set("heatmapMetric", "learned")}
            activeTheme={activeTheme}
          >
            Cards learned
          </SegmentButton>
        </div>
        <p className={`${activeTheme.text.muted} text-xs mt-3`}>
          Consistency is the default — fluency is won by showing up daily, not
          by chasing big sessions.
        </p>
      </div> */}
    </SettingCard>
  );
}
