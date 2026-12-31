# Graph Report - revu-app  (2026-12-30)

## Corpus Check
- 285 files · ~207,323 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 909 nodes · 2365 edges · 47 communities (41 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 100 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f5085bfc`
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
- CardGridSection.jsx
- srs.js
- settingsSlice.js
- index.ts
- index.ts
- useTutorial
- xp.js

## God Nodes (most connected - your core abstractions)
1. `supabase` - 54 edges
2. `selectUserProfile()` - 41 edges
3. `isDemoUserId()` - 37 edges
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
- `AvatarPick()` --references--> `react`  [EXTRACTED]
  src/components/Settings/components/AvatarPick.jsx → package.json
- `useImportLogic()` --references--> `xlsx`  [EXTRACTED]
  src/components/Import/hooks/useImportLogic.js → package.json
- `BrowseDecksView()` --indirect_call--> `deck()`  [INFERRED]
  src/components/Import/views/BrowseDecksView.jsx → src/components/Activity/views/ActivityPage.test.js
- `useListController()` --indirect_call--> `t()`  [INFERRED]
  src/components/Decks/hooks/useListController.js → src/components/Activity/views/ActivityPage.test.js

## Import Cycles
- None detected.

## Communities (47 total, 6 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.17
Nodes (13): generateCalendarGrid(), Heatmap(), selectActivityByDate(), selectActivityDays(), selectHeatmapData, defaultSettings, initialState, persistedSettingKeys (+5 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.05
Nodes (45): LockedInsights(), SettingCard(), PaywallModal(), slot, theme, AccountSection(), AvatarPick(), PALETTE (+37 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (40): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor-community/text-to-speech, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns (+32 more)

### Community 4 - "constants.js"
Cohesion: 0.09
Nodes (30): card, save(), useCardDetails(), CardDetails(), CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE (+22 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.06
Nodes (49): NotFound404(), CardInfo(), getCardStrengthLabel(), AnswerInput(), bodyCls(), FreehandPad(), CardRenderer(), CharacterCard() (+41 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.22
Nodes (14): RATING_VALUE, REVIEW_PHASE, selectFilteredCardsForDeck, shuffleArray(), useStudySession(), fetchCards, selectCardsStatus(), updateProgress (+6 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.16
Nodes (9): activitySlice, dateKey(), initialState, selectActivityLoadError, selectCharacterSessionsToday, selectHasPracticedCharacterToday, selectIsActivityLoading, selectTodayActivity (+1 more)

### Community 8 - "userSlice.js"
Cohesion: 0.09
Nodes (22): resetAllUserState(), store, LanguageSwitcher(), LegalLinks(), LoginPage(), useLogin(), SettingsPage(), AuthContext (+14 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.10
Nodes (28): DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS, DeckActions() (+20 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.31
Nodes (8): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, getPersistableSettings(), addDaysToDateKey(), getLocalDateKey(), getTodayISO(), getRecentDays()

### Community 11 - "index.js"
Cohesion: 0.06
Nodes (51): SharedDeckNotice(), part, theme, ImportPublicDeck(), loadCards(), button(), click(), mockSession (+43 more)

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
Cohesion: 0.14
Nodes (13): browserslist, development, production, eslintConfig, extends, name, private, scripts (+5 more)

### Community 18 - "seed.js"
Cohesion: 0.16
Nodes (10): StatCard(), selectDeckStatsCache(), selectDeckStreakById(), selectGlobalStreak, selectGlobalStreakState, selectIsStreakLoading, selectStreakError, selectStreakStatus (+2 more)

### Community 19 - "activitySlice.js"
Cohesion: 0.42
Nodes (5): ResetPasswordPage(), useResetPassword(), endRecovery(), openRecoveryLink(), load()

### Community 30 - "README.md"
Cohesion: 0.08
Nodes (26): ColumnChart(), LearningInsights(), RateRow(), RATINGS, ActivityPage(), deck(), now, t() (+18 more)

### Community 32 - "activitySlice.js"
Cohesion: 0.06
Nodes (62): react, App(), themes, useActivityAnalytics(), Dashboard(), DeckCard(), useListController(), DeckListView() (+54 more)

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
Cohesion: 0.08
Nodes (34): CardEdit(), AddCardMenu(), INITIAL_FIELDS, useAddCard(), FormField(), inputCls(), selectCls(), ModalTemplate() (+26 more)

### Community 40 - "CardGridSection.jsx"
Cohesion: 0.33
Nodes (5): xlsx, importRows(), mockDecks, useImportLogic(), recordImportedCards

### Community 41 - "srs.js"
Cohesion: 0.80
Nodes (3): canUseFreeWeak(), keyFor(), markFreeWeakUsed()

### Community 42 - "settingsSlice.js"
Cohesion: 0.83
Nodes (3): StatsLoader(), fetchDailyActivity, fetchDailyStreakStats

### Community 43 - "index.ts"
Cohesion: 0.33
Nodes (3): admin, CORS, stripe

### Community 45 - "index.ts"
Cohesion: 0.40
Nodes (3): admin, CORS, options

### Community 80 - "useTutorial"
Cohesion: 0.09
Nodes (21): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+13 more)

### Community 94 - "xp.js"
Cohesion: 0.09
Nodes (22): XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), FinalStep(), Step0(), Step1(), Step2() (+14 more)

## Knowledge Gaps
- **194 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor-community/text-to-speech` (+189 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `CardGridSection.jsx`, `activitySlice.js`, `useTutorial`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Why does `supabase` connect `selectActiveTheme` to `activitySlice.js`, `constants.js`, `FlipCard.jsx`, `SettingsPage.jsx`, `useImportLogic.js`, `settingsSlice.js`, `CompactVariant.jsx`, `settingsSlice.js`, `index.js`, `userSlice.js`, `seed.js`, `activitySlice.js`, `README.md`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Why does `react` connect `activitySlice.js` to `useTutorial`, `selectActiveTheme`, `dependencies`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 20 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 20 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _195 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `selectActiveTheme` be split into smaller, more focused modules?**
  _Cohesion score 0.05056179775280899 - nodes in this community are weakly interconnected._