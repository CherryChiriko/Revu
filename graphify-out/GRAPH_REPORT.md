# Graph Report - revu-app  (2026-11-29)

## Corpus Check
- 201 files · ~140,945 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 646 nodes · 1578 edges · 33 communities (29 shown, 4 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 76 edges (avg confidence: 0.74)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dfc01838`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- activitySlice.js
- App.js
- deckSlice.js
- dependencies
- constants.js
- SettingsPage.jsx
- settingsSlice.js
- userSlice.js
- CompactVariant.jsx
- ImportView.jsx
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

## Communities (33 total, 4 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.47
Nodes (5): CORS, escapeXml(), secMsGec(), synthesize(), VOICES

### Community 1 - "App.js"
Cohesion: 0.09
Nodes (36): react, App(), store, themes, useDeckDetails(), DeckDetails(), DeckListView(), ScrollToTop() (+28 more)

### Community 2 - "deckSlice.js"
Cohesion: 0.09
Nodes (32): formatDuration(), getRecentDays(), useActivityAnalytics(), ActivityPage(), Dashboard(), StatCard(), Header(), useDeckLiveSync() (+24 more)

### Community 3 - "dependencies"
Cohesion: 0.06
Nodes (32): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+24 more)

### Community 4 - "constants.js"
Cohesion: 0.06
Nodes (46): xlsx, CardEdit(), AddCardMenu(), INITIAL_FIELDS, useAddCard(), FormField(), inputCls(), selectCls() (+38 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.06
Nodes (38): SettingCard(), PlansModal(), AvatarPick(), PALETTE, PRESET_AVATARS, AvatarSection(), DisplaySection(), StudyFlowSection() (+30 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.07
Nodes (28): @capacitor/app, NotFound404(), SpotlightTourModal(), TourModal(), CardRenderer(), CharacterCard(), FlipCard(), ContinueButton() (+20 more)

### Community 8 - "userSlice.js"
Cohesion: 0.08
Nodes (38): useCardDetails(), generateCalendarGrid(), Heatmap(), useBulkCardActions(), StatsLoader(), REVIEW_PHASE, selectFilteredCardsForDeck, shuffleArray() (+30 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.10
Nodes (22): DeckMenu(), QuickCreateMenu(), DeckActions(), DeckBadges(), DeckCard(), DeckCardItem(), ProgressBar(), CompactVariant() (+14 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.09
Nodes (20): XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), FinalStep(), Step0(), Step1(), Step2() (+12 more)

### Community 12 - "CardGridSection.jsx"
Cohesion: 0.09
Nodes (22): CardInfo(), getCardStrengthLabel(), CardDetails(), C_LANGUAGES, DeckMetaEditor(), CardGridSection(), DeckHeaderSection(), DeckStatsSection() (+14 more)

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
Cohesion: 0.07
Nodes (29): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, resetAllUserState(), useListController(), clearUserLocalStorage(), deriveBaseUsername(), ensureProfileExists() (+21 more)

### Community 30 - "README.md"
Cohesion: 0.33
Nodes (10): useLearningAnalytics(), analyticsSlice, fetchAnalyticsData, selectAnalyticsError(), selectAnalyticsState(), selectAnalyticsSummary, selectCharacterAccuracyList, selectIsAnalyticsLoading() (+2 more)

### Community 36 - "browserslist"
Cohesion: 0.67
Nodes (3): browserslist, development, production

## Knowledge Gaps
- **131 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+126 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `App.js`, `constants.js`, `settingsSlice.js`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Why does `react` connect `App.js` to `dependencies`, `SettingsPage.jsx`, `settingsSlice.js`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `useImportLogic()` connect `constants.js` to `App.js`, `deckSlice.js`, `ImportView.jsx`, `SettingsPage.jsx`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **Are the 11 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _132 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `App.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08650937689050212 - nodes in this community are weakly interconnected._