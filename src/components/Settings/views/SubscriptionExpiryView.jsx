import { useSelector } from "react-redux";
import { selectExpiryStatus } from "../../../slices/userSlice";
import { selectActiveTheme } from "../../../slices/themeSlice";
import { useTranslation } from "react-i18next";
import { expiryCopy } from "../../../utils/plans";

export function SubscriptionExpiryView({ onManageBilling }) {
  const activeTheme = useSelector(selectActiveTheme);
  const { t } = useTranslation();
  const expiry = expiryCopy(useSelector(selectExpiryStatus), t);

  const copy = {
    expired: { cta: t("billing.cta.resubscribe"), tone: activeTheme.background.danger },
    past_due: { cta: t("billing.cta.updatePayment"), tone: activeTheme.background.danger },
    canceling: {
      cta: t("billing.cta.keepPro"),
      tone: activeTheme.background.warning ?? activeTheme.background.danger,
    },
    renewing_soon: { cta: t("billing.cta.manageBilling"), tone: activeTheme.background.accent2 },
  }[expiry.state];

  if (!copy) return null;

  return (
    <div
      className={`rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${copy.tone}`}
    >
      <p className={`text-sm font-semibold ${activeTheme.text.activeButton}`}>
        {expiry.detail}
      </p>
      <button
        onClick={onManageBilling}
        className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-bold ${activeTheme.button.secondary}`}
      >
        {copy.cta}
      </button>
    </div>
  );
}
