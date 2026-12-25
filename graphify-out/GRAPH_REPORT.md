# Graph Report - revu-app  (2026-12-25)

## Corpus Check
- 244 files · ~183,314 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 763 nodes · 1996 edges · 44 communities (37 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 91 edges (avg confidence: 0.76)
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
- selectActiveTheme
- srs.js
- CardGridSection.jsx
- cardSlice.js
- progressSlice.js

## God Nodes (most connected - your core abstractions)
1. `supabase` - 40 edges
2. `isDemoUserId()` - 33 edges
3. `selectUserProfile()` - 31 edges
4. `selectActiveTheme()` - 27 edges
5. `useStudySession()` - 25 edges
6. `selectDecks()` - 19 edges
7. `getTodayISO()` - 19 edges
8. `App()` - 18 edges
9. `selectIsProUser()` - 18 edges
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

## Communities (44 total, 7 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.17
Nodes (18): REVIEW_PHASE, selectFilteredCardsForDeck, shuffleArray(), useStudySession(), selectHasPracticedCharacterToday, selectTodayActivity, fetchCards, selectCardsStatus() (+10 more)

### Community 2 - "deckSlice.js"
Cohesion: 0.22
Nodes (10): CardInfo(), getCardStrengthLabel(), getMasteryProgress(), getMasteryStage(), getMasterySummary(), MASTERY_STAGES, MASTERY_THRESHOLDS, STAGE_DESCRIPTIONS (+2 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (38): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+30 more)

### Community 4 - "constants.js"
Cohesion: 0.07
Nodes (40): CardEdit(), AddCardMenu(), INITIAL_FIELDS, useAddCard(), DEFAULT_COUNTS, useDeckLogic(), FormField(), inputCls() (+32 more)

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
Cohesion: 0.08
Nodes (28): AvatarDisplay(), LanguageSwitcher(), SettingCard(), PaywallModal(), slot, theme, AccountSection(), AvatarPick() (+20 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.10
Nodes (25): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS (+17 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.08
Nodes (27): xlsx, XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), useImportLogic(), FinalStep(), Step0() (+19 more)

### Community 11 - "index.js"
Cohesion: 0.11
Nodes (31): PlansModal(), SubscriptionSection(), SettingsPage(), SubscriptionExpiryView(), PLAN, PLAN_IDS, plans, pro (+23 more)

### Community 12 - "DeckDetails.jsx"
Cohesion: 0.30
Nodes (12): useCardDetails(), CardDetails(), SharedDeckNotice(), useBulkCardActions(), useDeckDetails(), DeckDetails(), fetchDailyActivity, fetchCardsPage (+4 more)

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
Nodes (53): checkMidnightReset(), useActivityAnalytics(), ActivityPage(), generateCalendarGrid(), Heatmap(), StatCard(), StatsLoader(), useDeckLiveSync() (+45 more)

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
Nodes (28): previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, resetAllUserState(), store, useListController(), AuthProvider(), clearUserLocalStorage(), deriveBaseUsername() (+20 more)

### Community 40 - "srs.js"
Cohesion: 0.24
Nodes (11): selectWeakCards(), cardDifficulty(), clamp(), computeReview(), easeToDifficulty(), fromLegacy(), knownProgress(), RATINGS (+3 more)

### Community 41 - "CardGridSection.jsx"
Cohesion: 0.23
Nodes (7): CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile(), CardTile(), EmptyTile()

### Community 42 - "cardSlice.js"
Cohesion: 0.31
Nodes (6): cardSlice, fetchMoreCards, loadCardsForDeck(), loadLinkedCards(), getCardStatus(), demoCards

## Knowledge Gaps
- **158 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+153 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `ImportView.jsx`, `SettingsPage.jsx`, `settingsSlice.js`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Why does `react` connect `SettingsPage.jsx` to `userSlice.js`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Why does `StudySession()` connect `SettingsPage.jsx` to `settingsSlice.js`, `activitySlice.js`, `CompactVariant.jsx`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Are the 15 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 15 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _159 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._