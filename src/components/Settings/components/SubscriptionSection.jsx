import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  fetchUserProfile,
  selectExpiryStatus,
} from "../../../slices/userSlice";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCrown, faGaugeHigh } from "@fortawesome/free-solid-svg-icons";
import {
  getRemainingImports,
  hasUnlimitedImports,
  normalizeSubscription,
} from "../../../utils/plans";
import { SettingCard } from "../../General/ui/SettingCard";
import WithdrawSection from "./WithdrawSection";
import { isDemoUserId } from "../../../utils/demoMode";
import PlansModal from "../../Paywall/PlansModal";
import { useUpgradeToPro } from "../../../hooks/useUpgradeToPro";
import { PLAN } from "../../../data/plans";
import { useTranslation } from "react-i18next";
import { expiryCopy } from "../../../utils/plans";

export function SubscriptionSection({ profile, activeTheme, isMobile }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { t } = useTranslation();
  // /settings?plan=pro&cycle=annual opens the plans list
  const [searchParams, setSearchParams] = useSearchParams();
  const isLinked = searchParams.has("plan");
  const closePlans = () => {
    setIsModalOpen(false);
    if (isLinked) setSearchParams({}, { replace: true });
  };
  const subscription = normalizeSubscription(profile);
  const remainingImports = getRemainingImports(profile);
  const billing = expiryCopy(useSelector(selectExpiryStatus), t);
  const { openBillingPortal, isWebSubOnAndroid, status } = useUpgradeToPro();
  const isWarning = ["expired", "past_due", "canceling"].includes(billing.state);

  const dispatch = useDispatch();

  useEffect(() => {
    // Check if user just returned from successful Stripe redirect
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("checkout") !== "success" || !profile?.id) return;
    // The Stripe webhook can land after the redirect, so look more than once.
    const timers = [0, 3000, 8000].map((ms) =>
      setTimeout(() => dispatch(fetchUserProfile(profile.id)), ms),
    );
    return () => timers.forEach(clearTimeout);
  }, [dispatch, profile?.id]);

  return (
    <>
      <SettingCard
        icon={faCrown}
        title={t("settings.plan.title")}
        activeTheme={activeTheme}
        onSave={() => setIsModalOpen(true)}
        saveState="idle"
        saveLabel={t("settings.plan.viewPlans")}
        isMobile={isMobile}
        isSettings={true}
      >
        <div className="space-y-4 text-left">
          <div>
            <p
              className={`text-[10px] font-black uppercase tracking-widest ${activeTheme.text.muted}`}
            >
              {t("settings.plan.current")}
            </p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span
                className={`text-lg font-extrabold ${activeTheme.text.primary}`}
              >
                {t(`plans.${subscription.plan.id}.name`, subscription.plan.name)}
              </span>
              {billing.label && (
                <span
                  className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    activeTheme.text.activeButton
                  } ${
                    isWarning
                      ? activeTheme.background.danger
                      : activeTheme.background.accent2
                  }`}
                >
                  {billing.label}
                </span>
              )}
            </div>
            {billing.detail && (
              <p className={`mt-1 text-xs ${activeTheme.text.secondary}`}>
                {billing.detail}
              </p>
            )}
            {subscription.planId === PLAN.PRO &&
              billing.state !== "canceling" &&
              (isWebSubOnAndroid ? (
                <p className={`mt-1 text-xs ${activeTheme.text.secondary}`}>
                  {t("plans.modal.boughtOnWeb")}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={openBillingPortal}
                  disabled={status === "redirecting"}
                  className={`mt-2 text-sm font-semibold underline ${activeTheme.text.secondary}`}
                >
                  {t("settings.plan.cancel")}
                </button>
              ))}
            {status === "error" && (
              <p role="alert" className={`mt-1 text-xs ${activeTheme.text.danger}`}>
                {t("plans.modal.checkoutError")}
              </p>
            )}
          </div>

          {!isDemoUserId(profile?.id) && (
            <WithdrawSection profile={profile} activeTheme={activeTheme} />
          )}

          <div
            className={`rounded-lg border ${activeTheme.border.card} ${activeTheme.background.canvas} p-3`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <FontAwesomeIcon
                  icon={faGaugeHigh}
                  className={`${activeTheme.text.muted} shrink-0`}
                />
                <span
                  className={`text-sm font-semibold ${activeTheme.text.primary}`}
                >
                  {t("settings.plan.monthlyImports")}
                </span>
              </div>
              <span className={`text-sm font-bold ${activeTheme.text.primary}`}>
                {hasUnlimitedImports(subscription.plan)
                  ? t("settings.plan.unlimited")
                  : t("settings.plan.left", { count: remainingImports })}
              </span>
            </div>
            {!hasUnlimitedImports(subscription.plan) && (
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-500/20">
                <div
                  className={`h-full rounded-full ${activeTheme.background.accent1}`}
                  style={{
                    width: `${Math.min(
                      100,
                      (subscription.importedCardsThisMonth /
                        subscription.plan.importLimit) *
                        100,
                    )}%`,
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </SettingCard>

      <PlansModal
        isOpenOverride={isModalOpen || isLinked}
        onCloseOverride={closePlans}
        initialCycle={searchParams.get("cycle") ?? undefined}
        activeTheme={activeTheme}
      />
    </>
  );
}
