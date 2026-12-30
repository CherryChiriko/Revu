# Graph Report - revu-app  (2026-12-30)

## Corpus Check
- 285 files · ~202,974 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 906 nodes · 2357 edges · 42 communities (36 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 100 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `10ffce0a`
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
- index.ts
- index.ts

## God Nodes (most connected - your core abstractions)
1. `supabase` - 54 edges
2. `selectUserProfile()` - 41 edges
3. `isDemoUserId()` - 35 edges
4. `selectActiveTheme()` - 27 edges
5. `useStudySession()` - 26 edges
6. `selectIsProUser()` - 22 edges
7. `inputCls()` - 20 edges
8. `getTodayISO()` - 19 edges
9. `selectDecks()` - 18 edges
10. `App()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `TourModal()` --references--> `react`  [EXTRACTED]
  src/components/General/ui/TourModal.jsx → package.json
- `AvatarPick()` --references--> `react`  [EXTRACTED]
  src/components/Settings/components/AvatarPick.jsx → package.json
- `useImportLogic()` --references--> `xlsx`  [EXTRACTED]
  src/components/Import/hooks/useImportLogic.js → package.json
- `BrowseDecksView()` --indirect_call--> `deck()`  [INFERRED]
  src/components/Import/views/BrowseDecksView.jsx → src/components/Activity/views/ActivityPage.test.js
- `SpotlightTourModal()` --references--> `@capacitor/app`  [EXTRACTED]
  src/components/General/ui/SpotlightTourModal.jsx → package.json

## Import Cycles
- None detected.

## Communities (42 total, 6 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.09
Nodes (37): StatsLoader(), RATING_VALUE, REVIEW_PHASE, selectFilteredCardsForDeck, selectWeakCards(), shuffleArray(), useStudySession(), fetchDailyActivity (+29 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.06
Nodes (39): resetAllUserState(), DisplaySection(), StudyFlowSection(), StudyLimitsSection(), ThemeSection(), persistUserTheme(), useSettingSave(), useSettingsDraft() (+31 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns, @fortawesome/fontawesome-svg-core (+31 more)

### Community 4 - "constants.js"
Cohesion: 0.06
Nodes (43): xlsx, CardEdit(), card, save(), useCardDetails(), CardDetails(), AddCardMenu(), CardGridSection() (+35 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.07
Nodes (40): NotFound404(), CardInfo(), getCardStrengthLabel(), AnswerInput(), bodyCls(), FreehandPad(), CardRenderer(), CharacterCard() (+32 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.05
Nodes (48): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, useActivityAnalytics(), generateCalendarGrid(), Heatmap(), StatCard(), useDeckLiveSync() (+40 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.09
Nodes (21): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+13 more)

### Community 8 - "userSlice.js"
Cohesion: 0.23
Nodes (7): AvatarDisplay(), AvatarPick(), PALETTE, AvatarSection(), persistAvatarState(), allowedAvatar(), PRESET_AVATARS

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.08
Nodes (34): DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS, DeckActions() (+26 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.08
Nodes (24): XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), FinalStep(), Step0(), Step1(), Step2() (+16 more)

### Community 11 - "index.js"
Cohesion: 0.07
Nodes (45): SharedDeckNotice(), part, theme, LegalLinks(), button(), click(), mockSession, mockSlot (+37 more)

### Community 12 - "DeckDetails.jsx"
Cohesion: 0.20
Nodes (7): admin, CORS, endAndRefund(), Purchase, refund(), SMTP_PORT, stripe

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
Cohesion: 0.42
Nodes (5): ResetPasswordPage(), useResetPassword(), endRecovery(), openRecoveryLink(), load()

### Community 30 - "README.md"
Cohesion: 0.07
Nodes (28): ColumnChart(), LearningInsights(), RateRow(), RATINGS, LockedInsights(), ActivityPage(), deck(), now (+20 more)

### Community 32 - "activitySlice.js"
Cohesion: 0.08
Nodes (46): react, App(), themes, t(), Dashboard(), DeckCard(), useListController(), DeckListView() (+38 more)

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
Cohesion: 0.06
Nodes (41): store, FormField(), inputCls(), selectCls(), ModalTemplate(), ConvertMode(), ConvertModeToC(), StepCopy1() (+33 more)

### Community 43 - "index.ts"
Cohesion: 0.33
Nodes (3): admin, CORS, stripe

### Community 45 - "index.ts"
Cohesion: 0.40
Nodes (3): admin, CORS, options

## Knowledge Gaps
- **193 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor/android` (+188 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `activitySlice.js`, `constants.js`, `settingsSlice.js`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Why does `supabase` connect `selectActiveTheme` to `activitySlice.js`, `settingsSlice.js`, `constants.js`, `FlipCard.jsx`, `SettingsPage.jsx`, `useImportLogic.js`, `userSlice.js`, `CompactVariant.jsx`, `index.js`, `activitySlice.js`, `README.md`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Why does `react` connect `activitySlice.js` to `userSlice.js`, `dependencies`, `settingsSlice.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 20 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 20 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _194 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `settingsSlice.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08599033816425121 - nodes in this community are weakly interconnected._