# Graph Report - revu-app  (2026-12-26)

## Corpus Check
- 262 files · ~194,264 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 841 nodes · 2177 edges · 50 communities (44 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 95 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `db951d94`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- activitySlice.js
- settingsSlice.js
- selectActiveTheme
- dependencies
- constants.js
- FlipCard.jsx
- SettingsPage.jsx
- settingsSlice.js
- userSlice.js
- CompactVariant.jsx
- ImportView.jsx
- index.js
- DeckDetails.jsx
- Learn More
- manifest.json
- cardMastery.js
- xp.js
- seed.js
- activitySlice.js
- Onbo.jsx
- userProgress.js
- README.md
- capacitor.config.ts
- activitySlice.js
- devDependencies
- index.ts
- index.ts
- index.ts
- README.md
- index.js
- useImportLogic.js
- ActivityPage.jsx
- App.js
- deckSlice.js
- index.ts
- CardGridSection.jsx
- index.ts
- store.js
- useUpgradeToPro.js
- settingsSlice.js
- ImportPublicDeck.test.js

## God Nodes (most connected - your core abstractions)
1. `supabase` - 46 edges
2. `selectUserProfile()` - 35 edges
3. `isDemoUserId()` - 35 edges
4. `selectActiveTheme()` - 27 edges
5. `useStudySession()` - 26 edges
6. `selectIsProUser()` - 20 edges
7. `getTodayISO()` - 19 edges
8. `App()` - 18 edges
9. `selectDecks()` - 18 edges
10. `selectSettings()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `TourModal()` --references--> `react`  [EXTRACTED]
  src/components/General/ui/TourModal.jsx → package.json
- `AvatarPick()` --references--> `react`  [EXTRACTED]
  src/components/Settings/components/AvatarPick.jsx → package.json
- `useImportLogic()` --references--> `xlsx`  [EXTRACTED]
  src/components/Import/hooks/useImportLogic.js → package.json
- `BrowseDecksView()` --indirect_call--> `deck()`  [INFERRED]
  src/components/Import/views/BrowseDecksView.jsx → src/components/Activity/views/ActivityPage.test.js
- `SpotlightTourModal()` --references--> `@capacitor/app`  [EXTRACTED]
  src/components/General/ui/SpotlightTourModal.jsx → package.json

## Import Cycles
- None detected.

## Communities (50 total, 6 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.06
Nodes (50): CardEdit(), CardInfo(), getCardStrengthLabel(), useCardDetails(), CardDetails(), AddCardMenu(), CardGridSection(), DeckStatsSection() (+42 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.10
Nodes (24): LockedInsights(), AvatarDisplay(), SettingCard(), PaywallModal(), slot, theme, AccountSection(), AvatarPick() (+16 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+31 more)

### Community 4 - "constants.js"
Cohesion: 0.06
Nodes (47): xlsx, INITIAL_FIELDS, DeckCardItem(), DEFAULT_COUNTS, useDeckLogic(), FormField(), inputCls(), selectCls() (+39 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.08
Nodes (35): NotFound404(), AnswerInput(), CardRenderer(), CharacterCard(), FlipCard(), ContinueButton(), ListenButton(), buttons (+27 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.15
Nodes (13): resetAllUserState(), store, AuthContext, AuthProvider(), clearUserLocalStorage(), deriveBaseUsername(), ensureProfileExists(), mockDispatch (+5 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.10
Nodes (21): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+13 more)

### Community 8 - "userSlice.js"
Cohesion: 0.12
Nodes (17): generateCalendarGrid(), Heatmap(), activitySlice, initialState, selectActiveDaysCount, selectActivityByDate(), selectActivityDays(), selectActivityLoadError (+9 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.11
Nodes (25): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS (+17 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.09
Nodes (23): XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), FinalStep(), Step0(), Step1(), Step2() (+15 more)

### Community 11 - "index.js"
Cohesion: 0.13
Nodes (25): ImportPublicDeck(), loadCards(), PlansModal(), SubscriptionSection(), SubscriptionExpiryView(), PLAN, PLAN_IDS, plans (+17 more)

### Community 12 - "DeckDetails.jsx"
Cohesion: 0.24
Nodes (11): t(), Dashboard(), DeckCard(), useListController(), DeckListView(), pageItems(), Pagination(), Header() (+3 more)

### Community 13 - "Learn More"
Cohesion: 0.12
Nodes (16): Columns, Columns, Columns, Columns, Columns, Columns, Columns, Columns (+8 more)

### Community 14 - "manifest.json"
Cohesion: 0.25
Nodes (7): background_color, display, icons, name, short_name, start_url, theme_color

### Community 15 - "cardMastery.js"
Cohesion: 0.14
Nodes (13): Advanced Configuration, Analyzing the Bundle Size, Available Scripts, Code Splitting, Deployment, Getting Started with Create React App, Learn More, Making a Progressive Web App (+5 more)

### Community 16 - "xp.js"
Cohesion: 0.22
Nodes (8): browserslist, development, production, eslintConfig, extends, name, private, version

### Community 18 - "seed.js"
Cohesion: 0.40
Nodes (5): scripts, build, eject, start, test

### Community 19 - "activitySlice.js"
Cohesion: 0.12
Nodes (21): StatsLoader(), RATING_VALUE, REVIEW_PHASE, selectFilteredCardsForDeck, shuffleArray(), useStudySession(), fetchDailyActivity, selectTodayActivity (+13 more)

### Community 30 - "README.md"
Cohesion: 0.08
Nodes (26): ColumnChart(), LearningInsights(), RateRow(), RATINGS, ActivityPage(), deck(), now, LanguageSwitcher() (+18 more)

### Community 32 - "activitySlice.js"
Cohesion: 0.23
Nodes (15): react, LoadingSpinner(), ImportView(), Navbar(), NavItem(), SettingsView(), SessionMode(), StudySession() (+7 more)

### Community 33 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, autoprefixer, @capacitor/assets, dotenv, @testing-library/jest-dom

### Community 35 - "index.ts"
Cohesion: 0.38
Nodes (5): billingFromSubscription(), getPeriodEnd(), safeToISOString(), stripe, supabaseAdmin

### Community 36 - "index.ts"
Cohesion: 0.50
Nodes (3): corsHeaders, stripe, supabaseAdmin

### Community 39 - "useImportLogic.js"
Cohesion: 0.39
Nodes (5): BrowseDecksView(), cleanQuery(), getDeckAction(), community, official

### Community 40 - "ActivityPage.jsx"
Cohesion: 0.29
Nodes (4): themes, initialThemeId, themeSlice, themesMap

### Community 41 - "App.js"
Cohesion: 0.19
Nodes (11): App(), ScrollToTop(), LoginPage(), useLogin(), useAuthContext(), useAppBoot(), useBackButton(), useDeckLiveSync() (+3 more)

### Community 42 - "deckSlice.js"
Cohesion: 0.15
Nodes (15): useActivityAnalytics(), formatDuration(), compareDeckRecency(), deckSlice, initialState, normalizeDeck(), orderDecksByPriority(), selectTotalDueCards() (+7 more)

### Community 43 - "index.ts"
Cohesion: 0.33
Nodes (3): admin, CORS, stripe

### Community 44 - "CardGridSection.jsx"
Cohesion: 0.14
Nodes (10): StatCard(), selectGlobalStreakState, selectIsStreakLoading, selectStreakError, selectStreakStatus, streakSlice, baseProgress, demoProfile (+2 more)

### Community 45 - "index.ts"
Cohesion: 0.40
Nodes (3): admin, CORS, options

### Community 46 - "store.js"
Cohesion: 0.27
Nodes (9): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, dateKey(), getPersistableSettings(), addDaysToDateKey(), getLocalDateKey(), getTodayISO() (+1 more)

### Community 47 - "useUpgradeToPro.js"
Cohesion: 0.33
Nodes (10): SettingsPage(), PURCHASABLE, useUpgradeToPro(), ensureConfigured(), getNativePrices(), isCancelled(), isNativeBilling(), PACKAGE_IDS (+2 more)

### Community 48 - "settingsSlice.js"
Cohesion: 0.22
Nodes (8): defaultSettings, initialState, loadPersistedSettings(), persistedSettingKeys, persistedSettings, settingsPersistKeys, settingsSlice, isDemoModeEnabled()

### Community 49 - "ImportPublicDeck.test.js"
Cohesion: 0.32
Nodes (7): button(), click(), mockSession, mockSlot, mockTheme, open(), getCurrentBillingMonth()

## Knowledge Gaps
- **179 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+174 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `activitySlice.js`, `constants.js`, `settingsSlice.js`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Why does `react` connect `activitySlice.js` to `selectActiveTheme`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Why does `supabase` connect `constants.js` to `activitySlice.js`, `settingsSlice.js`, `selectActiveTheme`, `FlipCard.jsx`, `SettingsPage.jsx`, `useImportLogic.js`, `userSlice.js`, `CompactVariant.jsx`, `deckSlice.js`, `index.js`, `CardGridSection.jsx`, `useUpgradeToPro.js`, `ImportPublicDeck.test.js`, `activitySlice.js`, `README.md`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Are the 17 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 17 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _180 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `settingsSlice.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05570745044429255 - nodes in this community are weakly interconnected._