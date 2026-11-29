# Graph Report - revu-app  (2026-11-29)

## Corpus Check
- 196 files · ~140,027 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 630 nodes · 1548 edges · 38 communities (34 shown, 4 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 76 edges (avg confidence: 0.74)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dd8915d8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- activitySlice.js
- App.js
- deckSlice.js
- dependencies
- constants.js
- useStudySession.js
- SettingsPage.jsx
- settingsSlice.js
- userSlice.js
- CompactVariant.jsx
- ImportView.jsx
- CardRenderer.jsx
- CardGridSection.jsx
- Learn More
- manifest.json
- cardMastery.js
- xp.js
- seed.js
- README.md
- Onbo.jsx
- userProgress.js
- README.md
- capacitor.config.ts
- useAuth.js
- demoMode.js
- store.js
- browserslist
- README.md

## God Nodes (most connected - your core abstractions)
1. `supabase` - 34 edges
2. `isDemoUserId()` - 33 edges
3. `selectActiveTheme()` - 23 edges
4. `selectUserProfile()` - 23 edges
5. `useStudySession()` - 21 edges
6. `selectSettings()` - 19 edges
7. `getTodayISO()` - 19 edges
8. `selectDecks()` - 17 edges
9. `App()` - 16 edges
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

## Communities (38 total, 4 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.11
Nodes (29): useCardDetails(), C_LANGUAGES, useBulkCardActions(), useDeckDetails(), DEFAULT_COUNTS, generateReading(), pinyinToNum(), useImportLogic() (+21 more)

### Community 1 - "App.js"
Cohesion: 0.09
Nodes (34): react, App(), themes, Dashboard(), DeckDetails(), DeckCard(), DeckListView(), ScrollToTop() (+26 more)

### Community 2 - "deckSlice.js"
Cohesion: 0.14
Nodes (22): formatDuration(), getRecentDays(), useActivityAnalytics(), ActivityPage(), StatCard(), selectActiveDaysCount, selectTotalActivity, selectTotalDueCards() (+14 more)

### Community 3 - "dependencies"
Cohesion: 0.06
Nodes (33): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+25 more)

### Community 4 - "constants.js"
Cohesion: 0.08
Nodes (33): CardEdit(), CardDetails(), AddCardMenu(), DeckMetaEditor(), DeckHeaderSection(), INITIAL_FIELDS, useAddCard(), DeckDelete() (+25 more)

### Community 5 - "useStudySession.js"
Cohesion: 0.10
Nodes (22): REVIEW_PHASE, selectFilteredCardsForDeck, shuffleArray(), useStudySession(), cardSlice, fetchCards, fetchMoreCards, loadCardsForDeck() (+14 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.07
Nodes (33): AvatarDisplay(), SettingCard(), PlansModal(), AccountSection(), AvatarPick(), PALETTE, PRESET_AVATARS, AvatarSection() (+25 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.13
Nodes (16): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+8 more)

### Community 8 - "userSlice.js"
Cohesion: 0.13
Nodes (16): generateCalendarGrid(), Heatmap(), activitySlice, dateKey(), initialState, selectActivityByDate(), selectActivityDays(), selectActivityLoadError (+8 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.11
Nodes (19): DeckMenu(), QuickCreateMenu(), DeckActions(), DeckBadges(), DeckCardItem(), ProgressBar(), CompactVariant(), ListVariant() (+11 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.09
Nodes (20): XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), FinalStep(), Step0(), Step1(), Step2() (+12 more)

### Community 11 - "CardRenderer.jsx"
Cohesion: 0.15
Nodes (12): NotFound404(), CardRenderer(), CharacterCard(), FlipCard(), ContinueButton(), buttons, RatingButtons(), RevealButton() (+4 more)

### Community 12 - "CardGridSection.jsx"
Cohesion: 0.12
Nodes (15): CardInfo(), getCardStrengthLabel(), CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile(), CardTile() (+7 more)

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
Cohesion: 0.20
Nodes (9): devDependencies, autoprefixer, @capacitor/assets, dotenv, eslintConfig, extends, name, private (+1 more)

### Community 18 - "seed.js"
Cohesion: 0.40
Nodes (5): scripts, build, eject, start, test

### Community 19 - "README.md"
Cohesion: 0.18
Nodes (11): useListController(), SettingsPage(), defaultSettings, initialState, loadPersistedSettings(), persistedSettingKeys, persistedSettings, selectDefaultDeckView() (+3 more)

### Community 30 - "README.md"
Cohesion: 0.33
Nodes (10): useLearningAnalytics(), analyticsSlice, fetchAnalyticsData, selectAnalyticsError(), selectAnalyticsState(), selectAnalyticsSummary, selectCharacterAccuracyList, selectIsAnalyticsLoading() (+2 more)

### Community 33 - "useAuth.js"
Cohesion: 0.33
Nodes (9): resetAllUserState(), AuthContext, AuthProvider(), clearUserLocalStorage(), deriveBaseUsername(), ensureProfileExists(), useAuth(), isDemoSession() (+1 more)

### Community 34 - "demoMode.js"
Cohesion: 0.22
Nodes (7): baseProgress, demoActivityRows, demoDecks, demoProfile, demoSession, demoStreakRows, now

### Community 35 - "store.js"
Cohesion: 0.29
Nodes (6): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, store, root, getPersistableSettings()

### Community 36 - "browserslist"
Cohesion: 0.67
Nodes (3): browserslist, development, production

## Knowledge Gaps
- **129 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+124 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `App.js`, `settingsSlice.js`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **Why does `react` connect `App.js` to `dependencies`, `SettingsPage.jsx`, `settingsSlice.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Why does `useImportLogic()` connect `activitySlice.js` to `App.js`, `ImportView.jsx`, `dependencies`, `SettingsPage.jsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **Are the 11 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _130 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `activitySlice.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10693877551020409 - nodes in this community are weakly interconnected._