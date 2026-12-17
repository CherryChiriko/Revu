import React, { useState } from "react";
import { useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLock } from "@fortawesome/free-solid-svg-icons";
import { selectIsProUser } from "../../../slices/userSlice";
import { useUpgradeToPro } from "../../../hooks/useUpgradeToPro";
import PaywallModal from "../../Paywall/PaywallModal";
import { SettingCard } from "../../General/ui/SettingCard";
import { setTheme } from "../../../slices/themeSlice";
import { persistUserTheme } from "../hooks/useSettings";
import { faPalette } from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";

export function ThemeSection({
  activeTheme,
  allThemes,
  currentThemeName,
  dispatch,
  isMobile,
  userId, // Pass user ID (e.g. profile?.id) here
}) {
  const isPro = useSelector(selectIsProUser);
  const { startCheckout } = useUpgradeToPro();
  const [showPaywall, setShowPaywall] = useState(false);
  const { t } = useTranslation();

  const handleThemeSelect = (themeId) => {
    if (themeId === currentThemeName) return;
    if (allThemes[themeId]?.pro && !isPro) return setShowPaywall(true);

    // 1. Instant optimistic update in Redux + localStorage
    dispatch(setTheme(themeId));

    // 2. Persist to Supabase DB in the background
    if (userId) {
      persistUserTheme(userId, themeId);
    }
  };

  return (
    <SettingCard
      icon={faPalette}
      title={t("settings.theme.title")}
      activeTheme={activeTheme}
      isMobile={isMobile}
    >
      <div className="grid grid-cols-2 gap-3">
        {Object.values(allThemes).map((theme) => (
          <button
            key={theme.id}
            type="button"
            onClick={() => handleThemeSelect(theme.id)}
            className={`text-left rounded-xl p-3 border transition-all ${
              currentThemeName === theme.id
                ? `focus:outline-none focus:ring-2 ${activeTheme.ring.focus}`
                : activeTheme.border.card
            } ${activeTheme.background.canvas}`}
          >
            <div className="flex gap-1 mb-3">
              {theme.gradients.colors.slice(1, 5).map((color) => (
                <span
                  key={color}
                  className="h-7 flex-1 rounded-md"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <span className="font-semibold">
              {t(`themes.${theme.id}`, theme.name)}
              {theme.pro && !isPro && (
                <FontAwesomeIcon
                  icon={faLock}
                  className={`ml-1.5 text-[10px] ${activeTheme.text.muted}`}
                  aria-label={t("common.pro")}
                />
              )}
            </span>
          </button>
        ))}
      </div>
      <PaywallModal
        isOpen={showPaywall}
        onClose={() => setShowPaywall(false)}
        onUpgrade={() => startCheckout("pro", "monthly")}
        activeTheme={activeTheme}
        title={t("settings.theme.paywallTitle")}
        description={t("settings.theme.paywallDescription")}
        features={t("settings.theme.paywallFeatures", { returnObjects: true })}
      />
    </SettingCard>
  );
}
