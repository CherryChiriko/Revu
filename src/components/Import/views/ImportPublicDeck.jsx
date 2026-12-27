// /import/deck/:deckId — preview of a marketplace deck, opened from the app's and the website's
// marketplace and from "add more cards" in deck details. The user picks the cards to add
// (import_deck RPC); cards they already have are hidden, so next month they see what is left.
// Character decks can also be imported as standard cards (?as=standard): that makes the user's own
// copy, separate from the character version.
// Signed-out users log in first; App.js brings them back.
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCircleCheck } from "@fortawesome/free-solid-svg-icons";
import { supabase } from "../../../utils/supabaseClient";
import { setOfficialDeckHidden } from "../../../utils/removeDeck";
import { CHUNK_SIZE } from "../../../utils/constants";
import { fetchDeckCounts, fetchDecks } from "../../../slices/deckSlice";
import { selectActiveTheme } from "../../../slices/themeSlice";
import { fetchUserProfile, selectUserProfile } from "../../../slices/userSlice";
import { useAuthContext } from "../../../context/AuthContext";
import { isDemoSession } from "../../../utils/demoMode";
import { getPlanById, getRemainingImports } from "../../../utils/plans";
import { PLAN } from "../../../data/plans";
import LoadingSpinner from "../../General/ui/LoadingSpinner";
import CardGridSection from "../../DeckDetails/components/sections/CardGridSection";
import PlansModal from "../../Paywall/PlansModal";
import ReportDeckModal from "../components/ReportDeckModal";

const ROWS = 1000; // Supabase returns at most this many rows per request

async function loadCards(deckParams) {
  const cards = [];
  for (;;) {
    const { data, error } = await supabase
      .rpc("public_deck_cards", deckParams)
      .order("pos")
      .range(cards.length, cards.length + ROWS - 1);
    if (error) throw error;
    cards.push(...data.map((c) => ({ ...c, status: c.owned ? "owned" : "new" })));
    if (data.length < ROWS) return cards;
  }
}

export default function ImportPublicDeck() {
  const { deckId } = useParams();
  // In the URL, because the screen is mounted again after an import
  const [searchParams, setSearchParams] = useSearchParams();
  const asStandard = searchParams.get("as") === "standard";
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const activeTheme = useSelector(selectActiveTheme);
  const profile = useSelector(selectUserProfile);
  const { session } = useAuthContext();
  // { step: "checking" | "importing" } | { step: "ready", deck, deckParams, cards, myDeckId } | { step: "error", message }
  const [view, setView] = useState({ step: "checking" });
  const [selected, setSelected] = useState(new Set());
  const [showOwned, setShowOwned] = useState(false);
  const [shown, setShown] = useState(CHUNK_SIZE);
  const [warning, setWarning] = useState(null);
  const [showPlans, setShowPlans] = useState(false);
  const [report, setReport] = useState("none"); // none | open | sent
  const loadedAs = useRef(null); // StrictMode runs effects twice; load each version only once

  const fail = (message) => setView({ step: "error", message });

  // App.js shows its loader until the decks are in, which unmounts this screen and mounts it
  // again: that reloads the cards and shows what is in the library now.
  const reloadDecks = () => {
    const userId = session.user.id;
    dispatch(fetchDecks({ user_id: userId }));
    dispatch(fetchDeckCounts({ user_id: userId }));
  };

  const runImport = async () => {
    setView({ step: "importing" });
    const { error } = await supabase.rpc("import_deck", {
      ...view.deckParams,
      p_card_ids: [...selected],
    });
    if (error) return fail(error.message);
    await dispatch(fetchUserProfile(session.user.id)); // the monthly counter
    reloadDecks();
  };

  const load = async () => {
    if (isDemoSession(session)) return fail(t("import.publicDeck.demo"));

    const { data: deck, error } = await supabase
      .from("decks")
      .select("name, description, language, study_mode, is_official, user_id")
      .eq("id", deckId)
      .eq("is_public", true)
      .maybeSingle();
    if (error) throw error;
    if (!deck) return fail(t("import.publicDeck.notFound"));

    // Your own deck: nothing to import. If you removed it from your profile, put it back.
    if (deck.user_id === session.user.id) {
      if (deck.is_official) await setOfficialDeckHidden(deckId, false);
      reloadDecks();
      return navigate(`/decks/${deckId}`, { replace: true });
    }

    const deckParams = {
      p_deck_id: deckId,
      ...(asStandard && deck.study_mode === "C" && { p_mode: "A" }),
    };
    const [cards, mine] = await Promise.all([
      loadCards(deckParams),
      supabase.rpc("imported_deck_id", deckParams),
    ]);
    if (mine.error) throw mine.error;
    const missing = cards.filter((c) => !c.owned);
    setSelected(
      new Set(missing.slice(0, getRemainingImports(profile)).map((c) => c.card_id)),
    );
    setView({ step: "ready", deck, deckParams, cards, myDeckId: mine.data });
  };

  useEffect(() => {
    if (loadedAs.current === asStandard || !session || !(profile || isDemoSession(session))) return;
    loadedAs.current = asStandard;
    setWarning(null);
    setView({ step: "checking" });
    load().catch((err) => fail(err.message));
  }, [session, profile, deckId, asStandard]); // eslint-disable-line react-hooks/exhaustive-deps

  if (view.step === "checking" || view.step === "importing") {
    return <LoadingSpinner fullScreen label={t(`import.publicDeck.${view.step}`)} />;
  }

  if (view.step === "error") {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-8 text-center min-h-[60vh] max-w-lg mx-auto">
        <h1 className={`text-xl font-bold ${activeTheme.text.primary}`}>
          {t("import.publicDeck.failed")}
        </h1>
        <p className={activeTheme.text.secondary} role="alert">{view.message}</p>
        <button
          onClick={() => navigate("/decks", { replace: true })}
          className={`px-6 py-2 rounded ${activeTheme.text.secondary}`}
        >
          {t("import.publicDeck.toDecks")}
        </button>
      </div>
    );
  }

  const { deck, cards, myDeckId } = view;
  const missing = cards.filter((c) => !c.owned);
  const ownedCount = cards.length - missing.length;
  const inLibrary = Boolean(myDeckId) && missing.length === 0;
  const listed = showOwned ? cards : missing;
  const remaining = getRemainingImports(profile);
  const limit = getPlanById(PLAN.FREE).importLimit;
  const isLimited = missing.length > remaining;
  const tooMany = selected.size > remaining;

  const toggle = (card) => {
    if (card.owned) {
      return setWarning(t("import.publicDeck.alreadyIn", { front: card.front }));
    }
    setWarning(null);
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(card.card_id)) next.add(card.card_id);
      return next;
    });
  };

  const textButton = `text-sm font-semibold underline ${activeTheme.text.secondary}`;

  return (
    <div className={`w-full ${activeTheme.background.app} ${activeTheme.text.primary}`}>
      <div className="max-w-5xl mx-auto px-3 md:px-4 py-4 md:py-6 space-y-4">
        <header className="flex items-start gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label={t("common.goBack")}
            className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center ${activeTheme.text.muted}`}
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-lg" />
          </button>
          <div className="min-w-0 space-y-1 pt-1">
            <h1 dir="auto" className="text-xl md:text-3xl font-extrabold break-words">
              {deck.name}
            </h1>
            {deck.description && (
              <p dir="auto" className={`text-sm break-words ${activeTheme.text.secondary}`}>
                {deck.description}
              </p>
            )}
            <p className={`text-sm ${activeTheme.text.secondary}`}>
              {deck.language && <>{deck.language} · </>}
              {t("import.browse.cardCount", { count: cards.length })}
            </p>
            {!deck.is_official &&
              (report === "sent" ? (
                <p className={`text-sm ${activeTheme.text.secondary}`} role="status">
                  {t("import.report.sent")}
                </p>
              ) : (
                <button type="button" onClick={() => setReport("open")} className={textButton}>
                  {t("import.report.title")}
                </button>
              ))}
          </div>
        </header>

        {deck.study_mode === "C" && (
          <div role="group" aria-labelledby="import-as" className="space-y-2">
            <h2 id="import-as" className="text-sm font-bold">
              {t("import.publicDeck.importAs")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {["asCharacter", "asStandard"].map((option) => {
                const active = (option === "asStandard") === asStandard;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setSearchParams(option === "asStandard" ? { as: "standard" } : {}, {
                        replace: true,
                      })
                    }
                    className={`rounded-xl border-2 p-3 text-left ${activeTheme.background.secondary} ${
                      active ? "border-sky-500" : activeTheme.border.card
                    }`}
                  >
                    <span className="block text-sm font-bold">
                      {t(`import.publicDeck.${option}`)}
                    </span>
                    <span className={`block text-xs ${activeTheme.text.secondary}`}>
                      {t(`import.publicDeck.${option}Hint`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {isLimited && (
          <div
            className={`rounded-xl border p-4 text-sm space-y-2 ${activeTheme.background.secondary} ${activeTheme.border.card} ${activeTheme.text.secondary}`}
          >
            {remaining > 0 ? (
              <>
                <p>
                  {t("import.publicDeck.partialBody", {
                    total: cards.length,
                    limit,
                    count: remaining,
                  })}
                </p>
                <p>{t("import.publicDeck.partialLater")}</p>
              </>
            ) : (
              <>
                <p className="font-semibold">{t("import.publicDeck.noneTitle")}</p>
                <p>{t("import.publicDeck.noneBody", { limit })}</p>
              </>
            )}
            <button type="button" onClick={() => setShowPlans(true)} className={textButton}>
              {t("import.publicDeck.upgrade")}
            </button>
          </div>
        )}

        {ownedCount > 0 && (
          <p className={`text-sm ${activeTheme.text.secondary}`}>
            {t("import.publicDeck.ownedHidden", { count: ownedCount })}{" "}
            <button
              type="button"
              aria-expanded={showOwned}
              onClick={() => setShowOwned(!showOwned)}
              className={textButton}
            >
              {t(`import.publicDeck.${showOwned ? "hideOwned" : "showOwned"}`)}
            </button>
          </p>
        )}

        {missing.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h2 className="text-sm font-bold flex-1">{t("import.publicDeck.choose")}</h2>
            {remaining > 0 && (
              <button
                type="button"
                onClick={() =>
                  setSelected(new Set(missing.slice(0, remaining).map((c) => c.card_id)))
                }
                className={textButton}
              >
                {isLimited
                  ? t("import.publicDeck.selectFirst", { count: remaining })
                  : t("import.publicDeck.selectAll")}
              </button>
            )}
            <button type="button" onClick={() => setSelected(new Set())} className={textButton}>
              {t("import.publicDeck.clear")}
            </button>
          </div>
        )}

        {listed.length > 0 && (
          <CardGridSection
            cards={listed.slice(0, shown)}
            hasMore={shown < listed.length}
            loadedCount={Math.min(shown, listed.length)}
            totalCount={listed.length}
            onLoadMore={() => setShown(shown + CHUNK_SIZE)}
            activeTheme={activeTheme}
            selectionMode
            selectedCardIds={selected}
            onToggleSelect={toggle}
            onLongPressCard={toggle}
          />
        )}

        <div
          className={`sticky bottom-0 z-10 rounded-t-xl border p-3 flex flex-wrap items-center justify-end gap-3 text-sm ${activeTheme.background.secondary} ${activeTheme.border.card}`}
        >
          <p className="flex-1 min-w-[180px]" role="status">
            {inLibrary && !warning && (
              <FontAwesomeIcon icon={faCircleCheck} className={`mr-2 ${activeTheme.text.accent1}`} />
            )}
            {warning ??
              (inLibrary
                ? t("import.publicDeck.inLibrary")
                : tooMany
                  ? t("import.publicDeck.tooMany", { count: remaining })
                  : t("import.publicDeck.selected", { count: selected.size }))}
          </p>
          {myDeckId && (
            <Link
              to={`/decks/${myDeckId}`}
              className={`px-4 py-2 rounded-lg font-semibold border ${activeTheme.border.secondary} ${activeTheme.text.primary}`}
            >
              {t("import.publicDeck.openDeck")}
            </Link>
          )}
          {!inLibrary && (
            <button
              type="button"
              onClick={runImport}
              disabled={selected.size === 0 || tooMany}
              className={`px-4 py-2 rounded-lg font-semibold disabled:opacity-50 ${activeTheme.button.accent2}`}
            >
              {selected.size === cards.length || selected.size === 0
                ? t("import.publicDeck.addDeck")
                : t("import.publicDeck.addSome", { count: selected.size })}
            </button>
          )}
        </div>
      </div>
      <PlansModal
        activeTheme={activeTheme}
        isOpenOverride={showPlans}
        onCloseOverride={() => setShowPlans(false)}
      />
      {report === "open" && (
        <ReportDeckModal
          deckId={deckId}
          publisherId={deck.user_id}
          userId={session.user.id}
          activeTheme={activeTheme}
          onClose={() => setReport("none")}
          onSent={(hidden) =>
            hidden ? navigate("/decks/browse", { replace: true }) : setReport("sent")
          }
        />
      )}
    </div>
  );
}
