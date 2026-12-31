import React, { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Navigate,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { selectActiveTheme, setTheme } from "./slices/themeSlice";
import {
  clearUser,
  fetchUserProfile,
  selectUserProfile,
  selectIsProUser,
  completeTutorial, // 🌟 Updated to use our new single async thunk
} from "./slices/userSlice";
import { selectSettings } from "./slices/settingsSlice";
import {
  clearDecks,
  selectDeckStatus,
  selectDeckError,
} from "./slices/deckSlice";
import { clearCards } from "./slices/cardSlice";
import { clearProgress } from "./slices/progressSlice";
import { clearStreak } from "./slices/streakSlice";
import { resetActivity } from "./slices/activitySlice";
import { hydrateFromProfile } from "./slices/settingsSlice";

import { useAuthContext } from "./context/AuthContext";
import useDeckLiveSync from "./hooks/useDeckLiveSync";
import useGlobalStatsLiveSync from "./hooks/useGlobalStatsLiveSync";
import useAppBoot from "./hooks/useAppBoot";
import { isDemoSession } from "./utils/demoMode";

import Navbar from "./components/Navbar/Navbar";
import Dashboard from "./components/Dashboard/Dashboard";
import DeckListView from "./components/Decks/views/DeckListView";
import DeckDetails from "./components/DeckDetails/views/DeckDetails";
import ImportView from "./components/Import/views/ImportView";
import BrowseDecksView from "./components/Import/views/BrowseDecksView";
import ImportPublicDeck from "./components/Import/views/ImportPublicDeck";
import StudySession from "./components/Study/views/StudySession";
import { SettingsPage } from "./components/Settings/SettingsPage";
import SettingsView from "./components/Settings/views/SettingsView";
import ActivityPage from "./components/Activity/views/ActivityPage";
import LoginPage from "./components/Login/components/LoginPage";
import NotFound404 from "./components/404";

import ScrollToTop from "./components/General/routing/ScrollToTop";
import DecksLoader from "./components/Loaders/DecksLoader";
import StatsLoader from "./components/Loaders/StatsLoader";
import ResetPasswordPage from "./components/Login/components/ResetPasswordPage";
import Tutorial from "./components/Tutorial/components/Tutorial";
import LoadingSpinner from "./components/General/ui/LoadingSpinner";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";

import { useBackButton } from "./hooks/useBackButton";
import { useTranslation } from "react-i18next";
import { systemLanguage } from "./i18n";

// /signup?plan=pro&cycle=annual — the website's plan buttons. Paid plans open the plans list.
const SignupRedirect = () => {
  const { search } = useLocation();
  const plan = new URLSearchParams(search).get("plan");
  const isPaid = plan === "pro" || plan === "lifetime";
  return <Navigate to={isPaid ? `/settings${search}` : "/"} replace />;
};

// ─── Stable route tree ────────────────────────────────────────────────────────
const AppRoutes = ({
  profile,
  settings,
  activeTheme,
  allThemes,
  currentThemeName,
  dispatch,
}) => (
  <Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/decks" element={<DeckListView />} />
    <Route
      path="/decks/import"
      element={<ImportView activeTheme={activeTheme} />}
    />
    <Route path="/decks/browse" element={<BrowseDecksView />} />
    <Route
      path="/decks/:deckId"
      element={<DeckDetails activeTheme={activeTheme} />}
    />
    <Route path="/import/deck/:deckId" element={<ImportPublicDeck />} />
    <Route path="/signup" element={<SignupRedirect />} />
    <Route path="/study" element={<StudySession />} />
    <Route path="/activity" element={<ActivityPage />} />
    <Route path="/settings" element={<SettingsView />}>
      <Route
        index
        element={
          <SettingsPage
            profile={profile}
            settings={settings}
            activeTheme={activeTheme}
            allThemes={allThemes}
            currentThemeName={currentThemeName}
            dispatch={dispatch}
          />
        }
      />
    </Route>
    <Route
      path="/reset-password"
      element={<ResetPasswordPage activeTheme={activeTheme} />}
    />
    <Route path="*" element={<NotFound404 activeTheme={activeTheme} />} />
  </Routes>
);

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation();

  useBackButton();

  const activeTheme = useSelector(selectActiveTheme);
  const profile = useSelector(selectUserProfile);
  const settings = useSelector(selectSettings);
  const allThemes = useSelector((state) => state.theme.allThemes);
  const currentThemeName = useSelector((state) => state.theme.currentThemeName);
  const isPro = useSelector(selectIsProUser);

  // Pro themes fall back to the default once Pro lapses (wait for the profile to load).
  useEffect(() => {
    if (profile && !isPro && allThemes[currentThemeName]?.pro) {
      dispatch(setTheme("dark"));
    }
  }, [profile, isPro, allThemes, currentThemeName, dispatch]);

  // Saved language follows the account; null = keep the system language (detected in i18n.js).
  useEffect(() => {
    if (!profile) return;
    const lang = profile.language ?? systemLanguage();
    if (lang !== i18n.resolvedLanguage) i18n.changeLanguage(lang);
  }, [profile, i18n]);

  const { session, loading: authLoading } = useAuthContext();

  // Signed out: don't keep the language of the last account that used this device.
  useEffect(() => {
    if (authLoading || session) return;
    if (systemLanguage() !== i18n.resolvedLanguage)
      i18n.changeLanguage(systemLanguage());
  }, [session, authLoading, i18n]);

  const demoMode = isDemoSession(session);

  const status = useSelector(selectDeckStatus);
  const error = useSelector(selectDeckError);
  const previousUserIdRef = useRef(null);

  // Links from the website (/import/deck/:id, /signup?plan=…) must survive sign-in. Email login keeps
  // the URL, but Google sign-in returns to the site root, so remember the link and resume it.
  const PENDING_LINK = "revu.pendingImport";
  useEffect(() => {
    if (authLoading) return;
    const here = location.pathname + location.search;
    if (!session && /^\/(import\/deck\/|signup$)/.test(location.pathname)) {
      sessionStorage.setItem(PENDING_LINK, here);
    } else if (session) {
      const pending = sessionStorage.getItem(PENDING_LINK);
      sessionStorage.removeItem(PENDING_LINK);
      if (pending && here !== pending) navigate(pending, { replace: true });
    }
  }, [session, authLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  const publicPaths = ["/reset-password"];
  const isPublicPath = publicPaths.includes(location.pathname);

  useDeckLiveSync(session && status === "succeeded" && !demoMode);
  useGlobalStatsLiveSync(!!session && !demoMode);
  useAppBoot(session);

  useEffect(() => {
    const currentUserId = session?.user?.id || null;

    if (!currentUserId) {
      dispatch(clearUser());
      dispatch(clearDecks());
      dispatch(clearCards());
      dispatch(clearProgress());
      dispatch(clearStreak());
      dispatch(resetActivity());
    } else if (
      previousUserIdRef.current &&
      previousUserIdRef.current !== currentUserId
    ) {
      dispatch(clearUser());
      dispatch(clearDecks());
      dispatch(clearCards());
      dispatch(clearProgress());
      dispatch(clearStreak());
      dispatch(resetActivity());
    }

    if (currentUserId) {
      dispatch(fetchUserProfile(currentUserId));
    }

    previousUserIdRef.current = currentUserId;
  }, [dispatch, session?.user?.id]);

  useEffect(() => {
    if (profile) dispatch(hydrateFromProfile(profile));
  }, [profile, dispatch]);

  useEffect(() => {
    const themeLink = document.getElementById("primereact-theme");
    if (themeLink) {
      themeLink.href = activeTheme.isDark
        ? "/themes/lara-dark-indigo/theme.css"
        : "/themes/lara-light-blue/theme.css";
    }
    document.documentElement.classList.toggle("dark", activeTheme.isDark);
  }, [activeTheme.isDark]);

  // Shared props passed down to routes
  const routeProps = {
    profile,
    settings,
    activeTheme,
    allThemes,
    currentThemeName,
    dispatch,
  };

  if (authLoading) {
    return (
      <div
        className={`${activeTheme.background.app} min-h-screen flex items-center justify-center`}
      >
        <LoadingSpinner label={t("app.checkingSession")} />
      </div>
    );
  }

  if (isPublicPath) {
    return (
      <div
        style={{
          backgroundColor: activeTheme.background.app,
          color: activeTheme.text.primary,
          minHeight: "100vh",
        }}
      >
        <ScrollToTop />
        <AppRoutes {...routeProps} />
      </div>
    );
  }

  if (!session) {
    return <LoginPage activeTheme={activeTheme} />;
  }

  const isSettingsPath = location.pathname.startsWith("/settings");
  const shouldLoadDeckData = !!session && !isSettingsPath;
  const shouldLoadStatsData = !!session;

  if (session && (status === "loading" || status === "idle")) {
    if (isSettingsPath) {
      return (
        <>
          <StatsLoader session={session} authLoading={authLoading} />
          <div
            className={`${activeTheme.background.app} min-h-screen flex flex-col`}
          >
            <Navbar />
            <main>
              <ScrollToTop />
              <AppRoutes {...routeProps} />
            </main>
          </div>
        </>
      );
    }

    return (
      <>
        <DecksLoader session={session} authLoading={authLoading} />
        <StatsLoader session={session} authLoading={authLoading} />
        <div
          className={`${activeTheme.background.app} min-h-screen flex items-center justify-center`}
        >
          <LoadingSpinner fullScreen />
        </div>
      </>
    );
  }

  if (status === "failed") {
    return (
      <div
        className={`${activeTheme.background.app} min-h-screen flex flex-col items-center justify-center`}
      >
        <button
          onClick={() => navigate("/")}
          className={`flex items-center ${activeTheme.text.muted} hover:${activeTheme.text.primary} mb-4`}
        >
          <FontAwesomeIcon icon={faArrowLeft} className="w-5 h-5 mr-2" />
          {t("common.goBack")}
        </button>
        <div
          className={`${activeTheme.text.primary} space-y-4 text-center text-xl`}
        >
          <p>{t("decks.loadError", { error })}</p>
          <button
            onClick={() => window.location.reload()}
            className={`px-6 py-2 rounded ${activeTheme.button.accent2}`}
          >
            {t("common.tryAgain")}
          </button>
        </div>
      </div>
    );
  }

  // 🌟 Check if 'general' key inside JSONB object is missing or false
  const shouldShowGeneralTutorial =
    !!profile && profile.completed_tutorials?.general !== true;

  // 🌟 Clean presentation layer: Dispatches key directly to your thunk
  const handleCloseGeneralTutorial = () => {
    dispatch(completeTutorial("general"));
  };

  return (
    <>
      {shouldLoadDeckData && (
        <DecksLoader session={session} authLoading={authLoading} />
      )}
      {shouldLoadStatsData && (
        <StatsLoader session={session} authLoading={authLoading} />
      )}

      {/* 🌟 FIX: Change minHeight: "100vh" to a fixed flex column layout locked to 100dvh */}
      <div
        className="w-full h-dvh flex flex-col"
        style={{
          backgroundColor: activeTheme.background.app,
          color: activeTheme.text.primary,
        }}
      >
        {/* Navbar takes its natural height (shrink-0) */}
        <Navbar />

        {/* main fills ONLY the remaining space underneath Navbar */}
        <main
          className={`flex-1 min-h-0 w-full overflow-y-auto flex flex-col ${activeTheme.background.app}`}
        >
          <ScrollToTop />
          <AppRoutes {...routeProps} />
        </main>
      </div>

      {shouldShowGeneralTutorial && (
        <Tutorial
          activeTheme={activeTheme}
          onClose={handleCloseGeneralTutorial}
        />
      )}
    </>
  );
}

export default App;
