# Graph Report - revu-app  (2026-12-29)

## Corpus Check
- 283 files · ~202,238 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 900 nodes · 2340 edges · 45 communities (39 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 100 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `844de71a`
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
- index.ts
- CardGridSection.jsx
- index.ts
- store.js

## God Nodes (most connected - your core abstractions)
1. `supabase` - 54 edges
2. `selectUserProfile()` - 41 edges
3. `isDemoUserId()` - 35 edges
4. `selectActiveTheme()` - 27 edges
5. `useStudySession()` - 26 edges
6. `selectIsProUser()` - 22 edges
7. `inputCls()` - 20 edges
8. `getTodayISO()` - 19 edges
9. `selectDecks()` - 18 edges
10. `App()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `TourModal()` --references--> `react`  [EXTRACTED]
  src/components/General/ui/TourModal.jsx → package.json
- `StudySession()` --references--> `react`  [EXTRACTED]
  src/components/Study/views/StudySession.jsx → package.json
- `useImportLogic()` --references--> `xlsx`  [EXTRACTED]
  src/components/Import/hooks/useImportLogic.js → package.json
- `LearningInsights()` --indirect_call--> `recallRate()`  [INFERRED]
  src/components/Activity/components/LearningInsights.jsx → src/slices/analyticsSlice.js
- `BrowseDecksView()` --indirect_call--> `deck()`  [INFERRED]
  src/components/Import/views/BrowseDecksView.jsx → src/components/Activity/views/ActivityPage.test.js

## Import Cycles
- None detected.

## Communities (45 total, 6 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.06
Nodes (45): XPBar(), RATING_VALUE, REVIEW_PHASE, selectFilteredCardsForDeck, selectWeakCards(), shuffleArray(), useStudySession(), selectHasPracticedCharacterToday (+37 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.07
Nodes (41): ColumnChart(), LearningInsights(), RateRow(), RATINGS, LockedInsights(), ActivityPage(), generateCalendarGrid(), Heatmap() (+33 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+31 more)

### Community 4 - "constants.js"
Cohesion: 0.05
Nodes (64): xlsx, CardEdit(), card, save(), useCardDetails(), CardDetails(), Dashboard(), AddCardMenu() (+56 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.05
Nodes (48): NotFound404(), CardInfo(), getCardStrengthLabel(), CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile() (+40 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.21
Nodes (10): useActivityAnalytics(), formatDuration(), compareDeckRecency(), deckSlice, initialState, orderDecksByPriority(), selectTotalDueCards(), selectTotalFamiliarCards() (+2 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.10
Nodes (21): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+13 more)

### Community 8 - "userSlice.js"
Cohesion: 0.14
Nodes (11): activitySlice, initialState, selectActiveDaysCount, selectActivityByDate(), selectActivityDays(), selectActivityLoadError, selectCharacterSessionsToday, selectHeatmapData (+3 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.08
Nodes (36): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS (+28 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.11
Nodes (16): CharacterCanvas(), CharacterDemo(), FinalStep(), Step0(), Step1(), Step2(), Step3(), Step4() (+8 more)

### Community 11 - "index.js"
Cohesion: 0.06
Nodes (49): part, theme, LegalLinks(), ImportPublicDeck(), loadCards(), button(), click(), mockSession (+41 more)

### Community 12 - "DeckDetails.jsx"
Cohesion: 0.20
Nodes (7): admin, CORS, endAndRefund(), Purchase, refund(), SMTP_PORT, stripe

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
Cohesion: 0.22
Nodes (7): baseProgress, demoActivityRows, demoDecks, demoProfile, demoSession, demoStreakRows, now

### Community 30 - "README.md"
Cohesion: 0.10
Nodes (15): deck(), now, t(), useLearningAnalytics(), analyticsSlice, fetchAnalyticsData, initialState, RANGES (+7 more)

### Community 32 - "activitySlice.js"
Cohesion: 0.08
Nodes (25): react, themes, pageItems(), Pagination(), AvatarDisplay(), Header(), BrowseDecksView(), cleanQuery() (+17 more)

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
Cohesion: 0.05
Nodes (44): App(), resetAllUserState(), store, ScrollToTop(), LoadingSpinner(), ReportDeckModal(), part, theme (+36 more)

### Community 40 - "ActivityPage.jsx"
Cohesion: 0.32
Nodes (5): StatCard(), DeckCard(), selectTotalActivity, selectGlobalStreak, selectGlobalStreakState

### Community 43 - "index.ts"
Cohesion: 0.33
Nodes (3): admin, CORS, stripe

### Community 44 - "CardGridSection.jsx"
Cohesion: 0.18
Nodes (10): DeckCardItem(), DEFAULT_COUNTS, useDeckLogic(), selectDeckStatsCache(), selectDeckStreakById(), selectGlobalMaxStreak, selectIsStreakLoading, selectStreakError (+2 more)

### Community 45 - "index.ts"
Cohesion: 0.40
Nodes (3): admin, CORS, options

### Community 46 - "store.js"
Cohesion: 0.27
Nodes (9): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, dateKey(), getPersistableSettings(), addDaysToDateKey(), getLocalDateKey(), getTodayISO() (+1 more)

## Knowledge Gaps
- **193 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+188 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `activitySlice.js`, `constants.js`, `settingsSlice.js`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Why does `supabase` connect `useImportLogic.js` to `activitySlice.js`, `settingsSlice.js`, `selectActiveTheme`, `constants.js`, `FlipCard.jsx`, `SettingsPage.jsx`, `userSlice.js`, `CompactVariant.jsx`, `index.js`, `CardGridSection.jsx`, `README.md`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Why does `react` connect `activitySlice.js` to `CompactVariant.jsx`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 20 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 20 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _194 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `settingsSlice.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05989110707803993 - nodes in this community are weakly interconnected._