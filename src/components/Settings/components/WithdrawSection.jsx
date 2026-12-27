import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { useAuthContext } from "../../../context/AuthContext";
import { fetchUserProfile } from "../../../slices/userSlice";
import { supabase } from "../../../utils/supabaseClient";
import { FormField, inputCls } from "../../General/ui/FormField";
import { ModalTemplate } from "../../General/ui/ModalTemplate";

// EU buyers can withdraw from a web purchase for 14 days. The rules fix the order: a button, then
// name, contract and email, then a second button, then an emailed receipt (withdraw-purchase function).
export default function WithdrawSection({ profile, activeTheme }) {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const { session } = useAuthContext();
  const [purchases, setPurchases] = useState([]);
  const [selected, setSelected] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(session?.user?.email ?? "");
  const [status, setStatus] = useState("idle"); // idle | sending | error | done

  useEffect(() => {
    supabase
      .from("web_purchases")
      .select("id, plan_id, purchased_at, withdraw_until, withdrawn_at")
      .is("acknowledged_at", null)
      .then(({ data, error }) => {
        if (error) return console.error("[Withdraw] loading failed:", error);
        // A withdrawal that stopped halfway stays listed, so it can be finished
        setPurchases(
          data.filter((p) => p.withdrawn_at || new Date(p.withdraw_until) > new Date()),
        );
      });
  }, [profile?.id, profile?.plan_id]);

  const describe = (purchase) =>
    t("withdraw.contract", {
      plan: t(`plans.${purchase.plan_id}.name`),
      date: new Intl.DateTimeFormat(i18n.language, { dateStyle: "long" }).format(
        new Date(purchase.purchased_at),
      ),
    });

  const send = async (e) => {
    e.preventDefault();
    setStatus("sending");
    const { error } = await supabase.functions.invoke("withdraw-purchase", {
      body: { purchaseId: selected.id, name, email, lang: i18n.language?.slice(0, 2) },
    });
    if (error) {
      console.error("[Withdraw] failed:", error);
      return setStatus("error");
    }
    setPurchases((prev) => prev.filter((p) => p.id !== selected.id));
    setStatus("done");
  };

  const close = () => {
    if (status === "done") dispatch(fetchUserProfile(profile.id)); // back on Free
    setSelected(null);
    setStatus("idle");
  };

  return (
    <>
      {purchases.map((purchase) => (
        <div key={purchase.id} className={`text-xs ${activeTheme.text.secondary}`}>
          <p>{describe(purchase)}</p>
          <button
            type="button"
            onClick={() => setSelected(purchase)}
            className="mt-1 text-sm font-semibold underline"
          >
            {t("withdraw.button")}
          </button>
        </div>
      ))}

      {selected && (
        <ModalTemplate
          isOpen
          onClose={close}
          title={t("withdraw.title")}
          subtitle={describe(selected)}
          activeTheme={activeTheme}
        >
          {status === "done" ? (
            <p role="status" className={`text-sm ${activeTheme.text.primary}`}>
              {t("withdraw.done", { email })}
            </p>
          ) : (
            <form onSubmit={send} className="space-y-4">
              <p className={`text-sm ${activeTheme.text.secondary}`}>{t("withdraw.explain")}</p>
              <FormField label={t("withdraw.name")} htmlFor="withdraw-name" activeTheme={activeTheme}>
                <input
                  id="withdraw-name"
                  required
                  maxLength={200}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls(activeTheme)}
                />
              </FormField>
              <FormField
                label={t("withdraw.email")}
                htmlFor="withdraw-email"
                activeTheme={activeTheme}
              >
                <input
                  id="withdraw-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls(activeTheme)}
                />
              </FormField>
              {status === "error" && (
                <p role="alert" className={`text-sm ${activeTheme.text.danger}`}>
                  {t("withdraw.failed")}
                </p>
              )}
              <button
                type="submit"
                disabled={status === "sending"}
                className={`w-full py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 ${activeTheme.button.danger}`}
              >
                {t("withdraw.confirm")}
              </button>
            </form>
          )}
        </ModalTemplate>
      )}
    </>
  );
}
