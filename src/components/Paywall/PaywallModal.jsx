// src/components/PaywallModal.jsx
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import PlansModal from "./PlansModal";

export default function PaywallModal({
  isOpen,
  onClose,
  onUpgrade,
  title,
  description,
  badgeText,
  activeTheme,
  features,
}) {
  const { t } = useTranslation();
  const [showPlans, setShowPlans] = useState(false);
  if (!isOpen) return null;

  if (showPlans) {
    return createPortal(
      <div onClick={(e) => e.stopPropagation()}>
        <PlansModal
          activeTheme={activeTheme}
          isOpenOverride
          onCloseOverride={() => {
            setShowPlans(false);
            onClose();
          }}
        />
      </div>,
      document.body,
    );
  }

  const rawFeatures =
    features ?? t("paywall.defaultFeatures", { returnObjects: true });

  const featureList = Array.isArray(rawFeatures)
    ? rawFeatures
    : rawFeatures && typeof rawFeatures === "object"
    ? Object.values(rawFeatures)
    : [];

  const handleClose = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    onClose();
  };

  const handleUpgradeClick = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (onUpgrade) onUpgrade();
    else setShowPlans(true);
  };

  return createPortal(
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`${activeTheme.background.card} ${activeTheme.border.secondary} border rounded-2xl p-6 max-w-md w-full shadow-2xl relative`}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label={t("common.close")}
          className={`absolute top-4 right-4 ${activeTheme.text.muted} ${activeTheme.link.hoverText} transition-colors`}
        >
          ✕
        </button>

        {/* Badge */}
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${activeTheme.text.warning} bg-amber-500/10 mb-4`}
        >
          ✨ {badgeText || t("paywall.badge")}
        </div>

        {/* Title */}
        <h3
          className={`text-xl font-bold ${activeTheme.text.primary} mb-2 pr-6`}
        >
          {title || t("paywall.title")}
        </h3>

        {/* Description */}
        <p
          className={`${activeTheme.text.secondary} text-sm leading-relaxed mb-6`}
        >
          {description || t("paywall.description")}
        </p>

        {/* Feature List Box */}
        <div
          className={`${
            activeTheme.background.secondary || activeTheme.background.light
          } border ${
            activeTheme.border.muted
          } rounded-xl p-4 mb-6 space-y-2.5 text-xs ${
            activeTheme.text.secondary
          }`}
        >
          {featureList.map((f, idx) => (
            <div
              key={`${String(f)}-${idx}`}
              className="flex items-center gap-2"
            >
              <span className={`${activeTheme.text.ok} font-bold`}>✓</span>
              <span>{String(f)}</span>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleUpgradeClick}
            className={`w-full py-3 px-4 ${activeTheme.button.primary} ${activeTheme.text.activeButton} font-semibold rounded-xl transition-all shadow-md hover:shadow-lg text-sm`}
          >
            {t("paywall.upgrade")}
          </button>
          <button
            type="button"
            onClick={handleClose}
            className={`w-full py-2.5 px-4 bg-transparent ${activeTheme.text.muted} ${activeTheme.link.hoverText} font-medium text-xs transition-colors`}
          >
            {t("paywall.later")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
