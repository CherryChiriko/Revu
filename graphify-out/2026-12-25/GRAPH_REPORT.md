# Graph Report - revu-app  (2026-12-25)

## Corpus Check
- 246 files · ~183,914 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 770 nodes · 2012 edges · 39 communities (33 shown, 6 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 92 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4a56371b`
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

## God Nodes (most connected - your core abstractions)
1. `supabase` - 42 edges
2. `isDemoUserId()` - 33 edges
3. `selectUserProfile()` - 31 edges
4. `selectActiveTheme()` - 27 edges
5. `useStudySession()` - 25 edges
6. `selectIsProUser()` - 20 edges
7. `selectDecks()` - 19 edges
8. `getTodayISO()` - 19 edges
9. `App()` - 18 edges
10. `selectSettings()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `TourModal()` --references--> `react`  [EXTRACTED]
  src/components/General/ui/TourModal.jsx → package.json
- `AvatarPick()` --references--> `react`  [EXTRACTED]
  src/components/Settings/components/AvatarPick.jsx → package.json
- `useImportLogic()` --references--> `xlsx`  [EXTRACTED]
  src/components/Import/hooks/useImportLogic.js → package.json
- `SpotlightTourModal()` --references--> `@capacitor/app`  [EXTRACTED]
  src/components/General/ui/SpotlightTourModal.jsx → package.json
- `TourModal()` --references--> `@capacitor/app`  [EXTRACTED]
  src/components/General/ui/TourModal.jsx → package.json

## Import Cycles
- None detected.

## Communities (39 total, 6 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.06
Nodes (50): useCardDetails(), CardDetails(), useBulkCardActions(), useDeckDetails(), DeckDetails(), DeckDelete(), ConfirmationDialog(), StatsLoader() (+42 more)

### Community 2 - "deckSlice.js"
Cohesion: 0.11
Nodes (17): CardInfo(), getCardStrengthLabel(), CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile(), CardTile() (+9 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (38): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+30 more)

### Community 4 - "constants.js"
Cohesion: 0.06
Nodes (52): xlsx, CardEdit(), AddCardMenu(), SharedDeckNotice(), INITIAL_FIELDS, useAddCard(), DeckCardItem(), DEFAULT_COUNTS (+44 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.10
Nodes (21): NotFound404(), AnswerInput(), CardRenderer(), CharacterCard(), FlipCard(), ContinueButton(), buttons, RatingButtons() (+13 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.08
Nodes (43): react, App(), themes, Dashboard(), DeckCard(), DeckListView(), pageItems(), Pagination() (+35 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.11
Nodes (19): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+11 more)

### Community 8 - "userSlice.js"
Cohesion: 0.10
Nodes (22): AvatarDisplay(), LanguageSwitcher(), SettingCard(), AvatarPick(), PALETTE, PRESET_AVATARS, AvatarSection(), DisplaySection() (+14 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.09
Nodes (28): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS, DeckActions() (+20 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.09
Nodes (23): XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), FinalStep(), Step0(), Step1(), Step2() (+15 more)

### Community 11 - "index.js"
Cohesion: 0.11
Nodes (30): PlansModal(), SubscriptionSection(), SettingsPage(), SubscriptionExpiryView(), PLAN, PLAN_IDS, plans, pro (+22 more)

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
Cohesion: 0.06
Nodes (53): useActivityAnalytics(), ActivityPage(), generateCalendarGrid(), Heatmap(), StatCard(), useListController(), useDeckLiveSync(), formatDate() (+45 more)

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
Cohesion: 0.09
Nodes (28): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, resetAllUserState(), store, AuthContext, AuthProvider(), clearUserLocalStorage() (+20 more)

## Knowledge Gaps
- **160 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+155 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `constants.js`, `SettingsPage.jsx`, `settingsSlice.js`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Why does `react` connect `SettingsPage.jsx` to `userSlice.js`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Why does `StudySession()` connect `SettingsPage.jsx` to `settingsSlice.js`, `activitySlice.js`, `CompactVariant.jsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 15 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 15 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _161 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `settingsSlice.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06126126126126126 - nodes in this community are weakly interconnected._