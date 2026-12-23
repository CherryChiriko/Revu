# Graph Report - revu-app  (2026-12-23)

## Corpus Check
- 238 files · ~178,684 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 747 nodes · 1906 edges · 39 communities (33 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 85 edges (avg confidence: 0.75)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `10741ff1`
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
1. `supabase` - 38 edges
2. `isDemoUserId()` - 33 edges
3. `selectUserProfile()` - 29 edges
4. `useStudySession()` - 25 edges
5. `selectActiveTheme()` - 25 edges
6. `getTodayISO()` - 19 edges
7. `App()` - 18 edges
8. `selectDecks()` - 17 edges
9. `selectSettings()` - 17 edges
10. `inputCls()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `useImportLogic()` --references--> `xlsx`  [EXTRACTED]
  src/components/Import/hooks/useImportLogic.js → package.json
- `TourModal()` --references--> `react`  [EXTRACTED]
  src/components/General/ui/TourModal.jsx → package.json
- `AvatarPick()` --references--> `react`  [EXTRACTED]
  src/components/Settings/components/AvatarPick.jsx → package.json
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
Cohesion: 0.11
Nodes (23): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, resetAllUserState(), store, useListController(), SettingsPage(), clearUserLocalStorage() (+15 more)

### Community 2 - "deckSlice.js"
Cohesion: 0.09
Nodes (33): useDeckDetails(), REVIEW_PHASE, selectFilteredCardsForDeck, selectWeakCards(), shuffleArray(), useStudySession(), cardSlice, fetchCards (+25 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (38): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+30 more)

### Community 4 - "constants.js"
Cohesion: 0.08
Nodes (38): CardEdit(), useCardDetails(), CardDetails(), AddCardMenu(), SharedDeckNotice(), INITIAL_FIELDS, useAddCard(), ConfirmationDialog() (+30 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.11
Nodes (18): NotFound404(), AnswerInput(), CardRenderer(), CharacterCard(), FlipCard(), ContinueButton(), buttons, RatingButtons() (+10 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.06
Nodes (54): useActivityAnalytics(), ActivityPage(), generateCalendarGrid(), Heatmap(), StatCard(), useBulkCardActions(), StatsLoader(), useDeckLiveSync() (+46 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.11
Nodes (19): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+11 more)

### Community 8 - "userSlice.js"
Cohesion: 0.08
Nodes (31): AvatarDisplay(), SettingCard(), DecksLoader(), AccountSection(), AvatarPick(), PALETTE, PRESET_AVATARS, AvatarSection() (+23 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.07
Nodes (37): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS (+29 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.09
Nodes (23): XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), FinalStep(), Step0(), Step1(), Step2() (+15 more)

### Community 11 - "index.js"
Cohesion: 0.11
Nodes (31): PlansModal(), SubscriptionSection(), SubscriptionExpiryView(), PLAN, PLAN_IDS, plans, pro, SUB_STATUS (+23 more)

### Community 12 - "CardInfo.jsx"
Cohesion: 0.11
Nodes (17): CardInfo(), getCardStrengthLabel(), CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile(), CardTile() (+9 more)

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
Cohesion: 0.07
Nodes (45): react, App(), themes, Dashboard(), DeckDetails(), DeckCard(), DeckListView(), pageItems() (+37 more)

## Knowledge Gaps
- **156 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+151 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `selectActiveTheme`, `settingsSlice.js`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Why does `react` connect `selectActiveTheme` to `userSlice.js`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Why does `useImportLogic()` connect `constants.js` to `dependencies`, `SettingsPage.jsx`, `selectActiveTheme`, `userSlice.js`, `ImportView.jsx`, `index.js`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Are the 14 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 14 INFERRED edges - model-reasoned connections that need verification._
- **Are the 4 inferred relationships involving `useStudySession()` (e.g. with `selectCardsStatus()` and `selectLearnLimit()`) actually correct?**
  _`useStudySession()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _157 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `settingsSlice.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10582010582010581 - nodes in this community are weakly interconnected._