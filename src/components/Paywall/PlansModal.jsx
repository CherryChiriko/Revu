import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { ANNUAL_SAVINGS, plans, PLAN_CURRENCY } from "../../data/plans";
import LegalLinks from "../General/ui/LegalLinks";
import { ModalTemplate } from "../General/ui/ModalTemplate";
import { useUpgradeToPro } from "../../hooks/useUpgradeToPro";
import { useLifetimeSoldOut } from "../../hooks/useLifetimeSoldOut";
import { selectSubscription, selectUserProfile } from "../../slices/userSlice";
import { getNativePrices } from "../../utils/nativeBilling";
import { useTranslation } from "react-i18next";
import { formatPercent, formatPrice } from "../../lib/format";

export default function PlansModal({
  activeTheme,
  isOpenOverride,
  onCloseOverride,
  initialCycle = "annual",
}) {
  const currentPlanId = useSelector((s) => selectSubscription(s).planId);
  const [billingCycle, setBillingCycle] = useState(
    initialCycle === "monthly" ? "monthly" : "annual",
  );
  const { t } = useTranslation();
  const {
    startCheckout,
    openBillingPortal,
    restorePurchases,
    status,
    isNativeBilling,
    isWebSubOnAndroid,
  } = useUpgradeToPro();

  // Control visibility via passed prop (default to false if omitted)
  const isOpen = isOpenOverride ?? false;
  const isSoldOut = useLifetimeSoldOut(isOpen);
  const listedPlans = plans.filter(
    ({ id }) => id !== "lifetime" || !isSoldOut || currentPlanId === "lifetime",
  );

  // Android: Play prices by "plan:cycle"; {} while loading or if the store can't be reached.
  const userId = useSelector(selectUserProfile)?.id;
  const [storePrices, setStorePrices] = useState({});
  useEffect(() => {
    if (!isOpen || !isNativeBilling || !userId) return;
    getNativePrices(userId)
      .then(setStorePrices)
      .catch((err) => console.error("Loading Play prices failed:", err));
  }, [isOpen, isNativeBilling, userId]);

  const handleClose = () => {
    onCloseOverride?.();
  };

  const handleSelectPlan = (planId) => {
    // 1. Managing Free / Downgrades -> Billing Portal
    if (planId === "free") {
      if (currentPlanId !== "free") openBillingPortal();
      return;
    }

    // 2. Already Subscribed & selecting a non-lifetime plan -> Billing Portal (to update subscription)
    if (currentPlanId !== "free" && planId !== "lifetime") {
      openBillingPortal();
    } else {
      // 3. New Checkout (from free, or buying lifetime)
      startCheckout(planId, billingCycle);
    }
  };

  if (!isOpen) return null;

  return (
    <ModalTemplate
      isOpen={isOpen}
      onClose={handleClose}
      title={t("plans.modal.title")}
      subtitle={t("plans.modal.subtitle")}
      activeTheme={activeTheme}
      maxWidth="max-w-5xl"
    >
      <div className="space-y-5">
        {/* Billing Toggle */}
        <div
          className={`inline-flex rounded-lg border ${activeTheme.border.card} ${activeTheme.background.canvas} p-1`}
        >
          {["monthly", "annual"].map((cycle) => (
            <button
              key={cycle}
              type="button"
              onClick={() => setBillingCycle(cycle)}
              className={`rounded-md px-3 py-1.5 text-sm font-bold transition-colors ${
                billingCycle === cycle
                  ? activeTheme.button.accent2
                  : activeTheme.text.secondary
              }`}
            >
              {t(`plans.modal.${cycle}`)}
              {cycle === "annual" && !isNativeBilling && (
                <span className="ml-1.5 text-xs opacity-80">
                  {t("plans.modal.save", {
                    percent: formatPercent(ANNUAL_SAVINGS),
                  })}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Plan Cards Grid */}
        <div
          className={`grid grid-cols-1 gap-4 ${
            listedPlans.length < 3 ? "lg:grid-cols-2" : "lg:grid-cols-3"
          }`}
        >
          {listedPlans.map((plan) => {
            const isCurrent = currentPlanId === plan.id;
            const isFree = plan.id === "free";
            const storePrice =
              storePrices[
                plan.id === "lifetime" ? plan.id : `${plan.id}:${billingCycle}`
              ];
            const isPriceMissing = isNativeBilling && !isFree && !storePrice;
            const price = !isNativeBilling
              ? formatPrice(
                  billingCycle === "annual"
                    ? plan.priceAnnual
                    : plan.priceMonthly,
                  PLAN_CURRENCY,
                )
              : isFree
              ? t("plans.free.name")
              : storePrice;

            const periodLabel =
              plan.id === "lifetime"
                ? t("plans.modal.oneTime")
                : billingCycle === "annual"
                ? t("plans.modal.perYear")
                : t("plans.modal.perMonth");

            return (
              <article
                key={plan.id}
                className={`rounded-lg border p-4 flex flex-col gap-4 ${
                  plan.highlighted
                    ? `border-2 ${activeTheme.border.accent}`
                    : activeTheme.border.card
                } ${activeTheme.background.canvas}`}
              >
                <div className="mt-2 min-h-16">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <h3
                      className={`text-xl font-extrabold ${activeTheme.text.primary}`}
                    >
                      {t(`plans.${plan.id}.name`)}
                    </h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${activeTheme.text.secondary} ${activeTheme.background.track}`}
                    >
                      {t(`plans.${plan.id}.badge`)}
                    </span>
                  </div>
                  <p className={`text-xs ${activeTheme.text.secondary}`}>
                    {t(`plans.${plan.id}.description`)}
                  </p>
                </div>

                <div>
                  {isPriceMissing ? (
                    <span className={`text-sm ${activeTheme.text.muted}`}>
                      {t("plans.modal.priceUnavailable")}
                    </span>
                  ) : (
                    <>
                      <span
                        className={`text-3xl font-black ${activeTheme.text.primary}`}
                      >
                        {price}
                      </span>
                      {!isFree && (
                        <span className={`text-sm ${activeTheme.text.muted}`}>
                          {" "}
                          {periodLabel}
                        </span>
                      )}
                    </>
                  )}
                  {plan.id === "pro" &&
                    billingCycle === "annual" &&
                    !isNativeBilling && (
                      <p className={`text-xs ${activeTheme.text.muted}`}>
                        {t("plans.modal.equivalent", {
                          price: formatPrice(
                            plan.priceAnnual / 12,
                            PLAN_CURRENCY,
                          ),
                        })}
                      </p>
                    )}
                </div>

                <ul className="space-y-2 text-sm flex-1">
                  {plan.features.map(({ key, count }) => (
                    <li key={key} className="flex items-start gap-2">
                      <FontAwesomeIcon
                        icon={faCheck}
                        className={`mt-0.5 shrink-0 ${activeTheme.text.ok}`}
                      />
                      <span className={activeTheme.text.secondary}>
                        {t(`plans.${plan.id}.features.${key}`, { count })}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan.id)}
                  disabled={
                    status === "redirecting" ||
                    isCurrent ||
                    isPriceMissing ||
                    isWebSubOnAndroid ||
                    currentPlanId === "lifetime"
                  }
                  className={`w-full rounded-lg px-4 py-2.5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    isCurrent
                      ? activeTheme.button.disabled
                      : activeTheme.button[plan.ctaVariant] ||
                        activeTheme.button.primary
                  }`}
                >
                  {status === "redirecting"
                    ? t("plans.modal.redirecting")
                    : isCurrent
                    ? t("settings.plan.current")
                    : t(`plans.${plan.id}.cta`)}
                </button>
              </article>
            );
          })}
        </div>

        <p className={`text-xs ${activeTheme.text.muted}`}>
          {t(
            isWebSubOnAndroid
              ? "plans.modal.boughtOnWeb"
              : isNativeBilling
              ? "plans.modal.renewalPlay"
              : "plans.modal.renewal",
          )}
        </p>
        <LegalLinks activeTheme={activeTheme} />

        {isNativeBilling && (
          <button
            type="button"
            onClick={restorePurchases}
            className={`text-sm font-bold underline ${activeTheme.text.secondary}`}
          >
            {t("plans.modal.restore")}
          </button>
        )}

        {status === "error" && (
          <p className={`text-sm font-bold ${activeTheme.text.danger}`}>
            {t("plans.modal.checkoutError")}
          </p>
        )}
      </div>
    </ModalTemplate>
  );
}
