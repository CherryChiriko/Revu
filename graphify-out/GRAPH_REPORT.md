# Graph Report - revu-app  (2026-12-21)

## Corpus Check
- 230 files · ~176,538 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 727 nodes · 1842 edges · 44 communities (38 shown, 6 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 83 edges (avg confidence: 0.75)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c5d99e13`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- activitySlice.js
- App.js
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
- devDependencies
- index.ts
- index.ts
- index.ts
- README.md
- index.js
- selectActiveTheme
- getTodayISO
- useActivityAnalytics.js
- activitySlice.js
- deckSlice.js

## God Nodes (most connected - your core abstractions)
1. `supabase` - 38 edges
2. `isDemoUserId()` - 33 edges
3. `selectActiveTheme()` - 25 edges
4. `selectUserProfile()` - 25 edges
5. `useStudySession()` - 22 edges
6. `getTodayISO()` - 19 edges
7. `App()` - 18 edges
8. `selectDecks()` - 17 edges
9. `selectSettings()` - 17 edges
10. `inputCls()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `TourModal()` --references--> `react`  [EXTRACTED]
  src/components/General/ui/TourModal.jsx → package.json
- `useImportLogic()` --references--> `xlsx`  [EXTRACTED]
  src/components/Import/hooks/useImportLogic.js → package.json
- `SpotlightTourModal()` --references--> `@capacitor/app`  [EXTRACTED]
  src/components/General/ui/SpotlightTourModal.jsx → package.json
- `TourModal()` --references--> `@capacitor/app`  [EXTRACTED]
  src/components/General/ui/TourModal.jsx → package.json
- `NavItem()` --references--> `react`  [EXTRACTED]
  src/components/Navbar/NavItem.jsx → package.json

## Import Cycles
- None detected.

## Communities (44 total, 6 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "App.js"
Cohesion: 0.11
Nodes (21): App(), store, ScrollToTop(), LanguageSwitcher(), LoginPage(), useLogin(), AuthContext, AuthProvider() (+13 more)

### Community 2 - "deckSlice.js"
Cohesion: 0.10
Nodes (28): REVIEW_PHASE, selectFilteredCardsForDeck, selectWeakCards(), shuffleArray(), useStudySession(), cardSlice, fetchCards, fetchMoreCards (+20 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (37): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+29 more)

### Community 4 - "constants.js"
Cohesion: 0.11
Nodes (24): CardEdit(), AddCardMenu(), FormField(), inputCls(), selectCls(), ConvertMode(), ConvertModeToC(), StepCopy1() (+16 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.11
Nodes (20): NotFound404(), AnswerInput(), CardRenderer(), CharacterCard(), FlipCard(), ContinueButton(), buttons, RatingButtons() (+12 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.15
Nodes (12): StatCard(), Header(), selectDeckStatsCache(), selectDeckStreakById(), selectGlobalMaxStreak, selectGlobalStreak, selectGlobalStreakState, selectIsStreakLoading (+4 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.08
Nodes (26): @capacitor/app, QuickCreateMenu(), useListController(), DeckListView(), Menu(), MenuContext, SpotlightTourModal(), TourModal() (+18 more)

### Community 8 - "userSlice.js"
Cohesion: 0.08
Nodes (35): resetAllUserState(), INITIAL_FIELDS, useAddCard(), SettingCard(), generateReading(), pinyinToNum(), DecksLoader(), StatsLoader() (+27 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.09
Nodes (32): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckMenu(), ANSWER_MODE_BUTTONS, DeckActions(), useAnswerMode() (+24 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.08
Nodes (27): xlsx, XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), useImportLogic(), FinalStep(), Step0() (+19 more)

### Community 11 - "index.js"
Cohesion: 0.10
Nodes (33): ModalTemplate(), ImportPublicDeck(), PlansModal(), PALETTE, PRESET_AVATARS, SubscriptionSection(), PLAN, PLAN_IDS (+25 more)

### Community 12 - "CardGridSection.jsx"
Cohesion: 0.09
Nodes (29): CardInfo(), getCardStrengthLabel(), useCardDetails(), CardDetails(), CardGridSection(), DeckStatsSection(), SharedDeckNotice(), STATUS_FILTERS (+21 more)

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

### Community 19 - "README.md"
Cohesion: 0.16
Nodes (15): generateCalendarGrid(), Heatmap(), formatDateKey(), selectActivityByDate(), selectActivityDays(), defaultSettings, getPersistableSettings(), initialState (+7 more)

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
Cohesion: 0.11
Nodes (20): react, themes, AvatarDisplay(), LoadingSpinner(), Navbar(), NavItem(), AvatarPick(), AvatarSection() (+12 more)

### Community 40 - "getTodayISO"
Cohesion: 0.36
Nodes (7): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, addDaysToDateKey(), getLocalDateKey(), getTodayISO(), getRecentDays()

### Community 41 - "useActivityAnalytics.js"
Cohesion: 0.31
Nodes (13): useActivityAnalytics(), ActivityPage(), Dashboard(), formatDuration(), formatNumber(), formatPercent(), selectActiveDaysCount, selectTotalActivity (+5 more)

### Community 42 - "activitySlice.js"
Cohesion: 0.13
Nodes (11): activitySlice, dateKey(), initialState, selectActivityLoadError, selectCharacterSessionsToday, selectHeatmapData, selectIsActivityLoading, selectSortedActivityDays (+3 more)

### Community 43 - "deckSlice.js"
Cohesion: 0.22
Nodes (5): compareDeckRecency(), deckSlice, initialState, orderDecksByPriority(), demoDecks

## Knowledge Gaps
- **153 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+148 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `ImportView.jsx`, `selectActiveTheme`, `settingsSlice.js`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Why does `react` connect `selectActiveTheme` to `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Why does `useImportLogic()` connect `ImportView.jsx` to `constants.js`, `userSlice.js`, `useActivityAnalytics.js`, `index.js`, `CardGridSection.jsx`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Are the 12 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _154 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `App.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10588235294117647 - nodes in this community are weakly interconnected._