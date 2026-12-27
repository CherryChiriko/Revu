import React from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";

import { AvatarSection } from "./components/AvatarSection";
import { StudyLimitsSection } from "./components/StudyLimitsSection";
import { ThemeSection } from "./components/ThemeSection";
import { StudyFlowSection } from "./components/StudyFlowSection";
import { DisplaySection } from "./components/DisplaySection";
import { AccountSection } from "./components/AccountSection";
import { SubscriptionSection } from "./components/SubscriptionSection";
import LegalLinks from "../General/ui/LegalLinks";
import { isDemoModeEnabled } from "../../utils/demoMode";

import { SubscriptionExpiryView } from "./views/SubscriptionExpiryView";
import { useUpgradeToPro } from "../../hooks/useUpgradeToPro";

import { useSelector } from "react-redux";
import { selectExpiryStatus } from "../../slices/userSlice";
import { useTranslation } from "react-i18next";

export function SettingsPage({
  profile,
  settings,
  activeTheme,
  allThemes,
  currentThemeName,
  dispatch,
}) {
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const isDemo = isDemoModeEnabled();
  const navigate = useNavigate();
  const { openBillingPortal, isWebSubOnAndroid } = useUpgradeToPro();
  const expiry = useSelector(selectExpiryStatus);

  const handleManageBilling = () => {
    if (expiry.state === "expired" || isWebSubOnAndroid) {
      navigate("/settings?plan=pro"); // opens the plans list: prices, or where to manage it
    } else {
      openBillingPortal();
    }
  };

  return (
    <>
      <SubscriptionExpiryView onManageBilling={handleManageBilling} />
      {/* ── Row 3: Avatar · Account · Theme ────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {!isDemo && (
          <>
            <AccountSection
              profile={profile}
              activeTheme={activeTheme}
              dispatch={dispatch}
              isMobile={isMobile}
            />

            <SubscriptionSection
              profile={profile}
              activeTheme={activeTheme}
              dispatch={dispatch}
              isMobile={isMobile}
            />
            <AvatarSection
              profile={profile}
              settings={settings}
              activeTheme={activeTheme}
              dispatch={dispatch}
              isMobile={isMobile}
            />
          </>
        )}

        <ThemeSection
          activeTheme={activeTheme}
          allThemes={allThemes}
          currentThemeName={currentThemeName}
          dispatch={dispatch}
          isMobile={isMobile}
        />
      </div>

      {/* ── Row 4: Heatmap · Study flow · Display ───────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <StudyLimitsSection
          profile={profile}
          settings={settings}
          activeTheme={activeTheme}
          dispatch={dispatch}
          isMobile={isMobile}
        />
        <StudyFlowSection
          settings={settings}
          activeTheme={activeTheme}
          dispatch={dispatch}
          isMobile={isMobile}
        />
        <DisplaySection
          profile={profile}
          settings={settings}
          activeTheme={activeTheme}
          dispatch={dispatch}
          isMobile={isMobile}
        />
      </div>
      <LegalLinks activeTheme={activeTheme} />
    </>
  );
}

export function SettingsAccountPage({ profile, activeTheme, dispatch }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/settings");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <button
          onClick={handleBack}
          aria-label={t("common.goBack")}
          className={`
                        mt-0.5 px-3 shrink-0 flex items-center justify-center
                        ${activeTheme.text.muted}
                      `}
        >
          <FontAwesomeIcon icon={faArrowLeft} className="text-xs px-2" /> Back
        </button>
      </div>
    </div>
  );
}
