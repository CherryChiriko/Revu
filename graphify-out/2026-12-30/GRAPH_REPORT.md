# Graph Report - revu-app  (2026-12-30)

## Corpus Check
- 310 files · ~405,763 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2670 nodes · 8981 edges · 139 communities (106 shown, 33 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1171 edges (avg confidence: 0.58)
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
- importSchemas.js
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
- cardSlice.js
- index.ts
- store.js
- supabaseClient.js
- demoMode.js
- useImportLogic
- progressSlice.js
- ThemeSection.jsx
- ks
- na
- Cb
- ._debug
- uo
- Da
- ac
- Ia
- ki
- fM
- v
- xs
- DeckHeaderSection.jsx
- ml
- aV
- io
- rB
- ur
- .then
- cz
- mount
- f
- .add
- gq
- .start
- jj
- l
- useTutorial
- fv
- Bo
- .create
- CharacterCard.jsx
- bj
- hJ
- qr
- .unsubscribe
- CardInfo.jsx
- Ro
- .render
- .forEach
- cj
- xp.js
- i
- l
- dk
- go
- nl
- useCardAudio.js
- s
- aa
- ty
- ik
- Ri
- CardRenderer.jsx
- manifest.json
- AT
- gU
- Yn
- Yo
- aw
- Zr
- .updateState
- ExampleInstrumentedTest.java
- getPromise
- Pk
- scripts
- AnswerInput.jsx
- canUseFreeWeak
- ExampleUnitTest.java
- gradlew
- ga
- MainActivity.java
- ga
- Pa

## God Nodes (most connected - your core abstractions)
1. `concat()` - 373 edges
2. `i()` - 212 edges
3. `r()` - 164 edges
4. `o` - 151 edges
5. `n` - 143 edges
6. `s` - 121 edges
7. `l()` - 106 edges
8. `c()` - 86 edges
9. `dt()` - 86 edges
10. `ks()` - 81 edges

## Surprising Connections (you probably didn't know these)
- `pickChoices()` --indirect_call--> `o`  [INFERRED]
  src/utils/answerCheck.js → android/app/src/main/assets/public/static/js/617.26075eb3.chunk.js
- `useListController()` --indirect_call--> `n`  [INFERRED]
  src/components/Decks/hooks/useListController.js → android/app/src/main/assets/public/static/js/8.9fc991d7.chunk.js
- `formatDuration()` --indirect_call--> `n`  [INFERRED]
  src/lib/format.js → android/app/src/main/assets/public/static/js/8.9fc991d7.chunk.js
- `pickChoices()` --indirect_call--> `n`  [INFERRED]
  src/utils/answerCheck.js → android/app/src/main/assets/public/static/js/8.9fc991d7.chunk.js
- `AnswerInput()` --indirect_call--> `c()`  [INFERRED]
  src/components/Study/components/Card/AnswerInput.jsx → android/app/src/main/assets/public/static/js/main.7e77949b.js

## Import Cycles
- None detected.

## Communities (139 total, 33 thin omitted)

### Community 0 - "activitySlice.js"
Cohesion: 0.33
Nodes (5): admin, CORS, json(), synthesize(), VOICES

### Community 1 - "settingsSlice.js"
Cohesion: 0.02
Nodes (86): Ab(), addPatternToDictMap(), appendCard(), Bb(), Bn(), build(), buildFailPointer(), buildTrie() (+78 more)

### Community 2 - "selectActiveTheme"
Cohesion: 0.10
Nodes (26): DisplaySection(), StudyFlowSection(), StudyLimitsSection(), ThemeSection(), persistUserTheme(), useSettingSave(), useSettingsDraft(), SettingsPage() (+18 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (41): dependencies, bootstrap, @capacitor/android, @capacitor/browser, @capacitor-community/text-to-speech, @capacitor/core, @codetrix-studio/capacitor-google-auth, date-fns (+33 more)

### Community 4 - "constants.js"
Cohesion: 0.08
Nodes (43): card, save(), useCardDetails(), CardDetails(), useBulkCardActions(), DeckDetails(), ConfirmationDialog(), StatsLoader() (+35 more)

### Community 5 - "FlipCard.jsx"
Cohesion: 0.25
Nodes (17): oa(), FlipCard(), hanziOf(), isCorrectAnswer(), isKanaReading(), isLanguage(), isReadingCard(), isSamePinyin() (+9 more)

### Community 6 - "SettingsPage.jsx"
Cohesion: 0.05
Nodes (11): aD(), CD, ct(), D(), dD, ED(), iD(), jD() (+3 more)

### Community 7 - "settingsSlice.js"
Cohesion: 0.05
Nodes (21): ao(), ax(), bq(), concat(), create(), i(), In(), jb() (+13 more)

### Community 8 - "userSlice.js"
Cohesion: 0.09
Nodes (23): checkMidnightReset(), previousPersistedSettings, IMPORTANT: useAuth clears localStorage BEFORE dispatching this, so that, resetAllUserState(), store, LanguageSwitcher(), LegalLinks(), LoginPage() (+15 more)

### Community 9 - "CompactVariant.jsx"
Cohesion: 0.12
Nodes (24): DeckMetaEditor(), firstGrapheme(), DeckHeaderSection(), DeckDelete(), DeckMenu(), ANSWER_MODE_BUTTONS, DeckActions(), useAnswerMode() (+16 more)

### Community 10 - "ImportView.jsx"
Cohesion: 0.14
Nodes (35): A(), BD(), Ck(), db(), Ds(), dt(), E(), ek() (+27 more)

### Community 11 - "index.js"
Cohesion: 0.07
Nodes (47): CardGridSection(), SharedDeckNotice(), part, theme, ImportPublicDeck(), loadCards(), button(), click() (+39 more)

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
Cohesion: 0.05
Nodes (46): useActivityAnalytics(), Dashboard(), StatCard(), DeckCard(), DeckCardItem(), DEFAULT_COUNTS, useDeckLogic(), useDeckLiveSync() (+38 more)

### Community 19 - "activitySlice.js"
Cohesion: 0.07
Nodes (28): useDeckDetails(), ResetPasswordPage(), useResetPassword(), at(), mockDispatch, part, purchase(), theme (+20 more)

### Community 30 - "README.md"
Cohesion: 0.07
Nodes (30): ColumnChart(), LearningInsights(), RateRow(), RATINGS, LockedInsights(), ActivityPage(), now, generateCalendarGrid() (+22 more)

### Community 32 - "activitySlice.js"
Cohesion: 0.08
Nodes (39): react, App(), themes, deck(), useListController(), DeckListView(), pageItems(), Pagination() (+31 more)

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
Nodes (47): CardEdit(), AddCardMenu(), INITIAL_FIELDS, useAddCard(), FormField(), inputCls(), selectCls(), ModalTemplate() (+39 more)

### Community 40 - "CardGridSection.jsx"
Cohesion: 0.26
Nodes (6): DeckStatsSection(), STATUS_FILTERS, STATUS_TILE, AddCardTile(), CardTile(), EmptyTile()

### Community 41 - "srs.js"
Cohesion: 0.13
Nodes (4): ki(), ks(), ns(), tk()

### Community 42 - "settingsSlice.js"
Cohesion: 0.07
Nodes (49): an(), applyPatches(), ba(), Bt(), constructor(), createDraft(), defineProperty(), dn() (+41 more)

### Community 43 - "index.ts"
Cohesion: 0.33
Nodes (3): admin, CORS, stripe

### Community 44 - "cardSlice.js"
Cohesion: 0.04
Nodes (54): n, Ai(), ay(), bH(), bw(), Cw(), Do(), Dw() (+46 more)

### Community 45 - "index.ts"
Cohesion: 0.40
Nodes (3): admin, CORS, options

### Community 46 - "store.js"
Cohesion: 0.08
Nodes (47): addNodeToQueues(), aP(), bv(), Cn(), cv(), Dm(), EP(), ev() (+39 more)

### Community 47 - "supabaseClient.js"
Cohesion: 0.13
Nodes (37): b(), bc(), BG(), c(), dG(), fb(), fc(), h() (+29 more)

### Community 49 - "useImportLogic"
Cohesion: 0.10
Nodes (6): destroy(), dropNamespace(), Ia(), listNamespaces(), loadNamespaceMetadata(), namespaceExists()

### Community 50 - "progressSlice.js"
Cohesion: 0.15
Nodes (26): ae(), be(), bi(), Ce(), De(), ee(), gc(), je() (+18 more)

### Community 52 - "ks"
Cohesion: 0.08
Nodes (7): fM(), gM, HM(), KM, PB, pM(), vM()

### Community 53 - "na"
Cohesion: 0.11
Nodes (26): ac(), cc(), dc(), delete(), ec(), ft(), ht(), ic() (+18 more)

### Community 54 - "Cb"
Cohesion: 0.10
Nodes (11): ar(), ca(), ci(), di(), hi(), ih(), li(), si() (+3 more)

### Community 55 - "._debug"
Cohesion: 0.14
Nodes (28): az(), Bm(), bz(), cz(), dz(), fz(), gz(), hz() (+20 more)

### Community 56 - "uo"
Cohesion: 0.10
Nodes (5): As(), bs(), ps(), qs(), vs()

### Community 57 - "Da"
Cohesion: 0.12
Nodes (3): aH(), Cb(), rU()

### Community 58 - "ac"
Cohesion: 0.12
Nodes (16): AU(), co(), Cs(), f(), Fa(), io(), no(), oo() (+8 more)

### Community 60 - "Ia"
Cohesion: 0.09
Nodes (5): aV, lv(), nV(), sV(), Wq

### Community 61 - "ki"
Cohesion: 0.13
Nodes (6): cr(), eR(), gF(), gt(), ur(), yj()

### Community 62 - "fM"
Cohesion: 0.12
Nodes (11): dr(), fr(), hq(), hr(), l(), mq(), oq(), pr() (+3 more)

### Community 63 - "v"
Cohesion: 0.10
Nodes (19): aG, al(), bl(), et(), ge(), gl(), he(), ie() (+11 more)

### Community 64 - "xs"
Cohesion: 0.21
Nodes (3): aj(), run(), Z()

### Community 66 - "ml"
Cohesion: 0.17
Nodes (4): fs(), jo(), Ts(), Xi()

### Community 68 - "io"
Cohesion: 0.15
Nodes (4): gq(), nq(), sq(), Step3()

### Community 69 - "rB"
Cohesion: 0.30
Nodes (4): gW(), jL(), pW, xU()

### Community 70 - "ur"
Cohesion: 0.18
Nodes (12): catch(), cp(), dp(), ej(), ij(), jj(), mp(), oj() (+4 more)

### Community 71 - ".then"
Cohesion: 0.13
Nodes (5): Am(), fv(), LU(), resume(), ZK()

### Community 72 - "cz"
Cohesion: 0.16
Nodes (5): eH, Ew(), Ls(), Mr(), vk()

### Community 73 - "mount"
Cohesion: 0.20
Nodes (17): cG(), fG(), hc(), ip(), mc(), NG(), pG(), qc() (+9 more)

### Community 74 - "f"
Cohesion: 0.23
Nodes (7): AvatarDisplay(), AvatarPick(), PALETTE, AvatarSection(), persistAvatarState(), allowedAvatar(), PRESET_AVATARS

### Community 76 - "gq"
Cohesion: 0.14
Nodes (5): bj(), dj(), fJ(), mj(), vj()

### Community 77 - ".start"
Cohesion: 0.17
Nodes (5): gJ, hJ(), kj(), pJ, uJ()

### Community 80 - "useTutorial"
Cohesion: 0.07
Nodes (27): @capacitor/app, CharacterCanvas(), CharacterDemo(), SpotlightTourModal(), TourModal(), Step1(), WriterBox(), BASE_WRITER_CONFIG (+19 more)

### Community 82 - "Bo"
Cohesion: 0.17
Nodes (3): Af, rF(), Ro

### Community 83 - ".create"
Cohesion: 0.18
Nodes (11): createPanHandlers(), mount(), onBlur(), onFocus(), onPointerDown(), RH(), startObserver(), unmount() (+3 more)

### Community 84 - "CharacterCard.jsx"
Cohesion: 0.29
Nodes (5): reviews(), CharacterCard(), ContinueButton(), RevealButton(), useCharacterFlow()

### Community 85 - "bj"
Cohesion: 0.26
Nodes (3): cl(), ll(), ul

### Community 86 - "hJ"
Cohesion: 0.21
Nodes (4): _animationFrame(), CU(), DU(), render()

### Community 88 - ".unsubscribe"
Cohesion: 0.29
Nodes (4): Eo(), fo(), tl, zo()

### Community 89 - "CardInfo.jsx"
Cohesion: 0.23
Nodes (9): CardInfo(), getCardStrengthLabel(), getMasteryProgress(), getMasterySummary(), MASTERY_STAGES, MASTERY_THRESHOLDS, STAGE_DESCRIPTIONS, STAGE_LABELS (+1 more)

### Community 91 - ".render"
Cohesion: 0.27
Nodes (4): lookup(), nl(), read(), vl()

### Community 94 - "xp.js"
Cohesion: 0.24
Nodes (8): XPBar(), Bar(), FinalStep(), getLevelProgress(), RATING_XP, STAGE_TRANSITION_XP, XP_EVENTS, xpForLevel()

### Community 96 - "l"
Cohesion: 0.20
Nodes (4): l, QuickCreateMenu(), Menu(), MenuContext

### Community 98 - "go"
Cohesion: 0.24
Nodes (7): es(), Hs(), Is(), Os(), ws(), ys(), zs()

### Community 99 - "nl"
Cohesion: 0.22
Nodes (9): Cy(), gy(), jy(), ny(), py(), ry(), sy(), ty() (+1 more)

### Community 100 - "useCardAudio.js"
Cohesion: 0.33
Nodes (9): getNeuralUrl(), LANG_CODES, neuralUrlCache, preloadCardAudio(), requestNeuralUrl(), speakOnDevice(), stopDeviceSpeech(), renderAudio() (+1 more)

### Community 102 - "aa"
Cohesion: 0.25
Nodes (3): ik(), nk(), sk()

### Community 104 - "ik"
Cohesion: 0.25
Nodes (3): cacheUserLanguage(), po(), remove()

### Community 105 - "Ri"
Cohesion: 0.29
Nodes (6): AT(), Br(), dF(), iF(), Vr(), yF()

### Community 106 - "CardRenderer.jsx"
Cohesion: 0.28
Nodes (4): NotFound404(), CardRenderer(), slot, theme

### Community 107 - "manifest.json"
Cohesion: 0.25
Nodes (7): background_color, display, icons, name, short_name, start_url, theme_color

### Community 108 - "AT"
Cohesion: 0.25
Nodes (6): fU(), gU(), iU(), kB(), nU(), tU()

### Community 109 - "gU"
Cohesion: 0.29
Nodes (8): createTable(), createTableIfNotExists(), dropTable(), listTables(), loadTable(), Ma(), tableExists(), updateTable()

### Community 111 - "Yo"
Cohesion: 0.33
Nodes (4): aw(), iW(), oW(), sW()

### Community 115 - ".updateState"
Cohesion: 0.40
Nodes (4): execute(), finally(), getPromise(), tV()

### Community 116 - "ExampleInstrumentedTest.java"
Cohesion: 0.60
Nodes (3): ExampleInstrumentedTest, Test, RunWith

### Community 119 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, eject, start, test

### Community 120 - "AnswerInput.jsx"
Cohesion: 0.27
Nodes (6): AnswerInput(), bodyCls(), FreehandPad(), ListenButton(), buttons, RatingButtons()

### Community 121 - "canUseFreeWeak"
Cohesion: 0.40
Nodes (3): mockDeleteAccount, part, theme

### Community 123 - "gradlew"
Cohesion: 0.83
Nodes (3): gradlew script, die(), warn()

## Knowledge Gaps
- **201 isolated node(s):** `short_name`, `name`, `icons`, `start_url`, `display` (+196 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `r()` connect `cardSlice.js` to `settingsSlice.js`, `SettingsPage.jsx`, `settingsSlice.js`, `ImportView.jsx`, `useImportLogic.js`, `srs.js`, `settingsSlice.js`, `store.js`, `supabaseClient.js`, `demoMode.js`, `useImportLogic`, `progressSlice.js`, `na`, `Cb`, `._debug`, `Da`, `ac`, `ki`, `fM`, `v`, `xs`, `DeckHeaderSection.jsx`, `ml`, `aV`, `rB`, `.then`, `mount`, `.add`, `gq`, `jj`, `l`, `.create`, `.unsubscribe`, `Ro`, `.render`, `.forEach`, `cj`, `dk`, `go`, `ik`, `AT`, `getPromise`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Why does `useImportLogic()` connect `useImportLogic.js` to `activitySlice.js`, `selectActiveTheme`, `dependencies`, `index.js`, `cardSlice.js`, `activitySlice.js`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Why does `concat()` connect `settingsSlice.js` to `settingsSlice.js`, `SettingsPage.jsx`, `ImportView.jsx`, `srs.js`, `settingsSlice.js`, `cardSlice.js`, `store.js`, `supabaseClient.js`, `demoMode.js`, `useImportLogic`, `progressSlice.js`, `na`, `Cb`, `._debug`, `uo`, `Da`, `ac`, `ki`, `fM`, `v`, `xs`, `DeckHeaderSection.jsx`, `ml`, `aV`, `rB`, `ur`, `.then`, `cz`, `mount`, `.add`, `gq`, `.start`, `jj`, `l`, `Bo`, `.create`, `CharacterCard.jsx`, `bj`, `qr`, `.unsubscribe`, `Ro`, `.render`, `cj`, `go`, `nl`, `gU`, `Yn`, `Pk`, `ga`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 91 inferred relationships involving `i()` (e.g. with `.loopCharacterAnimation()` and `ao()`) actually correct?**
  _`i()` has 91 INFERRED edges - model-reasoned connections that need verification._
- **Are the 112 inferred relationships involving `r()` (e.g. with `ac()` and `.params_handler_proxy()`) actually correct?**
  _`r()` has 112 INFERRED edges - model-reasoned connections that need verification._
- **Are the 69 inferred relationships involving `o` (e.g. with `A()` and `ay()`) actually correct?**
  _`o` has 69 INFERRED edges - model-reasoned connections that need verification._
- **Are the 129 inferred relationships involving `n` (e.g. with `.map()` and `ac()`) actually correct?**
  _`n` has 129 INFERRED edges - model-reasoned connections that need verification._