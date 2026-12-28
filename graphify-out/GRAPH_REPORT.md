# Graph Report - revu-app  (2026-12-29)

## Corpus Check
- 279 files · ~201,200 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 891 nodes · 2314 edges · 46 communities (40 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 99 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4dba6de7`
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

## Communities (46 total, 6 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.18
Nodes (17): RATING_VALUE, REVIEW_PHASE, selectFilteredCardsForDeck, shuffleArray(), useStudySession(), selectTodayActivity, fetchCards, selectCardsStatus() (+9 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.06
Nodes (39): resetAllUserState(), DisplaySection(), StudyFlowSection(), StudyLimitsSection(), ThemeSection(), persistUserTheme(), useSettingSave(), useSettingsDraft() (+31 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+31 more)

### Community 4 - "constants.js"
Cohesion: 0.06
Nodes (43): CardEdit(), AddCardMenu(), INITIAL_FIELDS, useAddCard(), FormField(), inputCls(), selectCls(), ModalTemplate() (+35 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.05
Nodes (47): NotFound404(), CardInfo(), getCardStrengthLabel(), CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile() (+39 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.15
Nodes (17): selectWeakCards(), getMasteryProgress(), getMasteryStage(), getMasterySummary(), MASTERY_STAGES, MASTERY_THRESHOLDS, STAGE_DESCRIPTIONS, STAGE_LABELS (+9 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.10
Nodes (21): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+13 more)

### Community 8 - "userSlice.js"
Cohesion: 0.15
Nodes (10): activitySlice, dateKey(), initialState, selectActivityByDate(), selectActivityDays(), selectActivityLoadError, selectCharacterSessionsToday, selectHeatmapData (+2 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.08
Nodes (36): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS (+28 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.07
Nodes (27): xlsx, XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), useImportLogic(), FinalStep(), Step0() (+19 more)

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
Cohesion: 0.23
Nodes (7): AvatarDisplay(), AvatarPick(), PALETTE, AvatarSection(), persistAvatarState(), allowedAvatar(), PRESET_AVATARS

### Community 30 - "README.md"
Cohesion: 0.06
Nodes (36): ColumnChart(), LearningInsights(), RateRow(), RATINGS, LockedInsights(), ActivityPage(), deck(), now (+28 more)

### Community 32 - "activitySlice.js"
Cohesion: 0.05
Nodes (69): react, App(), store, themes, useActivityAnalytics(), t(), Dashboard(), StatCard() (+61 more)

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
Cohesion: 0.42
Nodes (5): ResetPasswordPage(), useResetPassword(), endRecovery(), openRecoveryLink(), load()

### Community 40 - "ActivityPage.jsx"
Cohesion: 0.31
Nodes (6): cardSlice, fetchMoreCards, loadCardsForDeck(), loadLinkedCards(), getCardStatus(), demoCards

### Community 42 - "deckSlice.js"
Cohesion: 0.24
Nodes (14): useCardDetails(), CardDetails(), SharedDeckNotice(), useBulkCardActions(), useDeckDetails(), DeckDetails(), fetchDailyActivity, fetchCardsPage (+6 more)

### Community 43 - "index.ts"
Cohesion: 0.33
Nodes (3): admin, CORS, stripe

### Community 44 - "CardGridSection.jsx"
Cohesion: 0.18
Nodes (9): StatsLoader(), fetchDailyStreakStats, selectDeckStatsCache(), selectGlobalMaxStreak, selectIsStreakLoading, selectStreakError, selectStreakStatus, streakSlice (+1 more)

### Community 45 - "index.ts"
Cohesion: 0.40
Nodes (3): admin, CORS, options

### Community 46 - "store.js"
Cohesion: 0.31
Nodes (8): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, getPersistableSettings(), addDaysToDateKey(), getLocalDateKey(), getTodayISO(), getRecentDays()

## Knowledge Gaps
- **190 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+185 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `activitySlice.js`, `ImportView.jsx`, `settingsSlice.js`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Why does `supabase` connect `selectActiveTheme` to `activitySlice.js`, `settingsSlice.js`, `constants.js`, `FlipCard.jsx`, `useImportLogic.js`, `userSlice.js`, `CompactVariant.jsx`, `deckSlice.js`, `ImportView.jsx`, `index.js`, `CardGridSection.jsx`, `ActivityPage.jsx`, `activitySlice.js`, `README.md`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `react` connect `activitySlice.js` to `activitySlice.js`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 19 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 19 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _191 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `selectActiveTheme` be split into smaller, more focused modules?**
  _Cohesion score 0.06237424547283702 - nodes in this community are weakly interconnected._