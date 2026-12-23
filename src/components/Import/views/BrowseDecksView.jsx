// /decks/browse — the deck marketplace inside the app. It only lists public decks: adding one goes
// through /import/deck/:deckId, which handles duplicates and the free plan's monthly limit.
// The website has its own version (DeckMarketplace.jsx); keep the query in step with it.
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faCircleCheck,
  faLayerGroup,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";
import { supabase } from "../../../utils/supabaseClient";
import { selectActiveTheme } from "../../../slices/themeSlice";
import { selectDecks } from "../../../slices/deckSlice";
import { selectUserProfile } from "../../../slices/userSlice";
import { getPlanById, getRemainingImports } from "../../../utils/plans";
import { getDeckAction } from "../../../utils/publicDecks";
import { PLAN } from "../../../data/plans";
import Header from "../../General/ui/Header";
import Pagination from "../../General/Pagination";

const PAGE_SIZE = 12;
const FREE_LIMIT = getPlanById(PLAN.FREE).importLimit;

// strip characters that have meaning in PostgREST filter syntax
const cleanQuery = (q) => q.trim().replace(/[,()%*\\]/g, "");

export default function BrowseDecksView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const activeTheme = useSelector(selectActiveTheme);
  const profile = useSelector(selectUserProfile);
  const myDecks = useSelector(selectDecks);

  const [decks, setDecks] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [languages, setLanguages] = useState([]);
  const [language, setLanguage] = useState(""); // "" = all
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const request = useRef(0); // ignore answers that arrive after a newer search
  const listRef = useRef(null);
  const pageClicked = useRef(false);

  const load = async () => {
    const id = ++request.current;
    const q = cleanQuery(query);
    let req = supabase
      .from("decks")
      .select("id, name, description, language, cards_count, is_official", {
        count: "exact",
      })
      .eq("is_public", true)
      .order("is_official", { ascending: false })
      .order("name")
      .order("id") // names repeat across users; keeps pages from overlapping
      .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
    if (language) req = req.eq("language", language);
    if (q) req = req.or(`name.ilike.%${q}%,language.ilike.%${q}%`);

    const { data, error, count } = await req;
    if (id !== request.current) return;
    // Decks were removed since the last count and this page no longer exists
    if (error?.code === "PGRST103" && page > 1) return setPage(1);
    if (error) return setStatus("error");

    setDecks(data);
    setPageCount(Math.max(1, Math.ceil(count / PAGE_SIZE)));
    setStatus("ready");
  };

  useEffect(() => {
    const timer = setTimeout(load, query ? 250 : 0);
    return () => clearTimeout(timer);
  }, [query, language, page]); // eslint-disable-line react-hooks/exhaustive-deps

  // All languages, not just those on the current page. If this fails the filter stays hidden.
  useEffect(() => {
    supabase
      .from("decks")
      .select("language")
      .eq("is_public", true)
      .then(({ data }) =>
        setLanguages(
          [...new Set((data ?? []).map((d) => d.language))].filter(Boolean).sort(),
        ),
      );
  }, []);

  // Scroll once the new page is in place, not while the old one is still showing
  useEffect(() => {
    if (!pageClicked.current) return;
    pageClicked.current = false;
    listRef.current?.scrollIntoView({ block: "start" });
  }, [decks]);

  const remaining = getRemainingImports(profile);
  const fieldClass = `border ${activeTheme.border.secondary} ${activeTheme.background.canvas} ${activeTheme.text.primary} rounded-xl py-2.5 text-sm focus:outline-none focus:ring-2 ${activeTheme.ring.focus}`;

  return (
    <div className={`w-full ${activeTheme.background.app} ${activeTheme.text.primary}`}>
      <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-4 md:py-6 space-y-4 md:space-y-6">
        <Header
          title={t("import.browse.title")}
          description={t("import.browse.description")}
          activeTheme={activeTheme}
          layout="row"
          leftElement={
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label={t("common.goBack")}
              className={`w-11 h-11 rounded-full flex items-center justify-center ${activeTheme.text.muted}`}
            >
              <FontAwesomeIcon icon={faArrowLeft} className="text-lg" />
            </button>
          }
        />

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <FontAwesomeIcon
              icon={faSearch}
              className={`h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${activeTheme.text.muted}`}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t("import.browse.search")}
              aria-label={t("import.browse.search")}
              className={`w-full pl-10 pr-4 ${fieldClass}`}
            />
          </div>
          {languages.length > 1 && (
            <select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                setPage(1);
              }}
              aria-label={t("import.browse.filterLabel")}
              className={`px-3 ${fieldClass}`}
            >
              <option value="">{t("decks.list.allLanguages")}</option>
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          )}
        </div>

        {remaining !== Infinity && (
          <p className={`text-sm ${activeTheme.text.secondary}`}>
            {t("import.browse.remaining", { count: remaining })}
          </p>
        )}

        <div ref={listRef} className="scroll-mt-4" aria-live="polite">
          {status === "error" ? (
            <div className={`text-center text-sm py-8 ${activeTheme.text.secondary}`}>
              <p>{t("import.browse.error")}</p>
              <button type="button" onClick={load} className="mt-3 underline font-semibold">
                {t("import.browse.retry")}
              </button>
            </div>
          ) : decks.length === 0 ? (
            <p className={`text-center text-sm py-8 ${activeTheme.text.secondary}`}>
              {t(
                status === "loading"
                  ? "import.browse.loading"
                  : query || language
                    ? "import.browse.empty"
                    : "import.browse.none",
              )}
            </p>
          ) : (
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0 m-0">
              {decks.map((deck) => {
                const action = getDeckAction(deck, myDecks);
                const count = deck.cards_count ?? 0;
                const needsPro =
                  action.type === "add" &&
                  !deck.is_official &&
                  remaining !== Infinity &&
                  count > FREE_LIMIT;
                return (
                  <li
                    key={deck.id}
                    className={`rounded-2xl border p-4 md:p-5 flex flex-col ${activeTheme.border.muted} ${activeTheme.background.secondary}`}
                  >
                    <div
                      className={`flex items-center justify-between gap-3 text-xs ${activeTheme.text.secondary}`}
                    >
                      <span className="font-semibold">{deck.language}</span>
                      <span className="flex items-center gap-1.5">
                        {deck.is_official && (
                          <FontAwesomeIcon
                            icon={faCircleCheck}
                            className={activeTheme.text.accent1}
                          />
                        )}
                        {t(
                          deck.is_official
                            ? "import.browse.official"
                            : "import.browse.community",
                        )}
                      </span>
                    </div>

                    <h2 dir="auto" className="mt-3 text-lg font-bold break-words">
                      {deck.name}
                    </h2>
                    {deck.description && (
                      <p
                        dir="auto"
                        className={`mt-1 text-sm break-words ${activeTheme.text.secondary}`}
                      >
                        {deck.description}
                      </p>
                    )}

                    <div className="mt-auto pt-4">
                      <p className="flex items-center gap-2 text-sm font-semibold">
                        <FontAwesomeIcon
                          icon={faLayerGroup}
                          className={activeTheme.text.accent1}
                        />
                        {t("import.browse.cardCount", { count })}
                      </p>
                      {needsPro && (
                        <p className={`mt-1 text-xs ${activeTheme.text.secondary}`}>
                          {t("import.browse.needsPro", { count: FREE_LIMIT })}
                        </p>
                      )}
                      <Link
                        to={action.to}
                        aria-label={`${t(`import.browse.${action.type}`)} – ${deck.name}`}
                        className={`mt-3 w-full min-h-11 rounded-xl text-sm font-semibold flex items-center justify-center ${
                          action.type === "open"
                            ? `${activeTheme.button.secondary} ${activeTheme.text.primary}`
                            : activeTheme.button.accent2
                        }`}
                      >
                        {t(`import.browse.${action.type}`)}
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {status === "ready" && (
          <Pagination
            page={page}
            total={pageCount}
            onChange={(next) => {
              pageClicked.current = true;
              setPage(next);
            }}
            activeTheme={activeTheme}
          />
        )}
      </div>
    </div>
  );
}
