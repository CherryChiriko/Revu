# Graph Report - revu-app  (2026-12-28)

## Corpus Check
- 276 files · ~200,798 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 884 nodes · 2297 edges · 47 communities (41 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 99 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `36057b30`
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
- demoMode.js
- deckSlice.js
- index.ts
- CardGridSection.jsx
- index.ts
- store.js

## God Nodes (most connected - your core abstractions)
1. `supabase` - 52 edges
2. `selectUserProfile()` - 39 edges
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

## Communities (47 total, 6 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.07
Nodes (38): RATING_VALUE, REVIEW_PHASE, selectFilteredCardsForDeck, selectWeakCards(), shuffleArray(), useStudySession(), selectHasPracticedCharacterToday, selectTodayActivity (+30 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.11
Nodes (20): LockedInsights(), SettingCard(), AvatarPick(), PALETTE, AvatarSection(), DisplaySection(), StudyFlowSection(), StudyLimitsSection() (+12 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+31 more)

### Community 4 - "constants.js"
Cohesion: 0.05
Nodes (49): xlsx, CardEdit(), AddCardMenu(), INITIAL_FIELDS, useAddCard(), FormField(), inputCls(), selectCls() (+41 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.07
Nodes (40): NotFound404(), CardInfo(), getCardStrengthLabel(), AnswerInput(), bodyCls(), FreehandPad(), CardRenderer(), CharacterCard() (+32 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.15
Nodes (12): resetAllUserState(), store, AuthContext, AuthProvider(), clearUserLocalStorage(), deriveBaseUsername(), ensureProfileExists(), mockDispatch (+4 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.10
Nodes (22): @capacitor/app, ANSWER_MODE_BUTTONS, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial() (+14 more)

### Community 8 - "userSlice.js"
Cohesion: 0.13
Nodes (13): activitySlice, initialState, selectActiveDaysCount, selectActivityLoadError, selectCharacterSessionsToday, selectIsActivityLoading, selectSortedActivityDays, selectTodaySessionsCompleted (+5 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.11
Nodes (21): DeckMenu(), QuickCreateMenu(), DeckActions(), useAnswerMode(), DeckBadges(), ProgressBar(), CompactVariant(), FullVariant() (+13 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.08
Nodes (23): XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), FinalStep(), Step0(), Step1(), Step2() (+15 more)

### Community 11 - "index.js"
Cohesion: 0.08
Nodes (41): LegalLinks(), button(), click(), mockSession, mockSlot, mockTheme, open(), PlansModal() (+33 more)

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
Nodes (8): defaultSettings, initialState, loadPersistedSettings(), persistedSettingKeys, persistedSettings, settingsPersistKeys, settingsSlice, isDemoModeEnabled()

### Community 30 - "README.md"
Cohesion: 0.08
Nodes (26): ColumnChart(), LearningInsights(), RateRow(), RATINGS, ActivityPage(), deck(), now, LanguageSwitcher() (+18 more)

### Community 32 - "activitySlice.js"
Cohesion: 0.07
Nodes (54): react, App(), themes, useActivityAnalytics(), t(), Dashboard(), DeckCard(), useListController() (+46 more)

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
Nodes (7): generateCalendarGrid(), Heatmap(), selectActivityByDate(), selectActivityDays(), selectHeatmapData, selectDailyGoal(), selectHeatmapMetric()

### Community 40 - "ActivityPage.jsx"
Cohesion: 0.23
Nodes (7): CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile(), CardTile(), EmptyTile()

### Community 41 - "demoMode.js"
Cohesion: 0.22
Nodes (7): baseProgress, demoActivityRows, demoDecks, demoProfile, demoSession, demoStreakRows, now

### Community 42 - "deckSlice.js"
Cohesion: 0.07
Nodes (42): useCardDetails(), CardDetails(), C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), SharedDeckNotice(), useBulkCardActions() (+34 more)

### Community 43 - "index.ts"
Cohesion: 0.33
Nodes (3): admin, CORS, stripe

### Community 44 - "CardGridSection.jsx"
Cohesion: 0.18
Nodes (9): StatCard(), StatsLoader(), fetchDailyStreakStats, selectDeckStatsCache(), selectGlobalStreakState, selectIsStreakLoading, selectStreakError, selectStreakStatus (+1 more)

### Community 45 - "index.ts"
Cohesion: 0.40
Nodes (3): admin, CORS, options

### Community 46 - "store.js"
Cohesion: 0.24
Nodes (10): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, formatDuration(), dateKey(), getPersistableSettings(), addDaysToDateKey(), getLocalDateKey() (+2 more)

## Knowledge Gaps
- **190 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+185 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `activitySlice.js`, `constants.js`, `settingsSlice.js`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Why does `supabase` connect `deckSlice.js` to `activitySlice.js`, `settingsSlice.js`, `selectActiveTheme`, `constants.js`, `FlipCard.jsx`, `SettingsPage.jsx`, `userSlice.js`, `CompactVariant.jsx`, `index.js`, `CardGridSection.jsx`, `README.md`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `react` connect `activitySlice.js` to `selectActiveTheme`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 19 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 19 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _191 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `settingsSlice.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07013574660633484 - nodes in this community are weakly interconnected._