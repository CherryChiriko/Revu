// src/pages/DeckListView.jsx (or appropriate path)
import { useRef, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { selectActiveTheme } from "../../../slices/themeSlice";
import useListController from "../hooks/useListController";
import DeckCard from "../components/DeckCard";
import PlansModal from "../../Paywall/PlansModal"; // 👈 Import PlansModal
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faUpload,
  faThLarge,
  faList,
  faCircleQuestion,
  faPlus,
  faChevronDown,
  faSliders,
} from "@fortawesome/free-solid-svg-icons";
import Header from "../../General/ui/Header";
import { Toast } from "primereact/toast";

import QuickCreateMenu from "../../DeckMenu/views/QuickCreateMenu";
import QuickCreateView from "../../Import/views/QuickCreateView";
import DeckPageTutorial from "../../Tutorial/components/DeckPageTutorial";

import { selectUserProfile, completeTutorial } from "../../../slices/userSlice";
import { useTranslation } from "react-i18next";

export default function DeckListView() {
  const activeTheme = useSelector(selectActiveTheme);
  const controller = useListController();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useRef(null);
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const profile = useSelector(selectUserProfile);

  // ── Page-level Plans Modal State ──
  const [showPlansModal, setShowPlansModal] = useState(false);

  const {
    searchTerm,
    setSearchTerm,
    selectedLanguage,
    setSelectedLanguage,
    sortBy,
    setSortBy,
    currentPage,
    setPage,
    viewMode,
    toggleViewMode,
    uniqueLanguages,
    currentDecks,
    totalPages,
  } = controller;

  // ── Responsive window check ──
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768,
  );

  const [responsivePageSize, setResponsivePageSize] = useState(() =>
    isMobile ? 6 : 12,
  );

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      const next = mobile ? 6 : 12;
      setResponsivePageSize((prev) => (prev !== next ? next : prev));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [responsivePageSize, setPage]);

  const [mode, setMode] = useState(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [highlightedId, setHighlightedId] = useState(
    location.state?.highlightedDeckId || null,
  );
  useEffect(() => {
    if (highlightedId) {
      navigate(location.pathname, { replace: true, state: {} });
      const timer = setTimeout(() => setHighlightedId(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [highlightedId, navigate, location.pathname]);

  // ── Tutorial Refs ──
  const searchRef = useRef(null);
  const sortRef = useRef(null);
  const viewRef = useRef(null);
  const importRef = useRef(null);
  const createRef = useRef(null);
  const helpRef = useRef(null);
  const decksRef = useRef(null);

  const spotlightRefs = {
    search: searchRef,
    sort: sortRef,
    view: isMobile ? { current: null } : viewRef,
    import: importRef,
    create: createRef,
    help: helpRef,
    decks: decksRef,
  };

  const [showSpotlight, setShowSpotlight] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const hasFinishedGeneralTour =
      profile.completed_tutorials?.general === true;
    const hasSeenDashboardTour = profile.completed_tutorials?.decks === true;
    if (hasFinishedGeneralTour && !hasSeenDashboardTour) {
      const timer = setTimeout(() => setShowSpotlight(true), 800);
      return () => clearTimeout(timer);
    }
  }, [profile]);

  const closeSpotlight = () => {
    setShowSpotlight(false);
    dispatch(completeTutorial("decks"));
  };

  const handleManualReplayTour = () => {
    setShowSpotlight(true);
  };

  return (
    <div
      className={`w-full ${activeTheme.background.app} ${activeTheme.text.primary}`}
    >
      <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-4 md:py-6 space-y-4 md:space-y-6">
        <Header
          title={t("decks.list.title")}
          description={t("decks.list.description")}
          activeTheme={activeTheme}
        />

        {/* ── Toolbar ── */}
        <div className="flex flex-col gap-3">
          {/* Row 1: Search + Actions */}
          <div className="flex flex-col md:flex-row gap-3 md:gap-4 z-10 items-stretch">
            {/* Search */}
            <div className="relative flex-1 min-w-0" ref={searchRef}>
              <FontAwesomeIcon
                icon={faSearch}
                className={`h-3 w-3 md:h-4 md:w-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${activeTheme.text.muted}`}
              />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full h-[32px] md:h-[46px] border-1 ${
                  activeTheme.border.secondary
                } ${
                  activeTheme.isDark
                    ? activeTheme.background.canvas
                    : activeTheme.background.secondary
                } ${activeTheme.text.primary} placeholder:${
                  activeTheme.text.muted
                } rounded-xl pl-10 pr-10 md:pr-4 text-sm focus:outline-none focus:ring-2 ${
                  activeTheme.ring.focus
                } transition-all`}
                placeholder={t("decks.list.search")}
                aria-label={t("decks.list.search")}
              />
              <button
                type="button"
                ref={isMobile ? sortRef : null}
                onClick={() => setShowMobileFilters((s) => !s)}
                className={`md:hidden absolute right-4 top-1/2 -translate-y-1/2 transition-colors ${
                  showMobileFilters
                    ? `${activeTheme.background.secondary} ${activeTheme.text.primary}`
                    : `${activeTheme.text.muted} hover:${activeTheme.background.secondary}`
                }`}
                aria-label={t("decks.list.toggleFilters")}
                aria-expanded={showMobileFilters}
              >
                <FontAwesomeIcon
                  icon={faSliders}
                  className="h-3 w-3 md:h-4 md:w-4"
                />
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 md:gap-3 shrink-0">
              <div
                className={`hidden md:inline-flex h-[46px] rounded-xl border-1 ${
                  activeTheme.border.secondary
                } p-1 ${
                  activeTheme.isDark
                    ? activeTheme.background.canvas
                    : activeTheme.background.secondary
                }`}
                ref={viewRef}
              >
                <button
                  onClick={() => toggleViewMode("large")}
                  className={`px-3 rounded-lg transition-all text-sm font-medium flex items-center justify-center ${
                    viewMode === "large"
                      ? `${activeTheme.button.secondary} ${activeTheme.text.primary} shadow-sm`
                      : `${activeTheme.text.secondary} hover:${activeTheme.background.secondary}`
                  }`}
                  title={t("decks.list.largeView")}
                  aria-label={t("decks.list.largeView")}
                >
                  <FontAwesomeIcon icon={faThLarge} className="w-4 h-4" />
                </button>
                <button
                  onClick={() => toggleViewMode("compact")}
                  className={`px-3 rounded-lg transition-all text-sm font-medium flex items-center justify-center ${
                    viewMode === "compact"
                      ? `${activeTheme.button.secondary} ${activeTheme.text.primary} shadow-sm`
                      : `${activeTheme.text.secondary} hover:${activeTheme.background.secondary}`
                  }`}
                  title={t("decks.list.compactView")}
                  aria-label={t("decks.list.compactView")}
                >
                  <FontAwesomeIcon icon={faList} className="w-4 h-4" />
                </button>
              </div>

              <button
                className={`flex items-center gap-2 font-semibold py-2 px-3 rounded-xl text-sm md:text-base transition-all active:scale-98 ${activeTheme.button.accent2}`}
                title={t("decks.list.importDeck")}
                ref={importRef}
                onClick={() => navigate("import")}
              >
                <FontAwesomeIcon icon={faUpload} className="w-4 h-4" />
                <span>{t("decks.list.import")}</span>
              </button>

              <div ref={createRef}>
                <QuickCreateMenu
                  activeTheme={activeTheme}
                  onNewDeck={() => setMode("new")}
                  onCloneDeck={() => setMode("clone")}
                  triggerIcon={faPlus}
                  triggerLabel="Create"
                />
              </div>

              <button
                type="button"
                onClick={handleManualReplayTour}
                title={t("dashboard.tour")}
                aria-label={t("dashboard.tour")}
                className="inline-flex items-center justify-center w-[46px] h-[46px] rounded-xl"
              >
                <FontAwesomeIcon
                  icon={faCircleQuestion}
                  ref={helpRef}
                  className="w-4 h-4"
                />
              </button>
            </div>
          </div>

          {/* Row 2: Filters */}
          <div
            className={`flex flex-wrap items-center gap-2 md:flex ${
              showMobileFilters ? "flex" : "hidden"
            }`}
          >
            <div className="relative">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className={`appearance-none border ${activeTheme.border.secondary} ${activeTheme.background.canvas} ${activeTheme.text.primary} rounded-lg py-1 pl-2 pr-8 md:py-2 md:pl-3 md:pr-9 text-sm focus:outline-none focus:ring-2 ${activeTheme.ring.focus} cursor-pointer`}
              >
                {uniqueLanguages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang === "All Languages" ? t("decks.list.allLanguages") : lang}
                  </option>
                ))}
              </select>
              <FontAwesomeIcon
                icon={faChevronDown}
                className={`h-3 w-3 absolute right-3 top-1/2 -translate-y-1/2 ${activeTheme.text.muted} pointer-events-none`}
              />
            </div>

            <div className="relative" ref={!isMobile ? sortRef : null}>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={`appearance-none border ${activeTheme.border.secondary} ${activeTheme.background.canvas} ${activeTheme.text.primary} rounded-lg py-1 pl-2 pr-8 md:py-2 md:pl-3 md:pr-9 text-sm focus:outline-none focus:ring-2 ${activeTheme.ring.focus} cursor-pointer`}
              >
                <option value="lastStudied-desc">{t("decks.list.sort.lastStudied")}</option>
                <option value="name-asc">{t("decks.list.sort.nameAsc")}</option>
                <option value="name-desc">{t("decks.list.sort.nameDesc")}</option>
                <option value="cardCount-desc">{t("decks.list.sort.mostCards")}</option>
                <option value="cardCount-asc">{t("decks.list.sort.leastCards")}</option>
              </select>
              <FontAwesomeIcon
                icon={faChevronDown}
                className={`h-3 w-3 absolute right-3 top-1/2 -translate-y-1/2 ${activeTheme.text.muted} pointer-events-none`}
              />
            </div>
          </div>
        </div>

        {/* ── Content View Area ── */}
        {currentDecks.length > 0 ? (
          <div>
            <DeckCard
              decks={currentDecks}
              activeTheme={activeTheme}
              variant={viewMode}
              toast={toast}
              highlightedId={highlightedId}
              firstCardRef={decksRef}
              onOpenPlans={() => setShowPlansModal(true)}
            />

            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-4">
                <button
                  onClick={() => setPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className={`inline-flex items-center text-sm font-semibold px-3 py-1.5 rounded-lg border transition-colors disabled:opacity-40 ${activeTheme.border.secondary} ${activeTheme.text.secondary} hover:${activeTheme.background.canvas}`}
                >
                  {t("tour.previous")}
                </button>
                <span className={`${activeTheme.text.secondary} text-sm px-2`}>
                  {t("common.pageOf", { page: currentPage, total: totalPages })}
                </span>
                <button
                  onClick={() => setPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className={`inline-flex items-center text-sm font-semibold px-3 py-1.5 rounded-lg border transition-colors disabled:opacity-40 ${activeTheme.border.secondary} ${activeTheme.text.secondary} hover:${activeTheme.background.canvas}`}
                >
                  {t("tour.next")}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div
            className={`p-6 md:p-8 text-center rounded-xl border-2 border-dashed ${activeTheme.border.secondary} ${activeTheme.background.canvas} mt-4`}
          >
            <p
              className={`text-lg md:text-xl font-bold mb-1 ${activeTheme.text.primary}`}
            >
              {t("decks.list.noneFound")}
            </p>
            {searchTerm ? (
              <>
                <p className={`${activeTheme.text.secondary} text-sm`}>
                  {t("decks.list.noMatch")}
                </p>
                <div className="mt-3">
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedLanguage("All Languages");
                    }}
                    className={`font-semibold ${activeTheme.text.accent1} text-sm hover:underline`}
                  >
                    {t("decks.list.resetFilters")}
                  </button>
                </div>
              </>
            ) : (
              <p className={`${activeTheme.text.secondary} text-sm`}>
                {t("decks.list.getStarted")}
              </p>
            )}
          </div>
        )}

        <Toast ref={toast} position="top-center" />
      </div>

      <QuickCreateView
        activeTheme={activeTheme}
        mode={mode}
        onClose={() => setMode(null)}
      />

      {showSpotlight && (
        <DeckPageTutorial
          activeTheme={activeTheme}
          refs={spotlightRefs}
          onClose={closeSpotlight}
        />
      )}

      {/* ── Global Full-Page Subscription Plans Modal ── */}
      <PlansModal
        activeTheme={activeTheme}
        isOpenOverride={showPlansModal}
        onCloseOverride={() => setShowPlansModal(false)}
      />
    </div>
  );
}
