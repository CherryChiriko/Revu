// /import/deck/:deckId — opened from the website's deck marketplace and from the "add more
// cards" button of a shared deck. Adds a public deck to the signed-in user's account
// (import_deck RPC) and opens it. When the free plan's monthly limit allows only part of the
// deck, it says so and asks first. Signed-out users log in first; App.js brings them back.
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { supabase } from "../../../utils/supabaseClient";
import { setOfficialDeckHidden } from "../../../utils/removeDeck";
import { fetchDeckCounts, fetchDecks } from "../../../slices/deckSlice";
import { selectActiveTheme } from "../../../slices/themeSlice";
import { fetchUserProfile, selectUserProfile } from "../../../slices/userSlice";
import { useAuthContext } from "../../../context/AuthContext";
import { isDemoSession } from "../../../utils/demoMode";
import { getPlanById, getRemainingImports } from "../../../utils/plans";
import { PLAN } from "../../../data/plans";
import LoadingSpinner from "../../General/ui/LoadingSpinner";
import PlansModal from "../../Paywall/PlansModal";

export default function ImportPublicDeck() {
  const { deckId } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const activeTheme = useSelector(selectActiveTheme);
  const profile = useSelector(selectUserProfile);
  const { session } = useAuthContext();
  // { step: "checking" | "importing" } | { step: "confirm", ... } | { step: "error", message }
  const [view, setView] = useState({ step: "checking" });
  const [showPlans, setShowPlans] = useState(false);
  const started = useRef(false); // StrictMode runs effects twice; import only once

  const fail = (message) => setView({ step: "error", message });
  const open = (id) => navigate(`/decks/${id}`, { replace: true });

  const runImport = async () => {
    setView({ step: "importing" });
    const { data: id, error } = await supabase.rpc("import_deck", { p_deck_id: deckId });
    if (error) return fail(error.message);
    reloadAndOpen(id);
  };

  const reloadAndOpen = (id) => {
    const userId = session.user.id;
    // Reload decks, counts and the limit counter. App.js shows its loader until the decks are
    // in, which unmounts this screen, so go to the deck now rather than after the reload.
    dispatch(fetchDecks({ user_id: userId }));
    dispatch(fetchDeckCounts({ user_id: userId }));
    dispatch(fetchUserProfile(userId));
    open(id);
  };

  const check = async () => {
    if (isDemoSession(session)) return fail(t("import.publicDeck.demo"));

    const [source, mine] = await Promise.all([
      supabase
        .from("decks")
        .select("name, cards_count, is_official, user_id")
        .eq("id", deckId)
        .eq("is_public", true)
        .maybeSingle(),
      supabase
        .from("decks")
        .select("id, cards_count, is_linked")
        .eq("user_id", session.user.id)
        .eq("source_deck_id", deckId),
    ]);
    if (source.error || mine.error) return fail((source.error ?? mine.error).message);
    if (!source.data) return fail(t("import.publicDeck.notFound"));

    const { name, cards_count: total, is_official: official } = source.data;
    // Your own deck: nothing to import. If you removed it from your profile, put it back.
    if (source.data.user_id === session.user.id) {
      if (official) await setOfficialDeckHidden(deckId, false);
      return reloadAndOpen(deckId);
    }
    const existing = official ? mine.data.find((d) => d.is_linked) : mine.data[0];
    const missing = official ? total - (existing?.cards_count ?? 0) : total;
    if (existing && (!official || missing <= 0)) return open(existing.id);

    const remaining = getRemainingImports(profile);
    if (missing <= remaining) return runImport();
    if (!official && remaining > 0) {
      return fail(t("import.publicDeck.tooBig", { total, count: remaining }));
    }
    setView({ step: "confirm", name, total, remaining });
  };

  useEffect(() => {
    if (started.current || !session || !(profile || isDemoSession(session))) return;
    started.current = true;
    check().catch((err) => fail(err.message));
  }, [session, profile, deckId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (view.step === "checking" || view.step === "importing") {
    return <LoadingSpinner fullScreen label={t(`import.publicDeck.${view.step}`)} />;
  }

  const limit = getPlanById(PLAN.FREE).importLimit;
  const isConfirm = view.step === "confirm";
  const canAdd = isConfirm && view.remaining > 0;

  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8 text-center min-h-[60vh] max-w-lg mx-auto">
      <h1 className={`text-xl font-bold ${activeTheme.text.primary}`}>
        {!isConfirm
          ? t("import.publicDeck.failed")
          : canAdd
            ? t("import.publicDeck.partialTitle", { name: view.name })
            : t("import.publicDeck.noneTitle")}
      </h1>

      {!isConfirm && (
        <p className={activeTheme.text.secondary} role="alert">{view.message}</p>
      )}
      {canAdd && (
        <>
          <p className={activeTheme.text.secondary}>
            {t("import.publicDeck.partialBody", {
              total: view.total,
              limit,
              count: view.remaining,
            })}
          </p>
          <p className={activeTheme.text.secondary}>{t("import.publicDeck.partialLater")}</p>
        </>
      )}
      {isConfirm && !canAdd && (
        <p className={activeTheme.text.secondary}>{t("import.publicDeck.noneBody", { limit })}</p>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {canAdd && (
          <button
            onClick={runImport}
            className={`px-6 py-2 rounded font-semibold ${activeTheme.button.accent2}`}
          >
            {t("import.publicDeck.addSome", { count: view.remaining })}
          </button>
        )}
        {isConfirm && (
          <button
            onClick={() => setShowPlans(true)}
            className={`px-6 py-2 rounded font-semibold border ${activeTheme.border.secondary} ${activeTheme.text.primary}`}
          >
            {t("import.publicDeck.upgrade")}
          </button>
        )}
        <button
          onClick={() => navigate("/decks", { replace: true })}
          className={`px-6 py-2 rounded ${activeTheme.text.secondary}`}
        >
          {t("import.publicDeck.toDecks")}
        </button>
      </div>
      <PlansModal
        activeTheme={activeTheme}
        isOpenOverride={showPlans}
        onCloseOverride={() => setShowPlans(false)}
      />
    </div>
  );
}
