import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { SegmentButton } from "../SettingsTemplates";
import { SettingCard } from "../../General/ui/SettingCard";
import { updateSettings } from "../../../slices/settingsSlice";
import { updateLocalProfile } from "../../../slices/userSlice";
import { supabase } from "../../../utils/supabaseClient";
import { useSettingSave } from "../hooks/useSettingsSave";
import { isDemoUserId } from "../../../utils/demoMode";
import { LANGUAGES, useT } from "../../../i18n";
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
  const t = useT();
  const set = (key, value) => dispatch(updateSettings({ [key]: value }));

  const { handleSave, saveState } = useSettingSave(async () => {
    if (!profile?.id) return;
    if (isDemoUserId(profile.id)) {
      dispatch(
        updateLocalProfile({
          date_format: settings.dateFormat,
          default_deck_view: settings.defaultDeckView,
          heatmap_metric: settings.heatmapMetric,
        }),
      );
      return;
    }

    const { error } = await supabase.rpc("update_user_display_settings", {
      p_user_id: profile.id,
      p_date_format: settings.dateFormat,
      p_default_deck_view: settings.defaultDeckView,
      p_heatmap_metric: settings.heatmapMetric,
    });
    if (error) throw error;
    dispatch(
      updateSettings({
        dateFormat: settings.dateFormat,
        defaultDeckView: settings.defaultDeckView,
        heatmapMetric: settings.heatmapMetric,
      }),
    );
    dispatch(
      updateLocalProfile({
        date_format: settings.dateFormat,
        default_deck_view: settings.defaultDeckView,
        heatmap_metric: settings.heatmapMetric,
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
      {/* UI language — applies immediately, stored on this device only */}
      <div>
        <div className="font-semibold mb-2 text-sm md:text-base">
          <FontAwesomeIcon icon={faGlobe} className="mr-2" />
          {t("settings.display.language")}
        </div>
        <div
          className={`p-1 rounded-xl ${activeTheme.background.canvas} flex gap-1`}
        >
          {Object.entries(LANGUAGES).map(([code, { label }]) => (
            <SegmentButton
              key={code}
              active={settings.uiLanguage === code}
              onClick={() => set("uiLanguage", code)}
              activeTheme={activeTheme}
            >
              {label}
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
          className={`p-1 rounded-xl ${activeTheme.background.canvas} flex gap-1`}
        >
          <SegmentButton
            active={settings.dateFormat === "monday"}
            onClick={() => set("dateFormat", "monday")}
            activeTheme={activeTheme}
          >
            {t("settings.display.monday")}
          </SegmentButton>
          <SegmentButton
            active={settings.dateFormat === "sunday"}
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
          className={`p-1 rounded-xl ${activeTheme.background.canvas} flex gap-1`}
        >
          <SegmentButton
            active={settings.defaultDeckView === "large"}
            onClick={() => set("defaultDeckView", "large")}
            activeTheme={activeTheme}
          >
            {t("settings.display.largeCard")}
          </SegmentButton>
          <SegmentButton
            active={settings.defaultDeckView === "compact"}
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
          className={`p-1 rounded-xl ${activeTheme.background.canvas} flex gap-1`}
        >
          <SegmentButton
            active={settings.heatmapMetric === "consistency"}
            onClick={() => set("heatmapMetric", "consistency")}
            activeTheme={activeTheme}
          >
            Consistency
          </SegmentButton>
          <SegmentButton
            active={settings.heatmapMetric === "studied"}
            onClick={() => set("heatmapMetric", "studied")}
            activeTheme={activeTheme}
          >
            Cards studied
          </SegmentButton>
          <SegmentButton
            active={settings.heatmapMetric === "learned"}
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
