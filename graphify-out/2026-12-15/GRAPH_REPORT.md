# Graph Report - revu-app  (2026-12-15)

## Corpus Check
- 219 files · ~162,183 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 709 nodes · 1737 edges · 39 communities (33 shown, 6 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 82 edges (avg confidence: 0.75)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f1a3c0ca`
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

## God Nodes (most connected - your core abstractions)
1. `supabase` - 35 edges
2. `isDemoUserId()` - 33 edges
3. `selectActiveTheme()` - 23 edges
4. `selectUserProfile()` - 23 edges
5. `useStudySession()` - 22 edges
6. `selectSettings()` - 19 edges
7. `getTodayISO()` - 19 edges
8. `App()` - 17 edges
9. `selectDecks()` - 17 edges
10. `inputCls()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `TourModal()` --references--> `react`  [EXTRACTED]
  src/components/General/ui/TourModal.jsx → package.json
- `NavItem()` --references--> `react`  [EXTRACTED]
  src/components/Navbar/NavItem.jsx → package.json
- `StudySession()` --references--> `react`  [EXTRACTED]
  src/components/Study/views/StudySession.jsx → package.json
- `useImportLogic()` --references--> `xlsx`  [EXTRACTED]
  src/components/Import/hooks/useImportLogic.js → package.json
- `SpotlightTourModal()` --references--> `@capacitor/app`  [EXTRACTED]
  src/components/General/ui/SpotlightTourModal.jsx → package.json

## Import Cycles
- None detected.

## Communities (39 total, 6 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "App.js"
Cohesion: 0.08
Nodes (30): App(), store, themes, ScrollToTop(), LoadingSpinner(), LoginPage(), useLogin(), Navbar() (+22 more)

### Community 2 - "deckSlice.js"
Cohesion: 0.07
Nodes (32): XPBar(), Bar(), FinalStep(), REVIEW_PHASE, selectFilteredCardsForDeck, selectWeakCards(), shuffleArray(), useStudySession() (+24 more)

### Community 3 - "dependencies"
Cohesion: 0.06
Nodes (34): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+26 more)

### Community 4 - "constants.js"
Cohesion: 0.07
Nodes (41): CardEdit(), AddCardMenu(), INITIAL_FIELDS, useAddCard(), FormField(), inputCls(), selectCls(), ModalTemplate() (+33 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.11
Nodes (18): NotFound404(), AnswerInput(), CardRenderer(), CharacterCard(), FlipCard(), ContinueButton(), buttons, RatingButtons() (+10 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.09
Nodes (32): react, AvatarDisplay(), SettingCard(), AccountSection(), AvatarPick(), AvatarSection(), DisplaySection(), StudyFlowSection() (+24 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.08
Nodes (25): @capacitor/app, QuickCreateMenu(), DeckCard(), useListController(), DeckListView(), Menu(), MenuContext, SpotlightTourModal() (+17 more)

### Community 8 - "userSlice.js"
Cohesion: 0.06
Nodes (64): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, formatDuration(), getRecentDays(), useActivityAnalytics(), ActivityPage(), useCardDetails() (+56 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.09
Nodes (31): C_LANGUAGES, DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), ANSWER_MODE_BUTTONS, DeckActions() (+23 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.26
Nodes (9): CharacterCanvas(), CharacterDemo(), Step1(), HanziCanvas(), BASE_WRITER_CONFIG, getJson(), isKana(), japaneseLoader() (+1 more)

### Community 11 - "index.js"
Cohesion: 0.10
Nodes (27): xlsx, useImportLogic(), Step0(), Step2(), Step3(), Step4(), EXISTING_STEPS, ImportView() (+19 more)

### Community 12 - "CardGridSection.jsx"
Cohesion: 0.12
Nodes (17): CardInfo(), getCardStrengthLabel(), CardDetails(), CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile() (+9 more)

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
Cohesion: 0.11
Nodes (22): resetAllUserState(), clearUserLocalStorage(), deriveBaseUsername(), ensureProfileExists(), useAuth(), defaultSettings, getPersistableSettings(), initialState (+14 more)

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

## Knowledge Gaps
- **150 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+145 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `index.js`, `SettingsPage.jsx`, `settingsSlice.js`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._
- **Why does `react` connect `SettingsPage.jsx` to `App.js`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Why does `useImportLogic()` connect `index.js` to `userSlice.js`, `CompactVariant.jsx`, `constants.js`, `SettingsPage.jsx`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **Are the 11 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _151 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `App.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._