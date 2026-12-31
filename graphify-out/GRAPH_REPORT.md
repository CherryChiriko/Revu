# Graph Report - revu-app  (2026-12-31)

## Corpus Check
- 286 files · ~207,621 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 913 nodes · 2370 edges · 63 communities (55 shown, 8 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 100 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f5085bfc`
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
- CardGridSection.jsx
- srs.js
- settingsSlice.js
- index.ts
- App.js
- index.ts
- userSlice.js
- selectUserProfile
- inputCls
- CardGridSection.jsx
- BrowseDecksView.jsx
- cardSlice.js
- DeckListView.jsx
- NewDeck.jsx
- WithdrawSection.test.js
- demoMode.js
- hasCJKCharacter
- progressSlice.js
- scripts
- AccountEditView.test.js
- ReportDeckModal.test.js
- useTutorial
- xp.js

## God Nodes (most connected - your core abstractions)
1. `supabase` - 54 edges
2. `selectUserProfile()` - 41 edges
3. `isDemoUserId()` - 37 edges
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

## Communities (63 total, 8 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.20
Nodes (9): SettingsPage(), defaultSettings, initialState, loadPersistedSettings(), persistedSettingKeys, persistedSettings, settingsPersistKeys, settingsSlice (+1 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.10
Nodes (24): LockedInsights(), SettingCard(), PaywallModal(), slot, theme, AccountSection(), AvatarPick(), PALETTE (+16 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (40): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor-community/text-to-speech, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns (+32 more)

### Community 4 - "constants.js"
Cohesion: 0.24
Nodes (14): card, save(), useCardDetails(), CardDetails(), useBulkCardActions(), ConfirmationDialog(), fetchDailyActivity, fetchDeckCounts (+6 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.06
Nodes (42): NotFound404(), CardInfo(), getCardStrengthLabel(), AnswerInput(), bodyCls(), FreehandPad(), CardRenderer(), CharacterCard() (+34 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.22
Nodes (15): RATING_VALUE, REVIEW_PHASE, selectFilteredCardsForDeck, shuffleArray(), useStudySession(), selectCardsStatus(), updateProgress, selectLearnLimit() (+7 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.12
Nodes (14): activitySlice, dateKey(), initialState, selectActivityByDate(), selectActivityDays(), selectActivityLoadError, selectCharacterSessionsToday, selectHasPracticedCharacterToday (+6 more)

### Community 8 - "userSlice.js"
Cohesion: 0.23
Nodes (9): resetAllUserState(), clearUserLocalStorage(), deriveBaseUsername(), ensureProfileExists(), mockDispatch, Probe(), useAuth(), isDemoSession() (+1 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.08
Nodes (33): DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), QuickCreateMenu(), ANSWER_MODE_BUTTONS, DeckActions() (+25 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.22
Nodes (8): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, store, AuthContext, AuthProvider(), root, getPersistableSettings()

### Community 11 - "index.js"
Cohesion: 0.07
Nodes (47): SharedDeckNotice(), part, theme, LegalLinks(), ImportPublicDeck(), loadCards(), button(), click() (+39 more)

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
Cohesion: 0.15
Nodes (11): StatCard(), StatsLoader(), fetchDailyStreakStats, selectGlobalMaxStreak, selectGlobalStreak, selectGlobalStreakState, selectIsStreakLoading, selectStreakError (+3 more)

### Community 19 - "activitySlice.js"
Cohesion: 0.42
Nodes (5): ResetPasswordPage(), useResetPassword(), endRecovery(), openRecoveryLink(), load()

### Community 30 - "README.md"
Cohesion: 0.07
Nodes (30): ColumnChart(), LearningInsights(), RateRow(), RATINGS, ActivityPage(), deck(), now, generateCalendarGrid() (+22 more)

### Community 32 - "activitySlice.js"
Cohesion: 0.17
Nodes (15): useActivityAnalytics(), Dashboard(), formatDuration(), selectActiveDaysCount, compareDeckRecency(), deckSlice, initialState, orderDecksByPriority() (+7 more)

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
Nodes (8): selectCls(), ConvertMode(), ConvertModeToC(), StepCopy1(), StepCopy2(), SuccessView(), C_FIELDS, TYPE_ICONS

### Community 40 - "CardGridSection.jsx"
Cohesion: 0.17
Nodes (15): xlsx, INITIAL_FIELDS, generateReading(), pinyinToNum(), importRows(), mockDecks, useImportLogic(), ACTION_TYPES (+7 more)

### Community 41 - "srs.js"
Cohesion: 0.15
Nodes (17): selectWeakCards(), getMasteryProgress(), getMasteryStage(), getMasterySummary(), MASTERY_STAGES, MASTERY_THRESHOLDS, STAGE_DESCRIPTIONS, STAGE_LABELS (+9 more)

### Community 42 - "settingsSlice.js"
Cohesion: 0.18
Nodes (11): react, themes, LoadingSpinner(), ImportView(), NavItem(), StudySession(), selectActiveDeck(), initialThemeId (+3 more)

### Community 43 - "index.ts"
Cohesion: 0.33
Nodes (3): admin, CORS, stripe

### Community 44 - "App.js"
Cohesion: 0.19
Nodes (10): App(), ScrollToTop(), useAppBoot(), useBackButton(), useDeckLiveSync(), useGlobalStatsLiveSync(), normalizeDeck(), selectDeckError() (+2 more)

### Community 45 - "index.ts"
Cohesion: 0.40
Nodes (3): admin, CORS, options

### Community 46 - "userSlice.js"
Cohesion: 0.18
Nodes (6): AvatarDisplay(), SessionComplete(), navigationItems, useCharacterPracticeAccess(), selectIsProUser(), userSlice

### Community 47 - "selectUserProfile"
Cohesion: 0.25
Nodes (13): useDeckDetails(), DeckDetails(), DeckListView(), Navbar(), SettingsView(), SessionMode(), mockDispatch, useDeckAutoPlay() (+5 more)

### Community 48 - "inputCls"
Cohesion: 0.29
Nodes (10): FormField(), inputCls(), ModalTemplate(), ReportDeckModal(), LoginPage(), useLogin(), WithdrawSection(), useAccountSettings() (+2 more)

### Community 49 - "CardGridSection.jsx"
Cohesion: 0.23
Nodes (7): CardGridSection(), DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile(), CardTile(), EmptyTile()

### Community 50 - "BrowseDecksView.jsx"
Cohesion: 0.29
Nodes (7): pageItems(), Pagination(), BrowseDecksView(), cleanQuery(), getDeckAction(), community, official

### Community 51 - "cardSlice.js"
Cohesion: 0.25
Nodes (7): cardSlice, fetchCards, fetchMoreCards, loadCardsForDeck(), loadLinkedCards(), getCardStatus(), demoCards

### Community 52 - "DeckListView.jsx"
Cohesion: 0.31
Nodes (5): t(), DeckCard(), useListController(), Header(), selectDefaultDeckView()

### Community 53 - "NewDeck.jsx"
Cohesion: 0.36
Nodes (5): CopyDeck(), NewDeck(), STUDY_MODES, useCreateNew(), QuickCreateView()

### Community 54 - "WithdrawSection.test.js"
Cohesion: 0.29
Nodes (5): at(), mockDispatch, part, purchase(), theme

### Community 55 - "demoMode.js"
Cohesion: 0.25
Nodes (6): baseProgress, demoActivityRows, demoDecks, demoProfile, demoSession, now

### Community 56 - "hasCJKCharacter"
Cohesion: 0.52
Nodes (4): CardEdit(), AddCardMenu(), useAddCard(), hasCJKCharacter()

### Community 58 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, eject, start, test

### Community 59 - "AccountEditView.test.js"
Cohesion: 0.40
Nodes (3): mockDeleteAccount, part, theme

### Community 80 - "useTutorial"
Cohesion: 0.09
Nodes (21): @capacitor/app, SpotlightTourModal(), TourModal(), DashboardTutorial(), DeckDetailsTutorial(), DeckPageTutorial(), StudyTutorial(), Tutorial() (+13 more)

### Community 94 - "xp.js"
Cohesion: 0.09
Nodes (22): XPBar(), Bar(), CharacterCanvas(), CharacterDemo(), FinalStep(), Step0(), Step1(), Step2() (+14 more)

## Knowledge Gaps
- **196 isolated node(s):** `config`, `name`, `version`, `private`, `@capacitor-community/text-to-speech` (+191 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `xp.js`, `CardGridSection.jsx`, `settingsSlice.js`, `useTutorial`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Why does `supabase` connect `CardGridSection.jsx` to `selectActiveTheme`, `constants.js`, `FlipCard.jsx`, `SettingsPage.jsx`, `settingsSlice.js`, `userSlice.js`, `CompactVariant.jsx`, `index.js`, `seed.js`, `activitySlice.js`, `README.md`, `activitySlice.js`, `App.js`, `userSlice.js`, `selectUserProfile`, `inputCls`, `BrowseDecksView.jsx`, `cardSlice.js`, `NewDeck.jsx`, `WithdrawSection.test.js`, `progressSlice.js`, `ReportDeckModal.test.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Why does `react` connect `settingsSlice.js` to `useTutorial`, `selectActiveTheme`, `dependencies`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 20 inferred relationships involving `selectUserProfile()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectUserProfile()` has 20 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `selectActiveTheme()` (e.g. with `App()` and `useActivityAnalytics()`) actually correct?**
  _`selectActiveTheme()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `config`, `name`, `version` to the rest of the system?**
  _197 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `selectActiveTheme` be split into smaller, more focused modules?**
  _Cohesion score 0.09929078014184398 - nodes in this community are weakly interconnected._