import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faLock } from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";
import { SettingCard } from "../../General/ui/SettingCard";
import PaywallModal from "../../Paywall/PaywallModal";

export function LockedInsights({ activeTheme, isMobile, hasCharacterDeck }) {
  const { t } = useTranslation();
  const [showPaywall, setShowPaywall] = useState(false);

  const features = Object.values(
    t("activity.insights.features", { returnObjects: true }),
  );
  if (hasCharacterDeck) features.push(t("activity.insights.characterFeature"));

  return (
    <SettingCard
      icon={faLock}
      title={t("activity.insights.title")}
      activeTheme={activeTheme}
      isMobile={isMobile}
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="space-y-3">
          <p className={`${activeTheme.text.secondary} text-sm`}>
            {t("activity.insights.lockedDescription")}
          </p>
          <ul className="space-y-2 text-sm">
            {features.map((feature) => (
              <li key={feature} className="flex items-baseline gap-2">
                <FontAwesomeIcon
                  icon={faCheck}
                  className={`${activeTheme.text.ok} text-xs`}
                />
                {feature}
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          onClick={() => setShowPaywall(true)}
          className={`shrink-0 px-5 py-3 rounded-xl text-sm font-semibold transition-colors ${activeTheme.button.primary} ${activeTheme.text.activeButton}`}
        >
          {t("paywall.upgrade")}
        </button>
      </div>
      <PaywallModal
        isOpen={showPaywall}
        onClose={() => setShowPaywall(false)}
        activeTheme={activeTheme}
        title={t("activity.insights.paywallTitle")}
        description={t("activity.insights.paywallDescription")}
        features={features}
      />
    </SettingCard>
  );
}
