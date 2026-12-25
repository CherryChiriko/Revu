# Graph Report - revu-app  (2026-12-23)

## Corpus Check
- 241 files · ~180,414 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 755 nodes · 1940 edges · 43 communities (36 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 88 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fa7029b2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- activitySlice.js
- settingsSlice.js
- deckSlice.js
- dependencies
- constants.js
- FlipCard.jsx
- SettingsPage.jsx
- settingsSlice.js
- userSlice.js
- CompactVariant.jsx
- ImportView.jsx
- index.js
- CardInfo.jsx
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
- devDependencies
- index.ts
- index.ts
- index.ts
- README.md
- index.js
- selectActiveTheme
- store.js
- format.js
- progressSlice.js

## God Nodes (most connected - your core abstractions)
1. `supabase` - 39 edges
2. `isDemoUserId()` - 33 edges
3. `selectUserProfile()` - 31 edges
4. `selectActiveTheme()` - 27 edges
5. `useStudySession()` - 25 edges
6. `selectDecks()` - 19 edges
7. `getTodayISO()` - 19 edges
8. `App()` - 18 edges
9. `selectSettings()` - 17 edges
10. `inputCls()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `TourModal()` --references--> `react`  [EXTRACTED]
  src/components/General/ui/TourModal.jsx → package.json
- `NavItem()` --references--> `react`  [EXTRACTED]
  src/components/Navbar/NavItem.jsx → package.json
- `StudySession()` --references--> `react`  [EXTRACTED]
  src/components/Study/views/StudySession.jsx → package.json
- `useImportLogic()` --references--> `xlsx`  [EXTRACTED]
  src/components/Import/hooks/useImportLogic.js → package.json
- `SpotlightTourModal()` --references--> `@capacitor/app`  [EXTRACTED]
  src/components/General/ui/SpotlightTourModal.jsx → package.json

## Import Cycles
- None detected.

## Communities (43 total, 7 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.22
Nodes (8): defaultSettings, initialState, loadPersistedSettings(), persistedSettingKeys, persistedSettings, settingsPersistKeys, settingsSlice, isDemoModeEnabled()

### Community 2 - "deckSlice.js"
Cohesion: 0.09
Nodes (30): REVIEW_PHASE, selectFilteredCardsForDeck, selectWeakCards(), shuffleArray(), useStudySession(), cardSlice, fetchCards, fetchMoreCards (+22 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (37): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+29 more)

### Community 4 - "constants.js"
Cohesion: 0.06
Nodes (53): CardEdit(), useCardDetails(), CardDetails(), AddCardMenu(), SharedDeckNotice(), INITIAL_FIELDS, useAddCard(), useBulkCardActions() (+45 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.05
Nodes (44): NotFound404(), CardInfo(), getCardStrengthLabel(), CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile() (+36 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.08
Nodes (40): themes, useActivityAnalytics(), ActivityPage(), Dashboard(), StatCard(), useListController(), DeckListView(), pageItems() (+32 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.11
Nodes (19): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+11 more)

### Community 8 - "userSlice.js"
Cohesion: 0.10
Nodes (24): react, AvatarDisplay(), SettingCard(), PaywallModal(), slot, theme, AccountSection(), AvatarPick() (+16 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.08
Nodes (33): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS (+25 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.08
Nodes (27): xlsx, XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), useImportLogic(), FinalStep(), Step0() (+19 more)

### Community 11 - "index.js"
Cohesion: 0.11
Nodes (32): ImportPublicDeck(), PlansModal(), SubscriptionSection(), SettingsPage(), SubscriptionExpiryView(), PLAN, PLAN_IDS, plans (+24 more)

### Community 12 - "CardInfo.jsx"
Cohesion: 0.20
Nodes (13): resetAllUserState(), clearUserLocalStorage(), deriveBaseUsername(), ensureProfileExists(), useAuth(), baseProgress, demoActivityRows, demoDecks (+5 more)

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
Cohesion: 0.14
Nodes (10): activitySlice, initialState, selectActivityByDate(), selectActivityLoadError, selectCharacterSessionsToday, selectHeatmapData, selectIsActivityLoading, selectSortedActivityDays (+2 more)

### Community 30 - "README.md"
Cohesion: 0.33
Nodes (10): useLearningAnalytics(), analyticsSlice, fetchAnalyticsData, selectAnalyticsError(), selectAnalyticsState(), selectAnalyticsSummary, selectCharacterAccuracyList, selectIsAnalyticsLoading() (+2 more)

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
Cohesion: 0.10
Nodes (22): App(), store, ScrollToTop(), LanguageSwitcher(), LoadingSpinner(), LoginPage(), useLogin(), AuthContext (+14 more)

### Community 40 - "store.js"
Cohesion: 0.27
Nodes (9): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, dateKey(), getPersistableSettings(), addDaysToDateKey(), getLocalDateKey(), getTodayISO() (+1 more)

### Community 41 - "format.js"
Cohesion: 0.29
Nodes (9): generateCalendarGrid(), Heatmap(), formatDate(), formatDateKey(), formatDuration(), formatPercent(), selectActivityDays(), selectDailyGoal() (+1 more)

## Knowledge Gaps
- **158 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+153 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `userSlice.js`, `ImportView.jsx`, `settingsSlice.js`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Why does `react` connect `userSlice.js` to `dependencies`, `SettingsPage.jsx`, `settingsSlice.js`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `useImportLogic()` connect `ImportView.jsx` to `constants.js`, `SettingsPage.jsx`, `userSlice.js`, `CompactVariant.jsx`, `index.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 15 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 15 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _159 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `deckSlice.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09175377468060394 - nodes in this community are weakly interconnected._