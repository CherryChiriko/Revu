# Graph Report - revu-app  (2026-12-25)

## Corpus Check
- 258 files · ~193,100 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 835 nodes · 2150 edges · 44 communities (38 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 94 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a8f352fc`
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

## God Nodes (most connected - your core abstractions)
1. `supabase` - 44 edges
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
- `BrowseDecksView()` --indirect_call--> `deck()`  [INFERRED]
  src/components/Import/views/BrowseDecksView.jsx → src/components/Activity/views/ActivityPage.test.js

## Import Cycles
- None detected.

## Communities (44 total, 6 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.06
Nodes (40): XPBar(), Bar(), FinalStep(), SessionComplete(), RATING_VALUE, REVIEW_PHASE, selectFilteredCardsForDeck, shuffleArray() (+32 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.06
Nodes (41): resetAllUserState(), StatsLoader(), AccountSection(), DisplaySection(), StudyFlowSection(), StudyLimitsSection(), useAccountSettings(), useSettingSave() (+33 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+31 more)

### Community 4 - "constants.js"
Cohesion: 0.06
Nodes (56): CardEdit(), useCardDetails(), CardDetails(), AddCardMenu(), SharedDeckNotice(), INITIAL_FIELDS, useAddCard(), useBulkCardActions() (+48 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.08
Nodes (35): NotFound404(), AnswerInput(), CardRenderer(), CharacterCard(), FlipCard(), ContinueButton(), buttons, RatingButtons() (+27 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.08
Nodes (26): App(), store, ScrollToTop(), LanguageSwitcher(), LoadingSpinner(), LoginPage(), useLogin(), AuthContext (+18 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.10
Nodes (21): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+13 more)

### Community 8 - "userSlice.js"
Cohesion: 0.23
Nodes (13): useActivityAnalytics(), Dashboard(), StatCard(), formatDuration(), selectActiveDaysCount, selectSortedActivityDays, selectTotalActivity, selectTotalDueCards() (+5 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.09
Nodes (30): react, C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), ANSWER_MODE_BUTTONS (+22 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.13
Nodes (15): CharacterCanvas(), CharacterDemo(), Step0(), Step1(), Step2(), Step3(), Step4(), EXISTING_STEPS (+7 more)

### Community 11 - "index.js"
Cohesion: 0.08
Nodes (49): xlsx, useImportLogic(), ImportPublicDeck(), loadCards(), button(), click(), mockSession, mockSlot (+41 more)

### Community 12 - "DeckDetails.jsx"
Cohesion: 0.21
Nodes (8): t(), QuickCreateMenu(), DeckCard(), useListController(), DeckListView(), Menu(), MenuContext, selectDefaultDeckView()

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
Cohesion: 0.16
Nodes (11): DeckCardItem(), DEFAULT_COUNTS, useDeckLogic(), selectDeckStatsCache(), selectDeckStreakById(), selectGlobalMaxStreak, selectIsStreakLoading, selectStreakError (+3 more)

### Community 30 - "README.md"
Cohesion: 0.05
Nodes (48): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, ColumnChart(), LearningInsights(), RateRow(), RATINGS, LockedInsights() (+40 more)

### Community 32 - "activitySlice.js"
Cohesion: 0.29
Nodes (8): AvatarDisplay(), Navbar(), NavItem(), AvatarSection(), SettingsView(), navigationItems, selectSettings(), selectActiveTheme()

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
Cohesion: 0.24
Nodes (8): pageItems(), Pagination(), Header(), BrowseDecksView(), cleanQuery(), getDeckAction(), community, official

### Community 40 - "ActivityPage.jsx"
Cohesion: 0.29
Nodes (4): themes, initialThemeId, themeSlice, themesMap

### Community 43 - "index.ts"
Cohesion: 0.33
Nodes (3): admin, CORS, stripe

### Community 44 - "CardGridSection.jsx"
Cohesion: 0.12
Nodes (16): CardInfo(), getCardStrengthLabel(), CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile(), CardTile() (+8 more)

### Community 45 - "index.ts"
Cohesion: 0.40
Nodes (3): admin, CORS, options

## Knowledge Gaps
- **178 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+173 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `CompactVariant.jsx`, `index.js`, `settingsSlice.js`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Why does `react` connect `CompactVariant.jsx` to `activitySlice.js`, `settingsSlice.js`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Why does `supabase` connect `index.js` to `settingsSlice.js`, `selectActiveTheme`, `constants.js`, `FlipCard.jsx`, `SettingsPage.jsx`, `useImportLogic.js`, `CompactVariant.jsx`, `activitySlice.js`, `README.md`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Are the 16 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 16 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _179 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `settingsSlice.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06229508196721312 - nodes in this community are weakly interconnected._