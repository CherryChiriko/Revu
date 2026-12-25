# Graph Report - revu-app  (2026-12-25)

## Corpus Check
- 251 files · ~187,677 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 798 nodes · 2084 edges · 52 communities (43 shown, 9 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 94 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7b516fca`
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
- useCharacter.js
- devDependencies
- index.ts
- index.ts
- index.ts
- README.md
- index.js
- selectActiveTheme
- ActivityPage.jsx
- BrowseDecksView.jsx
- CardInfo.jsx
- srs.js
- CardGridSection.jsx
- store.js
- selectUserProfile
- useUpgradeToPro.js
- ActivityPage.test.js
- ImportPublicDeck.test.js
- progressSlice.js
- StatsLoader.jsx

## God Nodes (most connected - your core abstractions)
1. `supabase` - 43 edges
2. `selectUserProfile()` - 33 edges
3. `isDemoUserId()` - 33 edges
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
- `NavItem()` --references--> `react`  [EXTRACTED]
  src/components/Navbar/NavItem.jsx → package.json
- `StudySession()` --references--> `react`  [EXTRACTED]
  src/components/Study/views/StudySession.jsx → package.json
- `useImportLogic()` --references--> `xlsx`  [EXTRACTED]
  src/components/Import/hooks/useImportLogic.js → package.json
- `LearningInsights()` --indirect_call--> `recallRate()`  [INFERRED]
  src/components/Activity/components/LearningInsights.jsx → src/slices/analyticsSlice.js

## Import Cycles
- None detected.

## Communities (52 total, 9 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.19
Nodes (16): RATING_VALUE, REVIEW_PHASE, selectFilteredCardsForDeck, shuffleArray(), useStudySession(), selectTodayActivity, fetchCards, selectCardsStatus() (+8 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.21
Nodes (8): themes, Navbar(), NavItem(), navigationItems, initialThemeId, selectActiveTheme(), themeSlice, themesMap

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+31 more)

### Community 4 - "constants.js"
Cohesion: 0.05
Nodes (52): CardEdit(), AddCardMenu(), SharedDeckNotice(), INITIAL_FIELDS, useAddCard(), DeckCard(), DeckCardItem(), DEFAULT_COUNTS (+44 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.10
Nodes (26): NotFound404(), AnswerInput(), CardRenderer(), CharacterCard(), FlipCard(), ContinueButton(), buttons, RatingButtons() (+18 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.08
Nodes (26): App(), store, ScrollToTop(), LanguageSwitcher(), LoadingSpinner(), LoginPage(), useLogin(), AuthContext (+18 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.12
Nodes (18): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+10 more)

### Community 8 - "userSlice.js"
Cohesion: 0.07
Nodes (42): react, resetAllUserState(), LockedInsights(), AvatarDisplay(), SettingCard(), AccountSection(), AvatarPick(), AvatarSection() (+34 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.08
Nodes (31): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS, DeckActions() (+23 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.08
Nodes (27): xlsx, XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), useImportLogic(), FinalStep(), Step0() (+19 more)

### Community 11 - "index.js"
Cohesion: 0.16
Nodes (20): ImportPublicDeck(), loadCards(), SubscriptionSection(), SubscriptionExpiryView(), PLAN, PLAN_IDS, plans, pro (+12 more)

### Community 12 - "DeckDetails.jsx"
Cohesion: 0.27
Nodes (13): useCardDetails(), CardDetails(), useBulkCardActions(), useDeckDetails(), DeckDetails(), DeckDelete(), ConfirmationDialog(), fetchDailyActivity (+5 more)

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
Cohesion: 0.20
Nodes (8): selectDeckStatsCache(), selectDeckStreakById(), selectGlobalMaxStreak, selectIsStreakLoading, selectStreakError, selectStreakStatus, streakSlice, demoStreakRows

### Community 30 - "README.md"
Cohesion: 0.14
Nodes (13): useCharacter(), useLearningAnalytics(), analyticsSlice, fetchAnalyticsData, initialState, recallRate(), selectAnalyticsState(), selectRecallSummary (+5 more)

### Community 32 - "useCharacter.js"
Cohesion: 0.25
Nodes (12): useActivityAnalytics(), Dashboard(), StatCard(), formatDuration(), selectActiveDaysCount, selectTotalActivity, selectTotalDueCards(), selectTotalFamiliarCards() (+4 more)

### Community 33 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, autoprefixer, @capacitor/assets, dotenv, @testing-library/jest-dom

### Community 35 - "index.ts"
Cohesion: 0.38
Nodes (5): billingFromSubscription(), getPeriodEnd(), safeToISOString(), stripe, supabaseAdmin

### Community 36 - "index.ts"
Cohesion: 0.50
Nodes (3): corsHeaders, stripe, supabaseAdmin

### Community 39 - "selectActiveTheme"
Cohesion: 0.14
Nodes (15): generateCalendarGrid(), Heatmap(), activitySlice, dateKey(), initialState, selectActivityByDate(), selectActivityDays(), selectActivityLoadError (+7 more)

### Community 40 - "ActivityPage.jsx"
Cohesion: 0.34
Nodes (9): ColumnChart(), LearningInsights(), RateRow(), RATINGS, ActivityPage(), formatDateKey(), formatNumber(), formatPercent() (+1 more)

### Community 41 - "BrowseDecksView.jsx"
Cohesion: 0.22
Nodes (9): deck(), pageItems(), Pagination(), Header(), BrowseDecksView(), cleanQuery(), getDeckAction(), community (+1 more)

### Community 42 - "CardInfo.jsx"
Cohesion: 0.22
Nodes (10): CardInfo(), getCardStrengthLabel(), getMasteryProgress(), getMasteryStage(), getMasterySummary(), MASTERY_STAGES, MASTERY_THRESHOLDS, STAGE_DESCRIPTIONS (+2 more)

### Community 43 - "srs.js"
Cohesion: 0.24
Nodes (11): selectWeakCards(), cardDifficulty(), clamp(), computeReview(), easeToDifficulty(), fromLegacy(), knownProgress(), RATINGS (+3 more)

### Community 44 - "CardGridSection.jsx"
Cohesion: 0.23
Nodes (7): CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile(), CardTile(), EmptyTile()

### Community 45 - "store.js"
Cohesion: 0.31
Nodes (8): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, getPersistableSettings(), addDaysToDateKey(), getLocalDateKey(), getTodayISO(), getRecentDays()

### Community 46 - "selectUserProfile"
Cohesion: 0.36
Nodes (8): useListController(), DeckListView(), PlansModal(), formatPrice(), selectDecks(), selectDefaultDeckView(), selectSubscription(), selectUserProfile()

### Community 47 - "useUpgradeToPro.js"
Cohesion: 0.38
Nodes (9): PURCHASABLE, useUpgradeToPro(), ensureConfigured(), getNativePrices(), isCancelled(), isNativeBilling(), PACKAGE_IDS, purchaseNative() (+1 more)

### Community 49 - "ImportPublicDeck.test.js"
Cohesion: 0.32
Nodes (7): button(), click(), mockSession, mockSlot, mockTheme, open(), getCurrentBillingMonth()

## Knowledge Gaps
- **166 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+161 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `userSlice.js`, `ImportView.jsx`, `settingsSlice.js`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._
- **Why does `react` connect `userSlice.js` to `CompactVariant.jsx`, `selectActiveTheme`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Why does `supabase` connect `constants.js` to `settingsSlice.js`, `FlipCard.jsx`, `SettingsPage.jsx`, `selectActiveTheme`, `userSlice.js`, `CompactVariant.jsx`, `ImportView.jsx`, `BrowseDecksView.jsx`, `DeckDetails.jsx`, `index.js`, `useUpgradeToPro.js`, `ActivityPage.test.js`, `ImportPublicDeck.test.js`, `progressSlice.js`, `StatsLoader.jsx`, `activitySlice.js`, `README.md`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Are the 16 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 16 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _167 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._