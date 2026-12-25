# Graph Report - revu-app  (2026-12-25)

## Corpus Check
- 256 files · ~190,188 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 819 nodes · 2113 edges · 46 communities (39 shown, 7 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 94 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `10599812`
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
- useDeckLogic.js
- progressSlice.js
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

## Communities (46 total, 7 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.19
Nodes (17): RATING_VALUE, REVIEW_PHASE, selectFilteredCardsForDeck, selectWeakCards(), shuffleArray(), useStudySession(), selectTodayActivity, fetchCards (+9 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.08
Nodes (30): LockedInsights(), AvatarDisplay(), ModalTemplate(), SettingCard(), PaywallModal(), slot, theme, AccountSection() (+22 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+31 more)

### Community 4 - "constants.js"
Cohesion: 0.10
Nodes (28): CardEdit(), AddCardMenu(), INITIAL_FIELDS, useAddCard(), FormField(), inputCls(), selectCls(), ConvertMode() (+20 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.07
Nodes (33): NotFound404(), CardInfo(), getCardStrengthLabel(), AnswerInput(), CardRenderer(), CharacterCard(), FlipCard(), ContinueButton() (+25 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.06
Nodes (55): react, App(), themes, useActivityAnalytics(), Dashboard(), StatCard(), DeckCard(), DeckCardItem() (+47 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.10
Nodes (21): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+13 more)

### Community 8 - "userSlice.js"
Cohesion: 0.09
Nodes (24): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, resetAllUserState(), store, AuthContext, AuthProvider(), clearUserLocalStorage() (+16 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.13
Nodes (21): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS (+13 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.08
Nodes (27): xlsx, XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), useImportLogic(), FinalStep(), Step0() (+19 more)

### Community 11 - "index.js"
Cohesion: 0.09
Nodes (41): ImportPublicDeck(), loadCards(), button(), click(), mockSession, mockSlot, mockTheme, open() (+33 more)

### Community 12 - "DeckDetails.jsx"
Cohesion: 0.20
Nodes (9): DecksLoader(), compareDeckRecency(), deckSlice, fetchDecks, initialState, normalizeDeck(), orderDecksByPriority(), updateDeckStatsFromRealtime() (+1 more)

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
Cohesion: 0.11
Nodes (16): StatsLoader(), fetchDailyStreakStats, selectGlobalMaxStreak, selectGlobalStreak, selectGlobalStreakState, selectIsStreakLoading, selectStreakError, selectStreakStatus (+8 more)

### Community 30 - "README.md"
Cohesion: 0.07
Nodes (34): ColumnChart(), LearningInsights(), RateRow(), RATINGS, ActivityPage(), deck(), now, t() (+26 more)

### Community 32 - "activitySlice.js"
Cohesion: 0.17
Nodes (11): activitySlice, dateKey(), initialState, selectActivityLoadError, selectCharacterSessionsToday, selectIsActivityLoading, selectTodaySessionsCompleted, addDaysToDateKey() (+3 more)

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
Cohesion: 0.36
Nodes (7): useCardDetails(), generateReading(), pinyinToNum(), fetchDailyActivity, fetchDeckCounts, scheduleStatus(), getUserTimezone()

### Community 40 - "ActivityPage.jsx"
Cohesion: 0.25
Nodes (7): cardSlice, fetchCardsPage, fetchMoreCards, loadCardsForDeck(), loadLinkedCards(), getCardStatus(), demoCards

### Community 41 - "useDeckLogic.js"
Cohesion: 0.33
Nodes (8): DEFAULT_COUNTS, useDeckLogic(), selectDeckStatsCache(), selectDeckStreakById(), TABLES, removeDeck(), run(), setOfficialDeckHidden()

### Community 43 - "index.ts"
Cohesion: 0.33
Nodes (3): admin, CORS, stripe

### Community 44 - "CardGridSection.jsx"
Cohesion: 0.11
Nodes (24): CardDetails(), CardGridSection(), DeckStatsSection(), SharedDeckNotice(), STATUS_FILTERS, STATUS_TILE, AddCardTile(), CardTile() (+16 more)

### Community 45 - "index.ts"
Cohesion: 0.40
Nodes (3): admin, CORS, options

## Knowledge Gaps
- **175 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+170 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `ImportView.jsx`, `SettingsPage.jsx`, `settingsSlice.js`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **Why does `react` connect `SettingsPage.jsx` to `selectActiveTheme`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Why does `supabase` connect `DeckDetails.jsx` to `activitySlice.js`, `settingsSlice.js`, `selectActiveTheme`, `constants.js`, `FlipCard.jsx`, `SettingsPage.jsx`, `useImportLogic.js`, `ActivityPage.jsx`, `CompactVariant.jsx`, `userSlice.js`, `index.js`, `CardGridSection.jsx`, `progressSlice.js`, `useDeckLogic.js`, `activitySlice.js`, `README.md`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Are the 16 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 16 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _176 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `selectActiveTheme` be split into smaller, more focused modules?**
  _Cohesion score 0.08208020050125313 - nodes in this community are weakly interconnected._