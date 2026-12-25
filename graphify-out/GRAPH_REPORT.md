# Graph Report - revu-app  (2026-12-25)

## Corpus Check
- 252 files · ~187,977 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 802 nodes · 2089 edges · 41 communities (35 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 94 edges (avg confidence: 0.76)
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
- devDependencies
- index.ts
- index.ts
- index.ts
- README.md
- index.js
- ActivityPage.jsx
- CardGridSection.jsx
- ActivityPage.test.js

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
- `AvatarPick()` --references--> `react`  [EXTRACTED]
  src/components/Settings/components/AvatarPick.jsx → package.json
- `useImportLogic()` --references--> `xlsx`  [EXTRACTED]
  src/components/Import/hooks/useImportLogic.js → package.json
- `LearningInsights()` --indirect_call--> `recallRate()`  [INFERRED]
  src/components/Activity/components/LearningInsights.jsx → src/slices/analyticsSlice.js
- `BrowseDecksView()` --indirect_call--> `deck()`  [INFERRED]
  src/components/Import/views/BrowseDecksView.jsx → src/components/Activity/views/ActivityPage.test.js

## Import Cycles
- None detected.

## Communities (41 total, 6 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.09
Nodes (27): RATING_VALUE, REVIEW_PHASE, selectFilteredCardsForDeck, shuffleArray(), useStudySession(), selectHasPracticedCharacterToday, selectTodayActivity, cardSlice (+19 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.14
Nodes (13): LockedInsights(), AvatarDisplay(), SettingCard(), PaywallModal(), slot, theme, AvatarPick(), PALETTE (+5 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+31 more)

### Community 4 - "constants.js"
Cohesion: 0.06
Nodes (56): CardEdit(), useCardDetails(), CardDetails(), AddCardMenu(), INITIAL_FIELDS, useAddCard(), useBulkCardActions(), useDeckDetails() (+48 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.06
Nodes (36): NotFound404(), CardInfo(), getCardStrengthLabel(), AnswerInput(), CardRenderer(), CharacterCard(), FlipCard(), ContinueButton() (+28 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.06
Nodes (60): react, App(), themes, useActivityAnalytics(), Dashboard(), DeckCard(), useListController(), DeckListView() (+52 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.10
Nodes (21): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+13 more)

### Community 8 - "userSlice.js"
Cohesion: 0.06
Nodes (47): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, resetAllUserState(), store, generateCalendarGrid(), Heatmap(), AuthProvider() (+39 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.12
Nodes (22): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS (+14 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.08
Nodes (27): xlsx, XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), useImportLogic(), FinalStep(), Step0() (+19 more)

### Community 11 - "index.js"
Cohesion: 0.09
Nodes (37): button(), click(), mockSession, mockSlot, mockTheme, open(), PlansModal(), SubscriptionSection() (+29 more)

### Community 12 - "DeckDetails.jsx"
Cohesion: 0.27
Nodes (10): DisplaySection(), StudyFlowSection(), StudyLimitsSection(), useSettingSave(), useSettingsDraft(), LabelledSlider(), SegmentButton(), Toggle() (+2 more)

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
Cohesion: 0.10
Nodes (22): StatCard(), SharedDeckNotice(), DeckCardItem(), DEFAULT_COUNTS, useDeckLogic(), DecksLoader(), StatsLoader(), fetchDecks (+14 more)

### Community 30 - "README.md"
Cohesion: 0.16
Nodes (12): useLearningAnalytics(), analyticsSlice, fetchAnalyticsData, initialState, RANGES, recallRate(), selectAnalyticsState(), selectRecallSummary (+4 more)

### Community 33 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, autoprefixer, @capacitor/assets, dotenv, @testing-library/jest-dom

### Community 35 - "index.ts"
Cohesion: 0.38
Nodes (5): billingFromSubscription(), getPeriodEnd(), safeToISOString(), stripe, supabaseAdmin

### Community 36 - "index.ts"
Cohesion: 0.50
Nodes (3): corsHeaders, stripe, supabaseAdmin

### Community 40 - "ActivityPage.jsx"
Cohesion: 0.30
Nodes (10): ColumnChart(), LearningInsights(), RateRow(), RATINGS, ActivityPage(), SegmentedBar(), formatDate(), formatDateKey() (+2 more)

### Community 44 - "CardGridSection.jsx"
Cohesion: 0.23
Nodes (7): CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile(), CardTile(), EmptyTile()

### Community 48 - "ActivityPage.test.js"
Cohesion: 0.14
Nodes (6): deck(), now, t(), LanguageSwitcher(), currentLocale(), SUPPORTED_LANGUAGES

## Knowledge Gaps
- **168 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+163 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `ImportView.jsx`, `SettingsPage.jsx`, `settingsSlice.js`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **Why does `react` connect `SettingsPage.jsx` to `selectActiveTheme`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Why does `StudySession()` connect `SettingsPage.jsx` to `settingsSlice.js`, `FlipCard.jsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 16 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 16 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _169 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `settingsSlice.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0858974358974359 - nodes in this community are weakly interconnected._