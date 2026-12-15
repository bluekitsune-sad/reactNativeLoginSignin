# TODO

Living backlog for this repository. Move items to **Done** when finished.
todoAgent (the daily workflow) picks **one** item from the topmost section
that has actionable work — start with the MallMate section below.

## MallMate — mobile roadmap (top priority)

This repo is becoming the **MallMate** multi-mall app. The full blueprint
lives in [`MallMate_Project_Blueprint/`](./MallMate_Project_Blueprint/README.md)
(PRD, API spec, ERD, screen inventory, design system).

Rules for the factory:

- Work top-down; one item per task, following the blueprint docs linked in
  each item. Keep changes small and verifiable; update this file and the
  README footer when done.
- **All items below are mobile UI on mock data** (mock data lives in
  `src/mock/` — the single source, per AGENTS.md). No backend, no real
  payments.
- **If the top item needs something blocked or missing (owner decision,
  API keys, mall/map data), leave it unchecked, say why briefly in the PR
  body, and take the next actionable item instead.** The queue must keep
  moving without waiting.

### Stage A — foundation

- [x] **Load the Inter font family** for MallMate typography (bundled TTF
      or `@expo-google-fonts/inter`) in `App.js`. Blueprint:
      `04-mobile/DESIGN_SYSTEM.md`. (Done via
      `@expo-google-fonts/inter`: Inter 400/500/600/700 added to
      `CustomFonts.js` so `App.js`'s `useFonts` loads them; the names
      were first exposed through `Fonts.js`, which was later deleted
      with the legacy scaffold — `Theme.js` `fontFamily` now maps to
      the concrete loaded font names directly.)
- [x] **MallMate base component kit** in `src/components/mallmate/`:
      Button (default/pressed/disabled/loading), TextInput, Card,
      SectionHeader, ListRow, Badge ("Sponsored"/"Featured"), StatusChip,
      EmptyState, ErrorState (with retry), LoadingState. Theme theming from
      `Theme.js` only; 44–48px touch targets; export via the barrel.
      Blueprint: `04-mobile/DESIGN_SYSTEM.md` component states. (Done: all
      10 components + `mallmate/index.js` barrel, re-exported from
      `src/components/index.js`; pressed/disabled/loading/focused/invalid
      states implemented per the design system.)
- [x] **Bottom tab navigation**: Home | Explore | Map | Rewards | Profile
      with placeholder screens (`src/screens/home/HomeScreen.js`, etc.),
      keeping the existing auth stack; after successful sign-in navigate to
      the tabs. Blueprint: `04-mobile/SCREEN_INVENTORY.md`, PRD section 4.
      (Done: `MainTabNavigator` with themed tab bar + Ionicons; placeholders
      under `src/screens/{home,explore,map,rewards,profile}/`; stack screen
      `Main`; `SigninScreen` uses `navigation.replace("Main")` on success.)
- [x] **Mall selector screen** with mock data for one mall (LuckyOne:
      name/logo/hours); persist the selection in a small `MallContext`
      readable by other screens. Blueprint: PRD section 5.2. (Done:
      `src/mock/malls.js` (LuckyOne + mock capability map, logo as
      placeholder initial — real branding is blocked pending permission),
      `MallProvider`/`useMallManagement` in `src/utils/mallData.js` with
      AsyncStorage persistence via new `StorageService` mall helpers,
      `MallSelectorScreen` stack route, current-mall bar on Home.)
- [x] **Capability-driven home skeleton**: render only ENABLED capability
      cards for the selected mall (use `src/constants/Capabilities.js` and
      mock config); hide DISABLED, label DEGRADED. Blueprint: PRD 5.3.
      (Done: `CapabilityMeta` title/description/icon registry +
      `CapabilityCard` kit component with "Limited" StatusChip for
      DEGRADED; Home grids ENABLED/DEGRADED cards from the selected
      mall's mock capability map, hides DISABLED, empty fallback.)
- [x] **Typed API client helper**: axios wrapper using `ApiContants` base
      URL and the services error envelope `{status, message, data}`;
      document it in AGENTS.md. Blueprint: `03-api/API_SPEC.md`. (Done:
      `src/services/apiClient.ts` — shared axios instance + `get`/`post`/
      `put`/`patch`/`del` that never throw and always resolve to the
      envelope; typed as `ApiEnvelope` in `src/types/api.ts`; barrel
      export; usage documented in AGENTS.md "API client helper".)

### Stage B — identity and profile

- [x] **Re-skin the auth screens** (Signin, Signup, ForgotPassword) to the
      MallMate theme + Inter (replace Colors.js usage with `Theme.js` on
      those screens only; behaviour unchanged). Blueprint: DESIGN_SYSTEM.
      (Done: all three screens use `MallMateTheme` tokens + Inter via
      `Theme.fontFamily`; dark Midnight Graphite background, emerald
      primary CTAs via the kit `Button` (loading state kept), 44–48px
      back targets; validation, service calls and navigation unchanged.)
- [x] **Profile tab**: profile header (mock user), rows for Orders,
      Favorites, Settings, Help, Privacy — placeholders that navigate.
      Blueprint: SCREEN_INVENTORY 60–64. (Done: profile header shows the
      signed-in user (or a mock guest) with avatar initial; ListRow
      entries for Orders/Favorites/Settings/Help/Privacy navigate to a
      shared `ProfilePlaceholderScreen` stack route.)
- [x] **Settings + notification preferences**: static toggles with marketing
      consent wording; local state only. Blueprint: PRD 5.15. (Done:
      `SettingsScreen` with local `useState` toggles for order/payment
      updates, loyalty activity, event reminders, merchant alerts, plus an
      optional marketing-offers consent row; Profile → Settings navigates
      there. No persistence or backend sync yet.)
- [x] **First-boot onboarding slides**: on first launch show a 2–3 page
      introduction before Sign in (owner decision, issue #12 2026-10-30:
      "on first boot always show a 2 to 3 page introduction then
      signin/login"), persist a seen-flag so later launches skip straight
      to the auth flow — or straight into the restored session (session
      restore shipped 2026-12-04: an existing user boots into Main and
      never sees onboarding). Blueprint: SCREEN_INVENTORY "Onboarding and
      identity" #2 (optional onboarding slides). Presentation only —
      preview copy via `t()` keys (en+ur), no backend. (Done 2026-12-04:
      `src/screens/onboarding/OnboardingScreen.js` — three presentation-
      only slides (storefront/deals/maps icon badges, Inter copy via new
      `onboarding.*` t() keys en+ur, page dots exposed as a progressbar
      a11y label with the slide title, Skip on slides 1–2, Next → Get
      started) that persist the `onboardingSeen` flag through new
      StorageService helpers (never-reject, default false) and then
      `navigation.replace("Signin")`. RootNavigator now gates on the flag
      read alongside session hydration and boots: persisted session →
      Main, else seen → Signin, else Onboarding; the route is registered
      first, added to `RootStackParamList` and to the capture script.
      Tests: boot suite split into three cases (first-boot Onboarding /
      seen → Signin / session wins over onboarding), new OnboardingScreen
      suite (render, advance-to-Get-started, Skip, progress a11y), +5
      StorageService cases (round-trip, unexpected value, never-reject).
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test -- --ci` — 445/445 across 73 suites (was 435/435 across
      72), `npx expo export:web` exit 0 (documented reanimated warning
      only), `node scripts/capture-screens.mjs --skip-export` — 38/38
      including the new onboarding capture, spot-checked as rendered UI.)

### Stage C — home and discovery

- [x] **Multi-mall mock data + switching**: add a second mock mall with a
      different capability map; switching refreshes mall-scoped screens,
      shows the new mall identity, and never leaks previous-mall content.
      Blueprint: PRD 5.2, SCREEN_INVENTORY flow "Switch mall". (Done:
      second mock mall `Harbour Walk Plaza` with a retail/events-only
      capability map; `selectMall` always re-resolves from `MALLS` by
      slug; Home remounts its content via `key={slug}` and shows the new
      name/address/hours.)
- [x] **Home content sections (mock)**: category shortcuts,
      featured/sponsored carousel with visible "Sponsored" badge, active
      discounts section, events section — all driven by mock data and
      capability flags. Blueprint: SCREEN_INVENTORY 11–16, PRD 5.5.
      (Done: `src/mock/homeContent.js` holds per-mall mock categories,
      sponsored/featured campaigns, discounts and events; each entry is
      capability-gated and expired campaigns/offers are filtered by date;
      HomeScreen renders Browse chips, a Featured carousel with mandatory
      Sponsored/Featured badges, Active discounts and Events sections —
      tapping any of them routes to the Explore tab placeholder for now.)
- [x] **Explore landing**: categories grid/list + entries to restaurant and
      outlet lists. Blueprint: SCREEN_INVENTORY 18. (Done: ExploreScreen
      shows a mall-scoped search entry point, capability-gated directory
      ListRows — Restaurants, Outlets, Food court, Offers, Events — and a
      category grid; entries route to the existing placeholder stack screen
      until list screens land. Mock explore directories/categories added per
      mall in `src/mock/homeContent.js` via `getExploreContent`.)
- [x] **Search UI**: search bar, suggestion rows, results list (mock),
      distinct empty-results vs error states. Blueprint: PRD 5.7,
      SCREEN_INVENTORY 10, 19. (Done: `SearchScreen` stack route with kit
      TextInput, debounced mock search over per-mall merchants
      (`src/mock/merchants.js` — name/category/cuisine/tags/offer keywords,
      capability-gated), suggestion rows when idle, Loading/Error/Empty
      states; query `!error` simulates a recoverable failure so the error +
      retry path is reachable. Explore's search bar now opens Search.)
- [x] **Filter bottom sheet**: category, cuisine, open-now, floor, price —
      mock filtering applied client-side; "clear filters" affordance.
      Blueprint: SCREEN_INVENTORY 20. (Done: kit `FilterSheet` Modal
      bottom sheet with pill option groups + Clear all/Show N footer;
      Search results gained a Filters button with active-count badge and a
      Clear-filters text action. Options are derived from the current mock
      result set; filtering is pure client-side via
      `applyMerchantFilters`. Filtered-empty is a distinct state from
      unfiltered empty.)
- [x] **Restaurant list + outlet list screens** with pagination pattern and
      loading/empty/error states (mock pages). Blueprint: SCREEN_INVENTORY
      21–22. (Done: shared `MerchantListScreen` registered as
      `RestaurantList`/`OutletList` stack routes; Explore directories for
      restaurants/outlets now navigate there. Mock
      `fetchMerchantListPage` paginates capability-gated merchants
      (page size 4, simulated latency, first attempt per mall+kind fails
      once so error+retry is reachable); infinite scroll with inline
      load-more retry, pull-to-refresh, capability-unavailable and
      empty-list states. Extra mock merchants added so lists span
      multiple pages.)
- [x] **Merchant detail page**: name, logo, category, floor/location,
      hours + open-now status, active offers, tags, contact placeholder,
      map-destination link placeholder. Blueprint: PRD 5.4, SCREEN_INVENTORY
      23. (Done: `MerchantDetailScreen` registered as `MerchantDetail`,
      mall-scoped via `getMerchantDetail` mock resolver — initials logo
      placeholder (branding blocked), open-now StatusChip + hours card,
      tags, active offers with expired ones filtered upstream, placeholder
      contact rows with an approval note, map-destination and menu
      placeholder rows. Entry points rewired: merchant lists and search
      results now open the detail page.)
- [x] **Menu/product list + item detail** for a mock merchant (sections,
      item cards, price display with tabular numerals). Blueprint:
      SCREEN_INVENTORY 24–25. (Done: `MenuScreen` + `MenuItemScreen`
      registered as `Menu`/`MenuItem`; mock menus with sections/items for
      four LuckyOne merchants (`src/mock/menus.js`), `formatPrice`
      (PKR grouping) with `fontVariant: tabular-nums`, sold-out chip and
      availability status, browse-only notes (ordering blocked). Merchant
      detail "View menu" row now opens the menu.)
- [x] **Offer detail + terms sheet**: discount types (%, fixed, BOGO) as
      mock offers with dates/eligibility/terms shown; expired offers hidden.
      Blueprint: PRD 5.8, SCREEN_INVENTORY 26. (Done: shared offer
      catalogue `src/mock/offers.js` (PERCENTAGE/FIXED_AMOUNT/BOGO with
      validity, eligibility, terms; expired hidden by every resolver —
      Home discounts and merchant offers now resolve into it, removing
      the earlier duplicated offer summaries). `OfferDetailScreen`
      registered as `OfferDetail`: headline by type, merchant link,
      validity dates, eligibility list, terms bottom sheet; expired id
      shows an unavailable state. No redemption logic.)
- [x] **Favorites tab**: local favorites (AsyncStorage) for mock merchants,
      empty state. Blueprint: SCREEN_INVENTORY 27. (Done: it's a stack
      screen, not a new bottom tab — the tab bar order is fixed by the
      blueprint. `FavoritesProvider` context persists merchant ids via
      `StorageService` ("favoriteMerchantIds"); merchant detail header
      heart toggles a favorite; Profile → Favorites opens the list
      (mall-scoped rows, remove via trailing heart, empty state explains
      how to save).)
- [x] **Organic top-selling section** on Home using MOCK numbers with the
      mandatory disclosure ("based on app orders only"), separated
      restaurant vs retail. Presentation only — no ranking logic (blocked).
      Blueprint: PRD 5.6, SCREEN_INVENTORY 13. (Done: `topSelling` mock
      block per mall in `src/mock/homeContent.js` (disclosure + separate
      restaurant/retail lists), capability-gated via `getHomeSections`;
      HomeScreen "Popular now" section renders ranked mock rows with the
      mandatory "Based on completed app orders only… Not total mall sales"
      disclosure. No ranking computation.)

### Stage D — food court (presentation only; session logic is blocked)

- [x] **Food-court overview**: mock seating map/zone list, "scan to sit"
      entry point (placeholder), capability-gated. Blueprint:
      SCREEN_INVENTORY 28. (Done: `src/mock/foodCourt.js` (LuckyOne venue +
      zones with static seat counts, `getFoodCourtOverview` capability-gated
      on `food_court`, `getZoneStatus` Open/Busy/Full from mock counts);
      `FoodCourtScreen` stack route with venue summary, mock-data
      disclosure, zone cards with accessible-seating badges, and a
      "scan to sit" card reflecting the `seat_sessions` capability —
      disabled/unavailable state when either capability is off. Explore's
      Food court directory entry now opens it.)
- [x] **Seat session screens (mock flow)**: scan-permission explainer,
      seat confirmation, active session card, ended/expired screen, and
      error states (invalid/occupied/unavailable) driven by mock data.
      Pure presentation — no QR validation, no session rules (open
      decisions #9/#10). Blueprint: SCREEN_INVENTORY 29–33. (Done:
      `src/mock/seatSessions.js` demo scan targets + `resolveMockScan`
      standing in for the backend and `createMockSession` for a
      display-only session; five stack routes — SeatScan (camera-permission
      explainer + demo codes), SeatConfirm, SeatSession (active card with
      end/expiry actions), SeatSessionEnd (ended vs expired), SeatHelp
      (invalid/occupied/unavailable/stale copy). Food-court "scan to sit"
      opens the flow; LuckyOne's `seat_sessions` mock capability flipped to
      ENABLED so the preview is reachable (Harbour Walk stays DISABLED to
      show gating). No session rules enforced.)

### Stage E — maps and events (placeholder assets; no live positioning)

- [x] **Floor selector + static floor map**: floor list, placeholder map
      image with POI pins, and a clear "map data unavailable" state.
      Blueprint: SCREEN_INVENTORY 43–44, 50; PRD 5.12. (Done:
      `src/mock/floors.js` (LuckyOne floors G/1/2/3 with
      percentage-positioned POI pins, Terrace unpublished; Harbour Walk
      floors all unpublished); `FloorMapScreen` stack route — floor chips,
      dashed placeholder plan with tappable POI pins + detail card,
      "map data unavailable" card for unpublished floors, "Limited" chip
      when indoor_navigation is DEGRADED, unavailable state when DISABLED,
      and an explicit no-live-positioning disclaimer. Map tab is now a
      capability-gated landing that opens the floor map.)
- [x] **Destination search + route preview (mock)**: search POIs, show
      destination detail, manual start-point picker, static route preview.
      Never claim live positioning. Blueprint: SCREEN_INVENTORY 45–49.
      (Done: `src/mock/navigation.js` (published-POI destinations, curated
      start points, deterministic static route steps; "!error" query
      simulates a recoverable search failure; capability-gated on
      indoor_navigation). Four stack routes — DestinationSearch (idle
      suggestions + debounced search + empty/error states),
      DestinationDetail (category/floor card + "Get directions"),
      StartPointSelect (manual start picker, explainer that live
      positioning is off), RoutePreview (from/to summary card + numbered
      directions + preview-build note). Map tab gained a "Find a
      destination" entry. No pathfinding, no live positioning.)
- [x] **Events list + event detail** on mock events (title, image, time,
      location, registration-link placeholder; expired events hidden).
      Blueprint: PRD 5.14, SCREEN_INVENTORY 54–55. (Done:
      `src/mock/events.js` shared catalogue (LuckyOne market/workshop +
      Harbour Walk art walk + one expired fixture; `getEventList`
      capability-gated with expired filtered, `getEventById` resolves
      active-only). `EventsScreen` + `EventDetailScreen` stack routes —
      placeholder banners (icon + tone, no real creative assets),
      detail with time/location/organizer/capacity card, About section
      and a Register/tickets placeholder row (handoff not wired — 56).
      Home Events section and Explore's Events directory now open the
      real screens; Home events resolve from the catalogue, removing the
      duplicated light summaries.)

### Stage F — rewards and orders (display only; logic is blocked)

- [x] **Rewards dashboard + ledger list (mock)**: points balance card and
      ledger rows (earn/redeem/reverse types) from mock data. No earning,
      redemption, or balance logic (loyalty blocked). Blueprint:
      SCREEN_INVENTORY 57–58, PRD 5.11. (Done: `src/mock/rewards.js`
      (LuckyOne balance/pending/expiring + EARN/REDEEM/REVERSE ledger
      incl. a pending entry and a reversal; Harbour Walk empty);
      Rewards tab rebuilt as the dashboard — balance card with tabular
      numerals and mock-data disclosure, Activity ledger rows with
      per-type icons/points signs and a Pending chip, empty-ledger state.
      Capability-gated on loyalty: unavailable state when DISABLED;
      LuckyOne's mock loyalty flipped to ENABLED so the preview is
      reachable, Harbour Walk stays DISABLED to show gating. No
      earn/redeem logic.)
- [x] **Order history + order detail timeline (mock)**: list of mock orders
      and a status timeline using the PRD state names; clear pending vs
      confirmed states. No checkout or payments (blocked). Blueprint:
      PRD 5.10, SCREEN_INVENTORY 40–41. (Done: `src/mock/orders.js` (four
      LuckyOne mock orders covering in-progress PREPARING, completed,
      cancelled and payment-failed flows; states/timeline use the PRD 5.10
      names with `ORDER_STATE_META` labels/tones and an "expected next
      step" hint for active orders; capability-gated on online_ordering —
      Harbour Walk DISABLED shows the unavailable state).
      `OrderHistoryScreen` + `OrderDetailScreen` stack routes — history
      rows with current-state StatusChip, detail with status timeline
      (current step chip + pending next step), items with tabular-nums
      totals, preview-build notes. Profile → Orders now opens the real
      history screen. No checkout, payment or transition logic.)

### Stage G — quality and polish

- [x] **Jest setup** (`jest-expo`) + first tests: typed API client envelope
      helper and `MallContext` switching; `npm test` script. Blueprint:
      `07-delivery/ROADMAP_AND_BACKLOG.md` Phase 1. (Done: `jest-expo@~50`
      preset + `jest`, `react-test-renderer`, `@testing-library/react-native`
      devDependencies; `npm test` script; AsyncStorage mapped to its jest
      mock via `moduleNameMapper`. First suites: `src/services/__tests__/
      apiClient.test.js` (envelope passthrough/wrapping, never-throws
      failure paths, method/data wiring — axios mocked) and
      `src/utils/__tests__/mallData.test.js` (default mall, slug switch,
      unknown-slug ignored, object re-resolution). 12 tests, all passing.)
- [x] **i18n groundwork**: `expo-localization` + string catalog (English),
      RTL-ready layout audit of new screens (no hardcoded left/right where
      avoidable). Full Urdu translation is a later decision. PRD section 10.
      (Done: `expo-localization` installed (config plugin added to
      app.json); `src/i18n/` with the English catalog `en.js` (grouped
      common/mall/search/orders/rewards keys with `{placeholder}`
      interpolation) and a `t()` helper that detects the device locale,
      falls back to English, returns the key for unknown strings and never
      throws; `isRTL()` for known RTL language codes. RTL audit: all
      marginLeft/Right + paddingLeft/Right in the MallMate kit and new
      screens converted to logical marginStart/End + paddingStart/End (32
      files); two absolute left/right offsets (Signin logo, search filter
      badge) converted to start/end. Map POI pin coordinates stay physical
      (data positions). `t()` covered by unit tests. Screens still render
      English literals directly — adopting `t()` screen-by-screen is
      follow-up work when translations land.)
- [x] **Adopt `t()` across MallMate screens**: the i18n groundwork ships
      the catalog + helper but screens still render English literals;
      migrate them to `t()` keys (one area per task). (Decision made:
      owner answered "sure add language translations" on issue #9, so
      English + Urdu is scheduled per PRD 10. Progress: the Urdu catalog
      `src/i18n/ur.js` now ships — mirrors `en.js` key-for-key with
      placeholder parity enforced by tests, registered in `CATALOGS`, and
      `t()` accepts an optional locale override. The auth area (Signin,
      Signup, ForgotPassword) is fully migrated to `t()` keys, including
      validation strings and accessibility labels — plus their remaining
      physical marginRight/Left margins
      converted to marginEnd/Start for RTL. The phone-OTP screens
      (RegisterPhone/Verification/CountryPicker) also shipped on t() keys
      (`otp.*`), and the Profile area (Profile, Settings,
      ProfilePlaceholder) is migrated on `profile.*` keys (rows use
      title/subtitle key pairs translated at render), followed by the
      Events area (Events + EventDetail) on `events.*` keys (interpolated
      mall/organizer/capacity strings), then the Home area (HomeScreen +
      MallSelectorScreen) on `home.*` keys plus new `mall.*` hours/choose
      strings (section headers, badge/scope labels, mall-bar a11y
      interpolation, empty states; mock data strings stay in the mock
      catalogues), then the Explore area (ExploreScreen +
      MerchantListScreen) on `explore.*` keys (search entry, directory/
      category placeholders, open/closed chip, paging footer with
      singular/plural list-end, loading/error interpolations; mock
      directory titles and LIST_KIND_META copy stay in the mock), then
      the Search area (SearchScreen — the kit `FilterSheet` stays for
      the kit-defaults pass) on the extended `search.*` keys (suggestion
      header, searching/error states, interpolated no-results message,
      filtered-empty state, singular/plural results count, clear-filter
      actions, filter-button a11y, open-now subtitle tag), then the Maps
      area (MapScreen, FloorMapScreen, DestinationSearchScreen,
      DestinationDetailScreen, StartPointSelectScreen, RoutePreviewScreen)
      on a new `maps.*` group (tab landing, floor selector + POI pins,
      destination search/detail, manual start picker, static route
      preview + disclaimers; reuses common.goBack / search.* state
      strings / mall.mapsUnavailable where the copy matched), then the
      Food court area (FoodCourtScreen + the five seat-session screens)
      on a new `foodCourt.*` group (venue overview, scan-to-sit gating,
      seating zones with interpolated seat counts, camera-permission
      explainer + demo codes, confirm/start, active-session card,
      ended/expired outcomes via key pairs, help actions; mock
      SEAT_HELP_COPY / zone status labels stay in the mock), then the
      Rewards area (RewardsScreen) on the `rewards.*` keys (unavailable
      state with mall interpolation, balance-card labels + a11y point
      counts, pending/expiring chips with interpolated counts and date,
      mock disclosure, Activity header and empty-ledger message; reused
      `maps.limited` for the degraded chip; mock ledger titles/contexts
      stay in the mock), then the Orders area (OrderHistoryScreen +
      OrderDetailScreen) on the `orders.*` keys (list title/empty with
      mall interpolation, mock disclosure, order-code header,
      unavailable states, timeline/items section titles, Current and
      expected-next-step copy, interpolated item lines and Total label;
      mock ORDER_STATE_META labels/descriptions, state codes, fulfilment
      and service messages stay in the mock), then the mallmate kit
      defaults (ErrorState default title/retry, LoadingState default
      message, Button loading a11y, CapabilityCard degraded chip, and
      the FilterSheet that earlier passes deferred — sheet title, close
      a11y on backdrop + button, Category/Cuisine/Open now/Floor/Price
      group titles, open-now pills, Any option, Clear all / Show N /
      Apply footer) on new generic `common.*` keys. Done: every MallMate
      screen and kit default renders via `t()`; new strings added later
      go straight into `en.js` + `ur.js` (parity enforced by tests).
      Mock-catalogue strings stay untranslated by design.)
- [x] **App identity**: rename app (app.json) to MallMate, placeholder
      icon/splash, remove `user_logsignin`. (Done: app.json `name` →
      "MallMate", `slug` → "mallmate", `userInterfaceStyle` → dark;
      splash + adaptive-icon background retinted to Midnight Graphite
      `#101418` to match Theme.js. Existing placeholder icon/splash images
      kept — real branding is blocked pending owner permission.
      package.json `name` → "mallmate".)
- [x] **Accessibility pass on new MallMate screens**: 44–48px targets,
      dynamic-type friendly layouts, no color-only status, accessible
      labels on icon buttons. Blueprint: DESIGN_SYSTEM rules. (Done: full
      audit of the mallmate kit + 30 MallMate screens against the
      DESIGN_SYSTEM rules. Already compliant: icon-only controls all have
      labels/roles, no color-only status, the Settings `Switch` is
      labelled, no `allowFontScaling={false}`. Fixed: `accessibilityRole
      ="header"` on every screen/section title (~25 Texts incl. the kit
      `SectionHeader`), mall-selector cards now expose
      `accessibilityState.selected` (via a new `Card` prop passthrough;
      the decorative checkmark is hidden from screen readers), floor-map
      POI pins got `hitSlop` (30px → ≥44px touch area), modal backdrops
      (filters, offer terms) got `accessibilityRole="button"`, and the
      search filter-count badge uses `minHeight` + padding so it can't
      clip at large font scales. Verified: `npm run lint` (0 errors;
      changed files clean), `npm run typecheck`, `npm test` — 18/18.)
- [x] **Screenshots for new screens**: create the capture script
      (`scripts/capture-screens.mjs` does NOT exist yet — earlier wording
      assumed it did) to walk the MallMate screens (tabs, merchant, offer)
      into `output/` once the local capture pipeline works (workflow
      pending; needs a device/emulator or Expo web runner). (Done:
      `npm run capture:screens` runs the local pipeline with zero new npm
      dependencies — `expo export:web` (webpack) → tiny static SPA server
      → headless Chrome/Chromium (`$CHROME_PATH` or a detected system
      binary) with `--screenshot` per screen. The navigator gained a
      web-only `linking` config so deep-link URLs (`/Main/Home`,
      `/MerchantDetail?merchantId=…`) restore navigation state; native
      behaviour unchanged. Walks 26 screens (tabs, merchant/menu, offer,
      events, food court, maps/route preview, orders, settings) into
      `output/screens/` (gitignored), with `--skip-export`/`--only`/
      `--out` flags and non-zero exit on any failed/tiny capture.
      Verified end-to-end here: 26/26 PNGs captured and spot-checked as
      real rendered UI. No CI workflow added — that's still pending a
      runner decision.)

### Docs debt (found in the 2026-10-20 analysis pass)

- [x] **AGENTS.md stale "stubbed screens" paragraph**: it listed
      `SignupScreen`/`ForgotPasswordScreen` as non-existent stubs — both exist
      and are registered; only the phone-verification pair is parked (issue
      #9). (Found + fixed in the same run.)
- [x] **README stale claims**: the features list still advertised "Facebook /
      Google social sign‑in buttons (UI only, not wired up)" (removed from
      `SigninScreen` in `7db84a0`), the tech-stack row said React Native
      `0.73.4` (package.json: `0.73.6`), and the project-structure tree omitted
      `src/mock/`, `src/i18n/` and the `src/components/mallmate/` kit while
      labelling `constants/` as "mock data". (Found + fixed the same run:
      dead bullet dropped, version row corrected to `0.73.6`, tree refreshed
      against the current `src/` layout.)
- [x] **Boot font loading carries legacy weight (gated on the P1 legacy-kit
      direction)**: `CustomFonts.js` still preloads eight Poppins weights that
      only unused legacy components (`FoodCard`, `FlagItem`, …) reference — no
      screen renders them, and MallMate screens use Inter. Trim once the P1
      "post‑login main flow / retire unused components" question is answered.
      (Done 2026-10-21, same run as the legacy-scaffold removal below: the
      owner answered "remove the legacy stuff" on issue #9, so `CustomFonts.js`
      now loads only the four Inter weights, the nine Poppins TTFs are
      deleted, `Fonts.js` (Poppins/Inter name constants) had no remaining
      consumers and was removed, and the parked `FlagItem` was restyled onto
      `MallMateTheme` fonts so nothing references Poppins anymore.)

### Quality debt (found in the 2026-10-22 analysis pass)

- [x] **README intro still describes the removed food-ordering scaffold**:
      the opening paragraph (lines 3–10) calls this "A food-ordering style
      mobile app" whose "shipped flow today is a Sign In screen … for the rest
      of the food-ordering experience (restaurants, food, cart, bookmarks)",
      plus a three-screens status note — but that scaffold was deleted on
      2026-10-21 and the Features section right below says those
      services/components were removed. Rewrite the intro/status around
      MallMate and the current screen set. (Done 2026-10-22: title is now
      "MallMate (Expo)", the intro describes the multi-mall client with
      MallMate screens on `src/mock/` preview data, and the status note
      lists the real registered surface — auth + phone-OTP screens, the
      five bottom tabs, and their stack screens — instead of the removed
      food-ordering flow.)
- [x] **`RootStackParamList` misses the OTP routes**: the map's own doc
      comment says it mirrors `src/navigators/index.js`, yet
      `RegisterPhone`, `CountryPicker` and `Verification` (registered with
      the phone-OTP flow) are absent — converting those screens to `.tsx`
      would not type. Add them with the params callers actually pass
      (`flow: "register" | "login"`, `username`, `destination`, merged
      `country` as `unknown`). (Done 2026-10-22: the three routes added
      under Auth with every field optional — matching how each screen
      defaults missing params; `country` typed `unknown` for the
      CountryPicker merge, `flow` narrowed to `"register" | "login"`.)
- [x] **Screenshot script misses 11 registered routes**:
      `scripts/capture-screens.mjs` SCREENS still lists the 26 paths from
      2026-10-19 — no `Signup`, `ForgotPassword`, `RegisterPhone`,
      `Verification`, `CountryPicker`, `ProfilePlaceholder`, `OutletList`,
      or the four seat-session screens (`SeatConfirm`/`SeatSession`/
      `SeatSessionEnd`/`SeatHelp`) that registered later. Extend the list;
      the capture pipeline itself works (verified 26/26 when it shipped).
      (Done 2026-10-22: all 11 added with caller-accurate query params —
      OTP screens carry `flow`/`username`/`destination`, `OutletList`
      `kind=outlets`, `SeatHelp` a real `outcome` key, `SeatSessionEnd`
      `reason=expired`; `SeatConfirm`/`SeatSession` capture their designed
      missing-param states since object fixtures can't round-trip a URL
      query. Verified end-to-end in this environment: `node
      scripts/capture-screens.mjs` exported the web build and captured
      37/37 screens >5KB.)
- [x] **Three unreferenced i18n keys**: `common.noLivePositioning`,
      `mall.switchMall` and `rewards.basedOnAppOrders` are exported by
      `en.js` + `ur.js` but referenced nowhere outside `src/i18n/`
      (grep-verified across js/ts/tsx/mjs). Wire them where the copy
      matches or drop them from both catalogs (the parity test follows
      `en`). (Done 2026-10-22: `mall.switchMall` wired as the visible
      label on Home's switch-mall bar; `rewards.basedOnAppOrders` and
      `common.noLivePositioning` dropped — the top-selling disclosure is
      per-mall mock copy in `homeContent.js` and every map surface ships
      its own tailored disclaimer (`maps.tabNote`/`floorDisclaimer`/
      `searchDisclaimer`/`detailDisclaimer`/`staticPreviewDisclaimer`/
      `routeNote`). A full unused-key audit of all 278 keys plus a
      key-by-key grep found five more of the same class, also fixed:
      `rewards.emptyLedger` wired as
      the kit `EmptyState` title on the empty ledger (matches the
      OrderHistory title+message pattern), `common.close` wired to the
      hardcoded `label="Close"` in the offer terms sheet,
      `common.cancel`/`common.save`/`mall.selectedMall` dropped (no
      consumers; selection already shown by checkmark + a11yState).
      Re-audit: 0 unreferenced keys of 276. New debt from this audit
      queued below. (Count note: the pass handled 8 dead keys total —
      3 wired, 5 dropped.)
- [x] **Hardcoded English strings in two un-translated screens**: the
      Offer detail terms sheet still renders "No extra terms for this
      offer.", "Validity: …" and two `accessibilityLabel="Close terms"`
      strings, and Favorites shows "Saved on this device · …" — none go
      through `t()`. (Found while auditing unreferenced i18n keys; the
      sheet's Close button was fixed in that pass — the rest wants a
      small offer/favorites t() migration with en+ur keys.) (Done
      2026-10-22: full t() migration of both screens — new `offer.*`
      group (header, unavailable state, merchant a11y, Active chip,
      Eligibility/Terms sections, view-terms row + One/Many term count,
      checkout note, sheet title/close a11y/no-extra-terms/validity
      label) and `favorites.*` group (empty title/message with {mall},
      saved One/Many count, remove-from-favorites a11y); header title
      reuses `profile.favorites`, back buttons reuse `common.goBack`.
      en+ur mirrored (parity tests pass), 0 unreferenced keys of 293,
      offer-detail/favorites captures byte-identical to before (values
      unchanged — zero visual regression).)
- [x] **README "Backend configuration" section is duplicated**: the same
      content is stated twice back-to-back (lines ~111–128 vs ~129–155)
      — precedence list (env var → app.json → localhost fallback),
      app.json snippet and the "All endpoints … derived from this base
      URL" sentence all appear twice, and the first JSON snippet is a
      bare `"extra": {…}` fragment while the second is the full
      `{"expo": {…}}` object. Keep one merged version (the fuller one,
      minus the redundant sentences). (Done 2026-10-23: kept the fuller
      version — full `{"expo": {…}}` snippet, env-var launch example,
      `expo-constants` precedence wording — dropped the duplicate
      fragment/precedence list; the endpoints sentence now lists only
      the auth paths still wired in `ApiContants`/`AuthenticationService`
      (`/api/register`, `/api/getUser/`, `/api/user-exist`,
      `/api/refresh-token`) since the cart/food/bookmark services were
      deleted in the legacy removal. Markdown-only change — verified by
      re-read; lint/typecheck don't cover `.md`.)

### Quality debt (found in the 2026-10-23 analysis pass)

- [x] **No sign-out anywhere**: `UserProvider.resetUser` (clears context
      state + `StorageService.removeUser`) has zero consumers — a
      signed-in preview user can never end their session or return to
      Signin without clearing app storage. Add a Profile "Sign out" row
      wired to `resetUser` (local state only; no backend call). Pairs
      with the session-restore item above. (Done 2026-10-23: Profile
      gained a danger-toned "Sign out" `ListRow` (new optional
      `titleColor` prop on the kit row, `log-out-outline` icon +
      `MallMateTheme.color.error`) that calls `resetUser()` and then
      `navigation.reset({ index: 0, routes: [{ name: "Signin" }] })` —
      the RESET names a root-stack route, so it bubbles past the tab
      router (`useOnAction` → `onActionParent`) and clears the whole
      stack: no back-navigation into a signed-out session. New `t()`
      keys `profile.signOut`/`signOutSubtitle` in en + ur (parity
      enforced by tests). Local state only — no backend call, mall and
      favorites state untouched. Verified: `npm run lint` (0/0),
      `npm run typecheck`, `npm test` — 49/49 incl. a new ProfileScreen
      test asserting `removeUser` runs and navigation resets to
      Signin.)
- [x] **Dead `ApiContants` keys left over from the legacy removal**:
      `STATIC_IMAGE` (whole block), `ALL_RESTAURANTS`, `CART`, `FOOD`,
      `BOOKMARK_LIST`, `USER` and `ADDUSER` have zero consumers
      (grep-verified across `src/`, `scripts/`, `App.js`) since the
      restaurant/food/cart/bookmark/user services were deleted on
      2026-10-21. Remove them, keeping `BASE_API_URL`, `REGISTER`,
      `LOGIN`, `USER_EXIST` and `REFRESH_TOKEN` (used by
      `AuthenticationService` + `ApiClient`). (Done 2026-10-23: removed
      the `STATIC_IMAGE` block and the six dead endpoint keys; the
      default export is now `{ BACKEND_API, BACKEND_BASE_URL }` —
      `BACKEND_BASE_URL` kept since it builds `BASE_API_URL` and is the
      documented root-URL escape hatch. AGENTS.md's stale "unique keys"
      note reworded (it still named the removed keys). Re-grep: zero
      references outside TODO/README history. Verified: `npm run lint`
      (0/0), `npm run typecheck`, `npm test` — 49/49.)
- [x] **Dead first-time-use helpers in `StorageService`**:
      `setFirstTimeUse`/`getFirstTimeUse` (the `"isFirstTimeUse"` key)
      have zero consumers — leftovers from the removed onboarding
      scaffold. Remove. (Done 2026-10-23: both helpers removed from
      `src/services/StorageService.js` after re-grepping `src/`,
      `scripts/`, `App.js` and config files — zero references outside
      the service itself. Verified: `npm run lint` (0/0),
      `npm run typecheck`, `npm test` — 49/49.)

### Quality debt (found in the 2026-10-23 close-out analysis)

- [x] **`AuthenticationService` logs raw errors (login can print
      credentials) + leftover commented `test()` block**: every catch does
      `console.log(error)` — on a failed `login`, the axios error object
      carries `config.url`, which embeds the JSON-stringified
      `{username, password}` (the known GET-in-URL quirk), so credentials
      are printed to the dev console. Lines 71–88 also still hold the
      commented-out legacy `test()` block — the "removed dead test()
      endpoint" fix only commented it out, it was never deleted. Fix:
      delete the dead block; log only a safe digest (e.g.
      `console.warn(error?.message)`) or nothing — keep the
      `{status:false, message}` envelope contract unchanged and update
      `authenticationService.test.js` if it asserts the logging. (Done
      2026-10-24: deleted the dead `test()` block; all four catches now
      call a `logAuthError` helper that logs only
      `console.warn("AuthenticationService request failed:",
      error?.message)` — never the raw error object, so the credentials
      embedded in the login error's `config.url` can no longer print to
      the dev console. Envelope contract unchanged. New regression test
      in `authenticationService.test.js` asserts a failed login whose
      axios-like error carries credentials in `config.url` logs only the
      safe message — no "alice"/"secret" in console output. Verified:
      `npm run lint` (0/0), `npm run typecheck`, `npm test` — 50/50.)
- [x] **Dead `removeSelectedMallSlug` in `StorageService`**: zero
      consumers (grep-verified across `src/`, `scripts/`, `App.js`) — mall
      selection is only ever set, never removed. Remove the helper (same
      class as the first-time-use helpers removed 2026-10-23; re-add with
      a real "reset app data" feature if one lands). (Done 2026-10-24:
      helper + its barrel export removed after re-grepping `src/`,
      `scripts/`, `App.js` — zero references outside the service itself;
      no test asserted it. Verified: `npm run lint` (0/0),
      `npm run typecheck`, `npm test` — 50/50.)

### Quality debt (found in the 2026-10-24 close-out analysis)

- [x] **Merchant area never migrated to `t()`** — the "Adopt `t()`
      across MallMate screens" item claims every MallMate screen renders
      via `t()`, but `MerchantDetailScreen`/`MenuScreen`/`MenuItemScreen`
      have no `src/i18n` import and no `merchant`/`menu` key group in
      `en.js`/`ur.js`. ~30 hardcoded English strings (e.g.
      `accessibilityLabel="Go back"` — `common.goBack` exists and every
      other screen uses it; "Open now"/"Closed" — `explore.open/closed`
      exist; section titles Location/Hours/Active offers/Menu/Contact,
      "View menu", "Sold out", "Merchant not found"). Migrate the three
      screens onto new `merchant.*`/`menu.*` keys (en+ur, parity tests).
      (Done 2026-10-25: new `merchant.*` group (not-found title + {mall}
      message, favorite add/remove a11y with {merchant}, section titles
      Location/Hours/Active offers/Menu/Contact, map-destination
      placeholder, hours fallback/open-now/closed-right-now + "{status} ·
      mock hours" note, no-offers note, View menu row, Phone/Email
      contact subtitles, approval-only contact note) and `menu.*` group
      (title/{merchant} header + item-header variants, not-found/empty
      states with interpolation, Sold out, Available, browse-only notes
      for list + item, incl.-taxes note) added to en.js and mirrored
      key-for-key in ur.js. All three screens now render through `t()`
      (reusing `common.goBack` and `explore.closed` where the copy
      matched); mock-catalogue strings (names, tags, section titles)
      stay untranslated by design. Verified: `npm run lint` (0/0 after
      prettier --fix), `npm run typecheck`, `npm test` — 50/50.)
- [x] **AGENTS.md stale screens/conventions claims**: the architecture
      paragraph still says `RegisterPhoneScreen`/`VerificationScreen`
      "remain stubbed as comments (parked on owner question #9)" — both
      shipped 2026-10-21 (plus `CountryPickerScreen`), are exported and
      registered; and "JavaScript only (`.js`, JSX)" in Conventions
      contradicts the shipped `apiClient.ts`/`ProfilePlaceholderScreen.tsx`
      /`src/types/*.ts` and AGENTS.md's own TypeScript-migration note.
      Rewrite both so agents aren't misled. (Done 2026-10-25: the
      screens paragraph now states all auth screens shipped 2026-10-21
      — Signin/Signup/ForgotPassword + the phone-OTP trio
      RegisterPhone/Verification/CountryPicker (mock flow, issue #9) —
      and points at the MallMate area folders; Conventions now says
      "JavaScript‑first … TypeScript introduced incrementally under
      strict" matching the shipped `.ts`/`.tsx` slices. Markdown-only —
      verified by re-read plus grep that all three OTP screens are
      exported from the barrel and registered in the navigator; lint +
      typecheck still clean.)
- [x] **Sign-in "Remember me" toggle is decorative + a11y
      non-compliant**: `SigninScreen` renders `<ToggleButton size={0.5} />`
      with no callback; `ToggleButton` keeps `isActive` in its own state
      and never reports it, so the choice is never persisted or sent to
      `login()` (which only receives `{username, password}`). The touch
      target is 32×16px at that size with no `hitSlop` and the control has
      no `accessibilityLabel`/`accessibilityRole`/`accessibilityState` —
      violating the 44–48px + labelled-control rules the accessibility
      pass claims. Either wire it (local persistence only) or drop it from
      the form and README feature list; fix the target size + labels
      either way. (Done 2026-10-25: wired as local persistence — "Remember
      me" now remembers the USERNAME only (never the password) via new
      `StorageService.set/get/removeRememberedUsername` helpers
      ("rememberedUsername" key); on mount SigninScreen prefills the
      username and checks the switch when one is stored, and a successful
      sign-in stores/clears it based on the toggle. `ToggleButton` gained
      controlled `value`/`onValueChange` + `accessibilityLabel` props,
      `accessibilityRole="switch"` with `accessibilityState.checked`, and
      `hitSlop` so the 32×16px pill reaches a 44px vertical target; the
      username input is now controlled (`value={username}`) so prefill is
      visible. `login()` still only receives `{username, password}` — no
      credential storage, no backend sync. 4 new SigninScreen tests
      (labelled switch role/state toggle, prefill from storage, username
      stored on success when on / cleared when off). Verified: `npm run
      lint` (0/0), `npm run typecheck`, `npm test` — 54/54.)
- [x] **`AuthenicationService` barrel typo propagated to every consumer**:
      `src/services/index.js` imports/exports the misspelled
      `AuthenicationService` (file is `AuthenticationService.js`), and
      Signin/Signup/ForgotPassword screens copy the typo. Importing the
      correctly-spelled name silently yields `undefined`. Add an
      `AuthenticationService` alias (keep the old name briefly if needed),
      update the three screens, drop the typo from the barrel. (Done
      2026-10-25: barrel now imports/exports `AuthenticationService`
      correctly and the typo name is dropped — every in-repo consumer
      (Signin/Signup/ForgotPassword screens + their tests + the service
      test's local binding) was renamed in the same change, so no alias
      was needed; repo-wide grep finds zero remaining `Authenication`
      references outside this history. Verified: `npm run lint` (0/0),
      `npm run typecheck`, `npm test` — 50/50.)
- [x] **Dead code/dependency sweep**: `src/utils/Generator.js` (exports
      only `authHeader`, referenced nowhere — not even the utils barrel),
      `expo-status-bar` in package.json (zero imports; screens use RN's
      built-in `StatusBar`), `isRTL()` (only its own unit test consumes
      it), and `isTerminalOrderState` (re-exported from the mock barrel,
      used by no screen). Remove or wire each; re-verify `npm install`
      shrinkage is safe for Expo web export. (Done 2026-10-26: all four
      removed — `Generator.js` deleted (zero references), `expo-status-bar`
      dropped from package.json (1 package removed from the tree),
      `isRTL()` + its lone typeof-boolean test assertion dropped (logical
      `marginStart/End` props already handle RTL from the OS setting — no
      screen needed the helper), and `isTerminalOrderState` removed from
      `src/mock/orders.js` + barrel (the detail screen keys off
      `order.nextState`, computed from the still-private `NEXT_STATE_HINT`).
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test` — 53/53 (one fewer than before: the dropped isRTL
      assertion), and `npx expo export:web` still compiles and emits
      `web-build/` (the react-native-reanimated "Module not found" warning
      is pre-existing and documented in README — optional require inside
      gesture-handler, unrelated to this sweep).)
- [x] **README tech-stack row overstates icons**: claims
      "`@expo/vector-icons` (Ionicons, Feather, AntDesign, FontAwesome)"
      but `src/` only imports Ionicons + Feather. Correct the row.
      (Done 2026-10-25: row now lists only Ionicons + Feather —
      grep-verified the only two `@expo/vector-icons` import shapes in
      `src/`. Markdown-only — verified by re-read.)
- [x] **Coverage gap on the trickiest pure logic**: no suite for
      `StorageService` (JSON round-trip + array validation — historically
      bug-prone), `fetchMerchantListPage`/`applyMerchantFilters`
      (pagination + fail-first-attempt state machine), or
      `FavoritesProvider`. Add focused unit tests; 50/50 currently pass
      with these uncovered. (Done 2026-10-26: three new suites —
      `src/services/__tests__/storageService.test.js` (user JSON
      stringify/parse round-trip incl. the null cases, favorite-ids
      array validation dropping non-string/non-array/corrupt-JSON values,
      remembered-username + mall-slug round-trips);
      `src/mock/__tests__/merchants.test.js` (`applyMerchantFilters`
      all five dimensions + AND semantics + empty/no-mutation;
      `fetchMerchantListPage` fail-first-attempt per mall+kind,
      independent-kind failures, unknown-kind envelope, page 1/2 slicing
      with hasMore/total and no page overlap, past-end empty page, page-0
      clamp, DISABLED capability → empty page, DEGRADED still lists);
      `src/utils/__tests__/favorites.test.js` (hydration from storage,
      empty start, hydrate-empty on read rejection, toggle on/off with
      persistence assertions, falsy-id no-op, out-of-provider throw).
      Test isolation: each fetchMerchantListPage test owns a unique mall
      slug so the module-level fail-first Set stays deterministic.
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test` — 94/94 across 10 suites (was 53/53).)

### Quality debt (found in the 2026-10-26 close-out analysis)

- [ ] **No CI runs lint/typecheck/tests on PRs or pushes**: the only
      workflows (`.github/workflows/opencode.yml`, `opencode-cron.yml`)
      drive the agent; nothing verifies a push to `work` or the
      work → main PR with `npm run lint` / `npm run typecheck` /
      `npm test` — regressions land unverified by automation. Add a
      small `ci.yml` (push to work/main + pull_request: npm ci, lint,
      typecheck, test). Keep it read-only (no secrets, no deploy).
      (Blocked 2026-10-26 — see issue #11: `ci.yml` is written,
      verified (lint 0/0, typecheck clean, tests 94/94, YAML parses)
      but cannot be pushed — the run's `GITHUB_TOKEN` gets 403 on any
      `.github/workflows/*` change (git push and contents API; the
      Actions integration token never has the `workflows` permission).
      Full ready-to-apply file content is in issue #11. Once the owner
      lands the file (web UI or a privileged token), finish this item:
      add the README automation row + mark [x]. Re-probed 2026-11-16:
      a fresh branch with `ci.yml` written still cannot push — identical
      `workflows`-permission refusal; comment added to issue #11.
      Re-probed 2026-12-10: a fresh branch with the same `ci.yml`
      committed still hits the identical `workflows`-permission
      refusal on push — still blocked. Re-probed 2026-12-13: same
      ready-to-apply `ci.yml` committed on a fresh branch off `work`
      and pushed — identical refusal; still blocked. Re-probed
      2026-12-14: fresh branch off `work` with the same ready-to-apply
      `ci.yml` — identical refusal; still blocked; comment added to
      issue #11.)
- [x] **Module-private helpers exported unnecessarily**: `isCampaignActive`
      and `isOfferActive` (only used inside `src/mock/homeContent.js`, not
      re-exported by the mock barrel), and `MOCK_MERCHANTS` /
      `SEARCH_SUGGESTIONS` (only used inside `src/mock/merchants.js`).
      Grep-verified zero external imports. Drop the `export` keyword
      (keep the functions/data) so the public mock surface matches what
      screens actually consume — same class as the earlier dead-export
      sweeps. (Done 2026-10-26: all four `export` keywords dropped —
      re-grepped the whole repo first (only intra-file references plus
      TODO/README history mentions; the mock barrel's named export list
      doesn't include them). Verified: `npm run lint` (0/0),
      `npm run typecheck` (clean), `npm test -- --ci` — 94/94.)

### Quality debt (found in the 2026-10-27 analysis)

- [x] **AGENTS.md still claims "the existing hardcoded IPs are legacy
      debt"**: the API-paths bullet warns agents not to add more
      hardcoded hosts as if some remain, but grep across `src/` finds
      zero `192.168`/`10.0.` IPs — `ApiContants.js` resolves strictly
      from `EXPO_PUBLIC_BACKEND_URL` → `app.json` `extra.backendUrl` →
      `http://localhost:3001` (the hardcoded-IP cleanup shipped earlier).
      Reword the parenthetical so it warns against *new* hardcoding
      without implying current debt. (Done 2026-10-28: the bullet now
      says to resolve every path and the base URL from `ApiContants`
      with a "hardcoded-IP cleanup shipped; don't regress it" note —
      no longer implies current debt. Markdown-only — verified by
      re-reading the bullet plus re-grepping `src/`, `App.js` and
      `scripts/` for `192.168`/`10.0.` IPs: zero matches.)
- [x] **README automation table misdescribes `opencode.yml`, and the
      project-structure tree omits `CapabilityMeta.js`**: the table says
      the workflow triggers on "issues and `/opencode` comments", but
      `.github/workflows/opencode.yml`'s `on:` block also includes
      `pull_request` (opened/synchronize/reopened/ready_for_review) and
      `pull_request_review_comment`, and the workflow has a third
      `review-pr` job that reviews every OWNER PR — none of that is
      documented. The `constants/` tree line also lists
      Colors/Images/ApiContants/Theme/Capabilities/CustomFonts/
      CountryCode but misses the barrel-exported `CapabilityMeta.js`.
      Update the trigger cell (add the PR-review behaviour) and the tree
      line. Doc-only; verify by re-reading against the workflow `on:`
      block and `src/constants/index.js`. (Done 2026-10-28: the
      `opencode.yml` trigger cell now lists OWNER pull requests
      (opened/synchronize/reopened/ready_for_review) + PR review
      comments, and the description documents the `review-pr` job that
      reviews every OWNER PR against its base; the `constants/` tree
      line now includes `CapabilityMeta`. Verified by re-reading the
      workflow `on:`/`jobs:` blocks and `src/constants/index.js`
      (barrel exports `CAPABILITY_META` from `CapabilityMeta`.)

### Quality debt (found in the 2026-10-28 close-out analysis)

- [x] **Invalid Ionicons name `route-outline` — Route Preview's hero icon
      renders blank**: `src/screens/map/RoutePreviewScreen.js:52` uses
      `<Ionicons name="route-outline" … />`, but no such glyph exists in the
      installed `@expo/vector-icons` 14.1.0 Ionicons glyphmap (1338 glyphs;
      zero `route*` names). A glyphmap-verified sweep of every
      `Ionicons`/`Feather` `name` literal across `src/` + `App.js` found
      this is the only invalid icon name in the app — unknown names render
      an empty box, so the route-preview card shows no icon on every
      platform. Swap to a valid direction-ish glyph (`map-outline` and
      `navigate-outline` both exist; `signpost-outline` does not) and
      re-run lint/typecheck/tests. Optionally add a tiny test asserting
      every icon-name literal in the codebase exists in the packaged
      glyphmaps so this class can't regress. (Done 2026-10-29: hero icon
      swapped to `navigate-outline` (re-glyphmap-verified present);
      full-source sweep re-confirmed it was the only invalid name. New
      regression test `src/__tests__/iconNames.test.js` walks `src/` +
      `App.js`, extracts every `<Ionicons|Feather name="…">` literal and
      asserts each exists in the packaged glyphmaps — sanity-checked to
      fail on `route-outline` and pass on the fix. Verified:
      `npm run lint` (0/0), `npm run typecheck` (clean), `npm test` —
      95/95.)
- [x] **20 of 23 `Colors.js` tokens are dead**: grep across `src/`,
      `scripts/` + `App.js` finds only `DEFAULT_GREEN`/`DEFAULT_GREY`/
      `DEFAULT_WHITE` consumed (all three by the legacy `ToggleButton`);
      the other 20 (`DEFAULT_BLACK`, `DEFAULT_YELLOW`, `DEFAULT_RED`,
      `SECONDARY_*`, `LIGHT_*`, `FABEBOOK_BLUE` [sic], `GOOGLE_BLUE`,
      `INACTIVE_GREY`, `DARK_ONE`…`DARK_FIVE`) have zero consumers —
      leftovers from the removed food-ordering scaffold. Trim
      `src/constants/Colors.js` down to the three tokens `ToggleButton`
      needs (AGENTS.md already documents Colors.js as the legacy palette
      kept only for that component). Same dead-code class as the
      ApiContants/StorageService/mock-export sweeps. Verify by
      re-grepping `Colors\.` across the repo + lint/typecheck/tests.
      (Done 2026-10-29: the 20 dead tokens dropped — `Colors.js` now holds
      only `DEFAULT_GREEN`/`DEFAULT_GREY`/`DEFAULT_WHITE`; default export
      shape and token names unchanged so the barrel export and
      `ToggleButton` needed no edits. Re-grep across `src/`, `scripts/`,
      `App.js` + root configs: zero references to any removed token.
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test` — 95/95.)

### Quality debt (found in the 2026-10-29 analysis)

- [x] **20 unused mock-barrel exports (19 of them module-private)**: a
      barrel-usage sweep (every named export of `src/mock/index.js`
      checked against `import { … } from` sites across `src/`, `App.js`,
      `scripts/` and tests) finds 20 exports no screen or script imports:
      `EVENT_ICONS`, `FOOD_COURTS`, `MOCK_EVENTS`, `POI_ICONS`,
      `HOME_CONTENT`, `getContentForMall`, `toEventSummary`,
      `LEDGER_TYPES`, `MOCK_REWARDS`, `LIST_PAGE_SIZE`, `MERCHANT_DETAILS`,
      `MOCK_MENUS`, `MOCK_OFFERS`, `DESTINATION_SUGGESTIONS`,
      `OFFER_TYPES`, `formatOfferDate`, `getMerchantInitials`,
      `MOCK_ORDERS`, `ORDER_STATES`, `MOCK_SESSION_PREVIEW_MINUTES`
      (screens consume the resolvers, not the raw data). 19 of the 20 are
      referenced only inside their own defining module file;
      `LIST_PAGE_SIZE`'s sole external consumer is
      `src/mock/__tests__/merchants.test.js` (deep import). Shrink the
      barrel surface to what screens actually import and drop the `export`
      keyword from the now-module-private names — same class as the
      dc58039 four-helper sweep — but KEEP `LIST_PAGE_SIZE` exported from
      `merchants.js` (the test imports it) and keep every resolver/status/
      meta constant screens do use. Verify: re-grep each name,
      lint/typecheck/tests. (Done 2026-10-29: barrel (`src/mock/index.js`)
      re-export list shrunk to the 50 names screens/scripts actually
      import — the 20 dead names dropped from both the barrel's named
      imports and its export list; `export` keyword dropped from the 19
      module-private names across `events.js` (MOCK_EVENTS/EVENT_ICONS/
      toEventSummary), `floors.js` (POI_ICONS), `foodCourt.js`
      (FOOD_COURTS), `homeContent.js` (HOME_CONTENT/getContentForMall),
      `menus.js` (MOCK_MENUS), `merchants.js` (MERCHANT_DETAILS/
      getMerchantInitials), `navigation.js` (DESTINATION_SUGGESTIONS),
      `offers.js` (OFFER_TYPES/MOCK_OFFERS/formatOfferDate), `orders.js`
      (ORDER_STATES/MOCK_ORDERS), `rewards.js` (LEDGER_TYPES/
      MOCK_REWARDS) and `seatSessions.js`
      (MOCK_SESSION_PREVIEW_MINUTES); `LIST_PAGE_SIZE` kept exported from
      `merchants.js` for its deep-importing test, just no longer
      re-exported by the barrel. No behaviour change — data/functions kept,
      only visibility narrowed. Re-grep-verified every name before editing:
      only intra-module references + the barrel (+ the one test deep
      import). Verified: `npm run lint` (0/0 after prettier --fix),
      `npm run typecheck` (clean), `npm test -- --ci` — 95/95 across 11
      suites.)
- [x] **`useUserManagement`/`UserProvider` barrel re-exports are unused —
      four deep imports bypass the utils barrel**: `src/utils/index.js`
      exports both, but `SigninScreen`, `VerificationScreen` and
      `ProfileScreen` each do `import useUserManagement from
      "../utils/userData"` (default import) and `src/navigators/index.js`
      does `import { UserProvider } from "../utils/userData"` — deep
      relative paths that violate the AGENTS.md "import via the folder"
      rule and leave the barrel re-exports dead (the sibling contexts
      `MallProvider`/`FavoritesProvider` already import via the barrel).
      Switch the four sites to `import { useUserManagement } from
      "../utils"` / `import { UserProvider } from "../utils"` and run
      lint/typecheck/tests (the three screens have render tests that
      cover the import path). (Done 2026-10-29: the four app sites
      switched to barrel named imports — the three screens' default
      `import useUserManagement from "../utils/userData"` became
      `import { useUserManagement } from "../utils"`, and the navigator's
      `UserProvider` deep import became `import { UserProvider } from
      "../utils"` (ordered before the still-deep `../utils/favorites` /
      `../utils/mallData` sibling imports, which the navigator also
      keeps — the item's "siblings already use the barrel" claim only
      held for screens). The re-grep also found two test wrappers the
      item's count missed — `SigninScreen.test.js` and
      `ProfileScreen.test.js` deep-imported `UserProvider` too; both
      switched to `from "../../utils"` so zero `utils/userData` string
      references remain outside the module itself. Verified:
      `npm run lint` (0/0), `npm run typecheck` (clean), `npm test --
      --ci` — 95/95 across 11 suites.)

### Quality debt (found in the 2026-10-29 close-out analysis)

- [x] **Navigator deep-imports `FavoritesProvider`/`MallProvider`**: after
      the `UserProvider` barrel-import fix above, `src/navigators/index.js`
      is the only remaining consumer that bypasses the utils barrel —
      `import { FavoritesProvider } from "../utils/favorites"` and
      `import { MallProvider } from "../utils/mallData"` sit right below
      `import { UserProvider } from "../utils"`. Switch both to
      `import { FavoritesProvider, MallProvider } from "../utils"` (the
      barrel already re-exports both; every other screen imports context
      hooks via the folder). Same AGENTS.md "import via the folder" rule
      as the completed item. Verify: lint/typecheck/tests. (Done
      2026-10-30: the navigator's three separate context imports merged
      into one barrel import — `import { FavoritesProvider, MallProvider,
      UserProvider } from "../utils"` — removing the last two deep
      relative paths into `../utils/favorites` and `../utils/mallData`.
      The barrel already re-exported both providers; no other consumer
      bypassed it. Verified: `npm run lint` (0/0), `npm run typecheck`
      (clean), `npm test` — 95/95 across 11 suites.)

### Quality debt (found in the 2026-10-30 analysis)

- [x] **Three app-code imports still bypass barrels**: after the utils/mock
      barrel sweeps, `src/screens/mall/MallSelectorScreen.js:9`
      (`import { MALLS } from "../../mock/malls"`), `src/utils/mallData.js:3`
      (`import { MALLS } from "../mock/malls"`) and `src/components/FlagItem.js:4`
      (`import MallMateTheme from "../constants/Theme"`) still deep-import
      while `MALLS` and `MallMateTheme` are barrel-exported (every other
      MallMate consumer uses `from "../../constants"`). Switch to the folder
      imports. Test-file deep imports of internals are fine by precedent.
      Verify: lint/typecheck/tests. (Done 2026-10-30: the two `MALLS` sites
      now import from `../../mock` / `../mock` and FlagItem uses the named
      barrel import `import { MallMateTheme } from "../constants"`; the
      remaining `mock/malls` references are the mock barrel itself plus a
      test file (allowed by precedent). Verified: `npm run lint` (0/0),
      `npm run typecheck` (clean), `npm test` — 95/95.)
- [x] **Two unreferenced mock-barrel re-exports**: `FLOORS` and
      `getActiveOffersForMerchant` are exported from `src/mock/index.js` but
      their only importers are inside `src/mock/` (`navigation.js`,
      `merchants.js`) — nothing outside the folder imports either. Same class
      as the 2026-10-29 shrink: drop them from the barrel (keep the
      module-level exports for the intra-folder consumers). Verify:
      re-grep, lint/typecheck/tests. (Done 2026-10-30: both names dropped
      from the barrel's named imports and export list; `export const
      FLOORS` (floors.js) and `export const getActiveOffersForMerchant`
      (offers.js) kept for the intra-folder consumers `navigation.js` /
      `merchants.js`, which import them directly from the defining
      modules. Re-grep: zero references outside the defining modules,
      their intra-folder importers and TODO/README history. Verified:
      `npm run lint` (0/0), `npm run typecheck` (clean), `npm test` —
      95/95.)
- [x] **AGENTS.md/README stale claims**: (a) AGENTS.md says "Legacy screens
      still use `Colors.js`" — the sole consumer is the kit-adjacent
      `ToggleButton` (AGENTS.md itself says so correctly elsewhere); (b) the
      styling convention claims sizing uses "`Display.setWidth/setHeight`"
      but only `FlagItem` calls `Display` — no MallMate screen does, so the
      convention misleads; (c) README's key-modules row says the navigator
      "wraps the app in `<UserProvider>`" while it composes
      `MallProvider` + `FavoritesProvider` too. Realign the three docs with
      reality. Doc-only; verify by re-reading against `src/components/
      ToggleButton.js`, `src/navigators/index.js` and a Display usage grep.
      (Done 2026-10-30: (a) AGENTS.md MallMate bullet now says `Colors.js`
      "survives only for `ToggleButton` (the lone remaining consumer)";
      (b) the styling convention now says sizing uses plain RN values +
      Theme tokens, noting the `Display` helpers are only used by the
      legacy `FlagItem`; (c) the README key-modules row now says the
      navigator "composes `<UserProvider>`, `<MallProvider>` and
      `<FavoritesProvider>`". Reality re-verified by grep before editing:
      ToggleButton is the only Colors.js consumer, FlagItem the only
      Display caller. Markdown-only — verified by re-read; lint/typecheck
      unaffected (still clean), tests 95/95.)
- [x] **`StorageService` write helpers can reject and two call sites
      fire-and-forget them**: `setUser`/`removeUser`/
      `setRememberedUsername`/`removeRememberedUsername` (and the mall/fav
      setters) return raw AsyncStorage promises with no catch —
      `src/utils/userData.js:12,17` and `src/screens/SigninScreen.js:53,55`
      call them without `.catch`, so a storage failure becomes an unhandled
      rejection (the sibling contexts in `favorites.js`/`mallData.js` do
      `.catch(() => {})`). Also `getUser`'s `JSON.parse` (line 14) is
      unguarded while `getFavoriteIds` guards the same pattern. Either add
      catches inside `StorageService` (making the AGENTS.md "service
      functions never throw" claim true for it) or add `.catch` at the fire-
      and-forget sites — prefer the in-service fix so future callers are
      safe by default. Add/adjust `storageService.test.js` coverage.
      Verify: lint/typecheck/tests. (Done 2026-10-30: in-service fix —
      every write helper (`setUser`/`removeUser`/`setSelectedMallSlug`/
      `setFavoriteIds`/`setRememberedUsername`/`removeRememberedUsername`)
      now ends in `.catch(() => {})` and every read helper
      (`getUser`/`getSelectedMallSlug`/`getFavoriteIds`/
      `getRememberedUsername`) catches and returns its safe default
      (`getUser` also guards the previously-uncaught `JSON.parse`;
      `getFavoriteIds`'s try now covers the `getItem` too). Behaviour on
      success unchanged; callers' existing `.catch(() => {})` in
      favorites/mallData are now redundant but harmless and were left
      alone. 11 new tests in a "never rejects" suite (each write resolves
      on a rejecting AsyncStorage call; reads resolve their safe default
      on rejecting `getItem`; corrupt-JSON user resolves null) — verified
      to fail 10/11 against the old implementation. Verified: `npm run
      lint` (0/0), `npm run typecheck` (clean), `npm test -- --ci` —
      106/106.)

### Quality debt (found in the 2026-10-31 analysis)

- [x] **AGENTS.md "Envelope passthrough" bullet misdescribes failure
      handling**: it says a body that "already looks like
      `{ status: boolean, ... }` is passed through", but
      `src/services/apiClient.ts` `toSuccessEnvelope` hard-codes
      `status: true` for every 2xx — a `200` body of
      `{ status: false, message: "rejected" }` resolves as
      `{ status: true, message: "rejected", data: undefined }` (the
      `status` field is NOT passed through; `apiClient.test.js` only
      pins the `status: true` case). Either reword the bullet to match
      the code (message/data lifted from envelope-shaped bodies; status
      follows the HTTP outcome) or make the code return `payload.status`
      and add a test for the `200` + `status:false` case. Pick one —
      doc fix is the safe default, code fix changes behaviour. (Done
      2026-10-31: doc fix — the bullet is now "Envelope-shaped bodies"
      and states that message/data are lifted from a `2xx`
      envelope-shaped body but `status` is not passed through: HTTP
      outcome governs, so a `2xx` always resolves `status: true` even
      when the body says `status: false`. No code change. Two test
      updates pin the documented behaviour: the old "passes through"
      test renamed to "lifts message/data … (status stays true)", plus
      a new `200` + `status:false` case asserting
      `{status: true, message: "rejected", data: undefined}`.
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test`.)
- [x] **Three stale AGENTS.md claims**: (1) "Service functions are `async`
      and never throw — they catch and return `{ status: false, message }`"
      (Conventions) is false for `StorageService` — its helpers are plain
      functions returning safe defaults (`null`/`[]`/`undefined`, zero
      envelope fields); only the network services follow the envelope
      rule. (2) "Screens live in `src/screens/`, registered in
      `src/navigators/index.js`" (Architecture) misses the five tab
      screens registered in `src/navigators/MainTabNavigator.js` — only
      the stack routes live in `index.js`. (3) "Every folder has an
      `index.js` aggregator" (Barrel files) is off for `src/types/`
      (which has `index.ts`) and the test/asset folders (no barrel at
      all). Scope each claim to reality. (Done 2026-10-31: all three
      re-scoped after re-verifying each against the tree. (1) The
      Conventions rule now scopes the envelope contract to network
      services (`AuthenticationService`, `ApiClient` consumers) and
      notes `StorageService` helpers never throw but resolve to safe
      defaults with no envelope fields. (2) The Screens rule now says
      screens register either as stack routes in
      `src/navigators/index.js` or as the five bottom-tab screens
      (Home/Explore/Map/Rewards/Profile) in `MainTabNavigator.js`, and
      must be exported from the screens barrel *and* registered in one
      of the two. (3) The Barrel rule now lists every source folder
      under `src/` with its aggregator (`index.js`, `index.ts` for
      `src/types/`) and states that test (`src/**/__tests__/`) and
      asset folders (`src/assets/`, `assets/`) have no barrel —
      verified against a per-folder `ls`. Markdown-only; verified by
      re-reading the edited bullets against the filesystem layout.)
- [x] **README tree/barrel line misses two shipped paths**: the
      project-structure tree lists every `src/` subfolder except
      `src/__tests__/` (holds `iconNames.test.js`), and the "add it to
      the barrel (`src/*/index.js`)" note misses `src/types/index.ts`.
      Tiny doc sync; verify against a directory listing. (Done
      2026-10-31: the tree gained a `src/__tests__/` line ("Repo-root
      tests — icon-name glyphmap validation") and the Contributing
      barrel note now reads `src/*/index.js`, or `src/types/index.ts` —
      both verified against a per-folder `ls` of `src/`. Markdown-only;
      verified by re-reading the edited sections.)
- [x] **Dead `export default t` in the i18n barrel**:
      `src/i18n/index.js` ends with `export default t;` but all 41
      consumers use the named import (`import { t } from "../i18n"`) —
      `import t from` / `import t,` finds zero matches across `src/`,
      `App.js`, `scripts/` (grep-verified). Same class as the earlier
      dead-export sweeps; drop the default line, keep the named export.
      Run lint/typecheck/tests after. (Done 2026-10-31: the
      `export default t;` line removed from the barrel; the named
      `export const t` (and `CATALOGS`/`getLocale`/`en`/`ur`) are
      untouched. Re-grepped before editing: `import t from` /
      `import t,` → zero matches; all 41 i18n consumers use
      `import { t } from …/i18n`; no test asserts the default export.
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test` — 107/107.)

### Quality debt (found in the 2026-10-31 close-out analysis)

- [x] **Dead `export default en` / `export default ur` in the catalog
      files**: same class as the `export default t` barrel line removed
      earlier this run — `src/i18n/en.js` and `src/i18n/ur.js` each end
      with a default export, but the only importer
      (`src/i18n/index.js`) uses named imports (`import { en } from
      "./en"` / `import { ur } from "./ur"`) and the parity test
      (`src/i18n/__tests__/i18n.test.js`) imports `{ en, ur }` from the
      barrel. Repo-wide grep (`import en` / `import ur` default shapes,
      `require("./en")` / `require("./ur")`) finds zero consumers.
      Found + fixed in the same run: the two dead default lines removed;
      the named `export const en` / `export const ur` are untouched.
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test` — 107/107.)
- [x] **Test deep-imports `MALLS` from `src/mock/malls`, bypassing the
      mock barrel**: `src/utils/__tests__/mallData.test.js` line 7 does
      `import { MALLS } from "../../mock/malls"`, but `MALLS` is
      already re-exported by the mock barrel (`src/mock/index.js`) —
      every other consumer (and the AGENTS.md "import via the folder"
      rule) goes through the barrel. Same class as the 2026-10-29
      `utils/userData` deep-import sweep; the 2026-10-30 analysis
      flagged MALLS twice, one site was fixed, this test remains.
      Switch to `import { MALLS } from "../../mock"`; run
      lint/typecheck/tests. (Done: switched to the barrel import —
      `MALLS` was already re-exported by `src/mock/index.js`; no other
      code changed. Verified: `npm run lint` (0/0), `npm run typecheck`
      (clean), `npm test` — 107/107.)

### Quality debt (found in the 2026-11-10 analysis)

- [x] **MallMate kit has zero direct tests**: `src/components/mallmate/`
      ships 12 design-system components (Button, TextInput, Card, ListRow,
      Badge, StatusChip, EmptyState, ErrorState, LoadingState, SectionHeader,
      CapabilityCard, FilterSheet) but no test file imports any of them
      (grep-verified across all 11 suites) — only `Button`/`ListRow` run
      indirectly through the Signin/Profile screen renders. The 2026-10-26
      coverage-gap sweep covered StorageService/merchants/FavoritesProvider,
      never the kit itself. Add focused unit tests for the interactive/state
      logic (Button pressed/disabled/loading, TextInput focused/invalid,
      FilterSheet open/option-toggle/clear-all, StatusChip tones,
      CapabilityCard degraded chip). Verify: lint/typecheck/tests. (Done
      2026-11-11: five suites under `src/components/__tests__/` — `Button`
      (label/onPress, 44–48px target, pressed dim+restore driven by synthetic
      responder events since `fireEvent.press` only hits onPress, disabled and
      loading block presses with the right a11y state, unknown-variant
      fallback), `TextInput` (label/placeholder a11y, changeText, focus/blur
      border swap, invalid colour + message, disabled rejects input),
      `FilterSheet` (hidden renders nothing, group per non-empty option set,
      option select + Any clear + open-now toggle via `onChange`, Show N/Apply
      + Clear all footer, both close targets — backdrop needs
      `includeHiddenElements` because the sheet's `accessibilityViewIsModal`
      hides it from default queries), `StatusChip` (all five tones map onto
      border+label colour, default/unknown fall back to muted, a11y label),
      `CapabilityCard` (title/description, warning-toned Limited chip when
      degraded, non-pressable card). Mutation-checked: breaking the Pressable
      `disabled` wiring, the focus style, the tone map or the pressed style
      each fails the matching test. Verified: `npm run lint` (0/0),
      `npm run typecheck` (clean), `npm test -- --ci` — 138/138 across 16
      suites; the other components stay covered indirectly by the screen
      suites.)

### Quality debt (found in the 2026-11-11 analysis)

- [x] **`ApiContants` still reads the deprecated `Constants.manifest`**:
      `src/constants/ApiContants.js:12` falls back to
      `Constants.manifest?.extra?.backendUrl` when
      `Constants.expoConfig?.extra?.backendUrl` is missing. Verified against
      the installed `expo-constants`: the `manifest` getter logs
      "Constants.manifest has been deprecated in favor of
      Constants.expoConfig" (dev, once) whenever it is evaluated — it fires
      on every Jest run (the pre-existing `apiClient.test.js` suite shows it
      too, so it predates this run), because the test env's `expoConfig` has
      no `extra.backendUrl`. The fallback is also redundant on SDK 50: the
      getter only returns non-null for bare-manifest shapes
      (`isBareManifest = !isManifest`, and modern manifests carry
      `metadata` → `manifest` returns `null`), while embedded/bare configs
      already flow through `expoConfig` (`isBareManifest` → returned as-is)
      — and the only value it could return (`extra.backendUrl`) equals the
      hardcoded localhost default anyway. Drop the `?? Constants.manifest…`
      half, keep the env var → `expoConfig` → localhost precedence, re-run
      lint/typecheck/tests, confirm `npx expo export:web` still compiles,
      and check README's "Backend configuration" precedence wording still
      matches the code. (Done 2026-11-11: the `?? Constants.manifest…`
      half removed — `extraUrl` is now just
      `Constants.expoConfig?.extra?.backendUrl`; precedence unchanged
      (env var → expoConfig → localhost). README's Backend configuration
      list never documented the manifest half, so it still matches.
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test -- --ci` — 138/138 across 16 suites, and the deprecated
      "Constants.manifest has been deprecated" warning no longer appears
      in the jest output; `npx expo export:web` compiles.)

### Quality debt (found in the 2026-11-11 close-out analysis)

- [x] **`npm audit`: direct runtime dep `axios@1.6.7` is inside the
      vulnerable range for two high advisories** (SSRF
      GHSA-8hc4-vh64-cxmj; absolute-URL credential leakage
      GHSA-jr5f-v2jv-69x6 — audit range `1.0.0 - 1.19.0`, fixed in
      ≥1.19.1). The declared range `^1.6.7` already allows the fix, so a
      targeted `npm update axios` clears it without touching any other
      package. Do NOT run blanket `npm audit fix`: it fails resolution on
      a peer conflict (`react-test-renderer@18.3.1` wants
      `react@^18.3.1`, Expo SDK 50 pins `react@18.2.0`) and `--force`
      would be unsafe. Tests mock axios, so verify by version + audit +
      lint/typecheck/test + web export, not by live traffic. (Done
      2026-11-11: `npm update axios` bumped the lockfile to a fixed 1.x
      release inside `^1.6.7` (package.json unchanged); re-audit shows
      axios no longer flagged. Verified: `npm run lint` (0/0),
      `npm run typecheck` (clean), `npm test -- --ci` — 138/138 across
      16 suites, `npx expo export:web` compiles.)
- [x] **Remaining `npm audit` debt is Expo SDK 50 toolchain/major-bound**:
      87 advisories in the production tree (5 critical, 42 high) —
      `@react-navigation/*@6` (fix is v7, a semver-major with API
      migration), `expo`/`react-native`/`expo-constants` (fixes are the
      SDK 58 line), plus webpack/CLI/Express transitive toolchain noise.
      Every non-axios fix requires a semver-major bump pinned by the SDK
      50 contract, and `npm audit fix` cannot resolve at all without
      breaking the react peer pin. Needs an owner decision: schedule an
      Expo SDK upgrade (major work) or accept/document the toolchain debt
      for the pilot. Do not `--force` or hand-bump majors piecemeal.
      (Done 2026-11-15 — premise corrected + non-major half cleared: the
      ERESOLVE was self-inflicted by the devDep range
      `react-test-renderer: "^18.2.0"` (npm re-resolves it to 18.3.1,
      whose peer `react@^18.3.1` clashes with Expo's pinned
      `react@18.2.0`); pinning it to exact `18.2.0` — already the
      lockfile version, no actual package change — lets plain
      `npm audit fix` (NO `--force`) resolve. Ran it: production tree
      84 → 46 advisories (critical 4 → 1, high 41 → 20), full tree
      97 → 61. package.json diff is the one pin; lockfile churn is all
      within existing semver ranges (187 entries; the 3 majors are
      nested transitive copies whose parents already allowed them;
      direct deps moved only within-range: @react-navigation/* 6.x,
      @babel/core 7.x — expo/react/react-native/axios untouched).
      The remaining 46 are genuinely major-bound (expo/webpack-config →
      SDK 58 line, @react-navigation/* → v7, react-native → 0.88,
      `image-size` fix sits outside metro's `^1.0.2`) — re-queued as the
      narrowed owner-decision item below. Verified: `npm ci` from the
      new lockfile, `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test -- --ci` — 172/172 across 23 suites,
      `npx expo export:web` compiles (exit 0, documented reanimated
      warning only).)
- [ ] **Remaining 67 production `npm audit` advisories need an owner
      decision: Expo SDK upgrade vs accept the toolchain debt** (narrowed
      2026-11-15 after the non-major half was cleared above): originally
      1 critical (`tar` via expo), 20 high, 22 moderate, 3 low — every
      fix is a semver-major pinned by the SDK 50 contract:
      `expo`/`@expo/*` → the SDK 58 line, `@react-navigation/*@6` → v7
      (API migration), `react-native` → 0.88, `@expo/webpack-config` →
      18. Plus `image-size` (metro's `^1.0.2` — fix is 2.x, outside the
      range without `--force`). Decide: schedule the Expo SDK upgrade
      (major work) or accept/document the debt for the pilot. Do not
      `--force` or hand-bump majors piecemeal. (Data refresh 2026-12-02:
      the advisory set drifts as advisories publish — production tree now
      49 (8 low, 16 moderate, 22 high, 3 critical), full tree 56.
      Re-verified: `npm audit fix` (NO `--force`, dry-run) changes 30
      packages but resolves 0 advisories — everything left is still
      major-bound by the SDK 50 contract, so the decision is
      unchanged.) (Data refresh 2026-12-05: production tree 67 (2 low,
      40 moderate, 22 high, 3 critical), full tree 97 — the set keeps
      drifting as advisories publish; re-verified `npm audit fix` (NO
      `--force`, dry-run) still resolves 0 advisories (67→67 prod,
      97→97 full), so the owner decision is unchanged.) (Data refresh
      2026-12-15: production tree 77 (2 low, 50 moderate, 22 high,
      3 critical), full tree 107 — still drifting; a fresh
      `npm audit fix` (NO `--force`, dry-run) again resolves 0
      advisories (77→77 prod, 107→107 full), so the owner decision is
      unchanged.)
- [x] **Remaining 7 mallmate kit components still have no direct test
      coverage**: the 2026-11-11 kit-test item covered 5 of 12 (Button,
      TextInput, FilterSheet, StatusChip, CapabilityCard) and closed with
      "the other components stay covered indirectly by the screen
      suites" — but `Badge`, `Card`, `SectionHeader`, `ListRow`,
      `EmptyState`, `ErrorState` and `LoadingState` have no files under
      `src/components/__tests__/` (grep-verified). Add focused suites in
      the existing style (render + RNTL queries + `StyleSheet.flatten`
      style assertions + synthetic responder events for pressed states):
      Badge tone map + unknown-tone fallback; Card pressable vs plain
      view, `accessibilityState` passthrough, `unavailable` opacity,
      pressed dim/restore; SectionHeader header role + action button
      gating (needs both `actionLabel` and `onAction`); ListRow
      press/label wiring, chevron gating (`showChevron && onPress`),
      leading/trailing slots, `titleColor`; EmptyState optional
      icon/title/message; ErrorState t() defaults + retry button
      firing `onRetry` and absent without it; LoadingState t() default
      message mirrored onto the spinner's accessibilityLabel. Mutation-
      check the gating branches. Verify: lint/typecheck/tests. (Done
      2026-11-11: 7 new suites / 31 tests under
      `src/components/__tests__/` — Badge (label + a11y, sponsored/
      featured/neutral tone map, unknown-tone fallback), Card (plain vs
      pressable, onPress, `accessibilityState` passthrough, unavailable
      opacity on both branches, pressed elevate/restore via synthetic
      responder events), SectionHeader (header role, action fires
      `onAction`, hidden unless BOTH `actionLabel` and `onAction`),
      ListRow (title/subtitle, labelled button + onPress, not-a-button
      without onPress, chevron only when `showChevron && onPress`,
      leading/trailing slots, `titleColor`, pressed dim/restore —
      note: its style fn yields `false` unpressed so the test guards
      `flatten() ?? {}`), EmptyState (icon/title/message + omitted
      props), ErrorState (t() default title/retry, `onRetry` fires,
      no button without it, custom labels override), LoadingState (t()
      default mirrored onto the spinner's accessibilityLabel, custom
      message both places). Mutation-checked: breaking SectionHeader's
      `&&`, ListRow's `&&`, ErrorState's `onRetry ?` and Card's
      `!onPress` branch each fails exactly the matching test; all four
      sources reverted after. Verified: `npm run lint` (0/0),
      `npm run typecheck` (clean), `npm test -- --ci` — 169/169 across
      23 suites (was 138/138 across 16).)

### Quality debt (found in the 2026-11-12 analysis)

- [x] **Dead `Images` re-export in the constants barrel**:
      `src/constants/index.js` imports and re-exports `Images`
      (`src/constants/Images.js` — the parked FACEBOOK/GOOGLE social-auth
      assets), but a repo-wide grep (`src/`, `App.js`, `scripts/`,
      `MallMate_Project_Blueprint/`) finds zero `import { Images }`
      consumers — the only `Images` references outside the module are the
      barrel's own import line and an unrelated prose comment in
      `mock/events.js`. Same dead-export class as the 2026-10-29 mock
      barrel sweep. Drop the `Images` name from the barrel's import and
      export lists; KEEP `src/constants/Images.js` and the two PNGs — they
      are intentionally parked for a future social sign-in re-wire (2026-10-21
      legacy removal decision) and are not dead. Verify: re-grep,
      `npm run lint` / `npm run typecheck` / `npm test`. (Done: dropped
      `Images` from the barrel's import and export lists —
      `src/constants/Images.js` and its two PNGs kept for the parked
      social re-wire. Re-grep: zero `Images` references outside the
      module itself, the barrel history in TODO/README and a prose
      comment in `mock/events.js`. Verified: `npm run lint` (0/0),
      `npm run typecheck` (clean), `npm test`.)
- [x] **Byte-identical duplicate blueprint PRD**:
      `MallMate_Project_Blueprint/docs/PRD.md` is a file-identical copy of
      `MallMate_Project_Blueprint/PRD.md` (`diff -q` reports no
      differences) and nothing references the `docs/` copy — every pointer
      (AGENTS.md reading order, the blueprint README's file list, TODO.md)
      targets the root `PRD.md`; a repo-wide grep for `docs/PRD` /
      `blueprint/docs` finds zero references. Two identical copies of the
      product source of truth will drift. Delete
      `MallMate_Project_Blueprint/docs/PRD.md` (likely an accidental
      double-add). Doc-only — verify by re-grep + `diff` that the root
      copy remains; lint/typecheck/tests unaffected. (Done: deleted the
      byte-identical `docs/PRD.md` copy (and the now-empty `docs/`
      directory); re-verified `diff -q` reported no differences before
      deleting and the root `MallMate_Project_Blueprint/PRD.md` remains
      intact. Re-grep: zero `docs/PRD`, `blueprint/docs` or `](docs/`
      markdown links anywhere outside this history. Verified:
      `npm run lint` (0/0), `npm run typecheck` (clean), `npm test`.)

### Quality debt (found in the 2026-11-14 analysis)

- [x] **Invalid Ionicons name `door-outline` — the floor-map "Main
      entrance" pin renders blank, and the icon test can't see it**:
      `src/mock/floors.js:88` maps the `Entrance` POI category to
      `"door-outline"`, which does not exist in the packaged
      `@expo/vector-icons` 14.1.0 Ionicons glyphmap (zero `door*` names —
      checked against the same JSON `iconNames.test.js` loads);
      `getPoiIcon` feeds it into `<Ionicons>` at
      `FloorMapScreen.js:136` (pin marker) and
      `DestinationDetailScreen.js:66`, and LuckyOne floor G ships a
      reachable Entrance POI (`lz-g-entrance`, "Main entrance" — the
      published default floor), so the pin shows an empty box. Same bug
      class as `route-outline` (fixed 2026-10-29); the existing
      `src/__tests__/iconNames.test.js` misses it because its regex only
      matches JSX literals (`<Ionicons name="…">`), not icon names held in
      data maps. Fix: swap to a glyphmap-verified name (`enter-outline`,
      `log-in-outline` and `location-outline` exist; `door-outline` does
      not) AND extend the test to also collect data-driven icon strings
      (`icon:`/`ICONS`-map values — `POI_ICONS`, `CAPABILITY_META`, event/
      POI icon tables) so the class stays closed. Verify: lint/typecheck/
      tests, and sanity-check the extended test fails on `door-outline`.
      (Done 2026-11-14: `POI_ICONS.Entrance` swapped to `enter-outline`
      (glyphmap-verified present; `door-outline` confirmed absent, zero
      `door*` keys). `iconNames.test.js` gained a second suite that
      collects data-driven icon strings — `icon: "…"` props (CapabilityMeta,
      homeContent, LIST_KIND_META, ledger/row/outcome maps), icon-name
      maps (`POI_ICONS`, `EVENT_ICONS`, the tab `icons` map) and
      `ICONS[…] ?? default` fallbacks — validated against the Ionicons
      glyphmap. Sanity-checked before the fix: the extended test failed on
      exactly `src/mock/floors.js:88 door-outline` (and its own doc comment
      after a reword to stop the patterns matching the comment text).
      Re-grep: zero `door-outline` references outside this history.
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test -- --ci` — 170/170 across 23 suites.)
- [x] **Auth titles + one section title lack
      `accessibilityRole="header"`** — the accessibility-pass item claims
      the role is on "every screen/section title", but a repo sweep finds
      four screens with visible titles/section titles and zero header
      roles: `SigninScreen.js:88,90`, `SignupScreen.js:68,70` and
      `ForgotPasswordScreen.js:60,62` (each renders a top-bar
      `styles.headerTitle` *and* a large `styles.title` heading — neither
      Text carries the role; the files only use
      `accessibilityRole="button"`), and `RoutePreviewScreen.js:88`
      (`styles.sectionTitle` "Directions", which doesn't use the kit
      `SectionHeader` that carries the role elsewhere). Every comparable
      screen marks its title (`OrderHistoryScreen.js:46`,
      `EventsScreen.js:70`, `MapScreen.js:37`, `RewardsScreen.js:43`,
      `ProfileScreen.js:75` …). Screen-reader heading navigation lands on
      a flat page on these four. Add the role to the titles (match the
      one-role-per-screen convention — likely the visible page title, plus
      the RoutePreview section title). Verify: lint/typecheck/tests, and
      grep that the four files now contain the role.
      (Done 2026-11-14: one role per screen, placed on the top-bar
      `styles.headerTitle` for the three auth screens — every other
      MallMate screen that renders a `headerTitle` Text (Explore,
      MerchantList, Favorites, MallSelector, Map, Menu, Settings, Rewards,
      CountryPicker, ProfilePlaceholder — 10/10) marks exactly that Text,
      so the large `styles.title` greeting stays unmarked per the
      one-role rule — and on `RoutePreviewScreen`'s `styles.sectionTitle`
      "Directions" (the item named only line 88; its `headerMeta` "Route
      preview" stays unmarked — adding that too would be a second heading
      role on the screen, contrary to the convention the item cites).
      Verified: grep — each of the four files now contains exactly one
      `accessibilityRole="header"`; `npm run lint` (0/0), `npm run
      typecheck` (clean), `npm test -- --ci` — 170/170 across 23
      suites.)
- [x] **Two dead `Theme.js` tokens** — `color.primaryPressed` (`#12A66A`)
      and `fontFamily.fallback` (`"System"`) have zero consumers
      repo-wide (grep-verified across `src/`, `scripts/`, `App.js`
      excluding `Theme.js` itself; no destructured bare-name uses either).
      The kit `Button` implements pressed state with `opacity: 0.85`
      instead of the documented `primaryPressed` token (DESIGN_SYSTEM.md
      lists the hex under Color tokens and "pressed" under component
      states), and nothing ever renders `fontFamily.fallback`. Same class
      as the 2026-10-29 Colors.js dead-token trim. Decide per token: wire
      `primaryPressed` into the pressed states (Button/Card — a visible
      behaviour change, needs a capture diff) or drop both tokens from
      `Theme.js` (and from DESIGN_SYSTEM.md's table if dropped there).
      Verify: re-grep, lint/typecheck/tests.
      (Done 2026-11-14: decided per token. (1) `primaryPressed` WIRED —
      it is documented in BOTH blueprint docs (DESIGN_SYSTEM.md color
      table + PRD §8 "Pressed accent … Pressed state"), so it is
      unimplemented spec rather than dead spec; dropping it would have
      deleted owner-authored design intent to match the code. Kit
      `Button` now has per-variant `pressed` styles: `primary` →
      `backgroundColor: MallMateTheme.color.primaryPressed` (replacing
      the generic dim — the darker emerald keeps the background-colored
      label contrast), `secondary`/`ghost` keep `opacity: 0.85` (no
      accent applies to them; a ghost press-fill would put primary-colored
      text on emerald — unreadable). `Card` deliberately NOT tinted:
      its pressed feedback stays `surfaceElevated` (cards are
      surface-colored, not accent — emerald press-tint would be wrong),
      so the accent token is wired where the spec's "Pressed accent"
      actually applies. (2) `fontFamily.fallback` DROPPED from
      `Theme.js` — zero consumers and no token row in either doc
      (DESIGN_SYSTEM's "platform fallback" prose is RN's default system
      font, not a token). No blueprint edits needed: both docs stay
      accurate, now with a live consumer. Button tests: the pressed test
      now asserts the primary accent swap + restore, plus a new
      secondary-variant dim/restore test; mutation-checked (breaking
      the primary pressed wiring fails exactly that test, restored
      after). Verified: re-grep — `primaryPressed` consumed by
      `Button.js` + its test, zero `fontFamily.fallback` refs;
      `npm run lint` (0/0), `npm run typecheck` (clean), `npm test --
      --ci` — 171/171 across 23 suites.)

### Quality debt (found in the 2026-11-14 close-out analysis)

- [x] **Section/sheet titles lack `accessibilityRole="header"` (a11y
      consistency gap left by the same-day header-role fix)**: the
      2026-11-14 item fixed the four screens with ZERO header roles, but
      section titles on screens that already have one remain flat text:
      `OrderDetailScreen.js:74,116` (`styles.sectionTitle` "Timeline" /
      "Items" — the identical pattern to RoutePreview's "Directions",
      fixed the same day), `FilterSheet.js:72` (modal sheet title
      "Filters") and `:29,97` (the `styles.groupTitle` group titles —
      Category/Cuisine/Open now/Floor/Price), and
      `OfferDetailScreen.js:143` (`styles.sheetTitle` terms-sheet
      title) — while kit `SectionHeader` (and therefore every Explore
      section) carries the role. Screen-reader heading navigation inside
      the order timeline/items and the filter/terms sheets lands on a
      flat page. Add the role to those titles (decide at implementation
      whether `EmptyState`/`ErrorState` component titles should count as
      headings too — they are currently unmarked everywhere). Verify:
      lint/typecheck/tests + grep that the sites now carry the role.
      (Done 2026-11-15: role added to all six named sites —
      `OrderDetailScreen` Timeline/Items section titles (screen keeps
      its existing `headerMeta` role; page header + section headings is
      the intended hierarchy this item describes), `FilterSheet` sheet
      title + both `groupTitle` sites (OptionGroup's shared title and
      the inline Open-now group, covering all five group titles), and
      `OfferDetailScreen` terms-sheet title. Decision on the open
      sub-question: `EmptyState`/`ErrorState` titles stay UNMARKED —
      they are transient state messages that replace content rather
      than structural sections, so marking them would pollute heading
      navigation with per-empty-state noise; revisit if a design-system
      rule says otherwise. New FilterSheet test asserts the sheet +
      group titles expose the header role. Verified: `npm run lint`
      (0/0), `npm run typecheck` (clean), `npm test -- --ci` — 172/172
      across 23 suites (was 171 +1 new); grep confirms every named site
      now carries the role.)

### Quality debt (found in the 2026-11-16 analysis)

- [x] **`FlagItem` country row has no accessibility role/label and a
      sub-44px touch target; docs still call it "parked"**:
      `src/components/FlagItem.js:15` is a `TouchableOpacity` with `onPress`
      but zero `accessibilityRole`/`accessibilityLabel` — the only file in
      `src/` whose own pressable element carries no role (every kit
      `Button`/`Card`/`ListRow`/`OptionPill` has one). Its row is ~30px
      tall (`paddingVertical: 5` + ~20px line-height, no `minHeight`/
      `hitSlop`), below the DESIGN_SYSTEM "44–48 px minimum"
      interactive-target rule. It is NOT parked anymore —
      `CountryPickerScreen` (shipped OTP flow) renders one row per
      country — yet README's kit bullet says "the parked `FlagItem`
      country-code row" and the component's own doc comment says
      "Row for the (parked) country-code picker". Fix: add
      `accessibilityRole="button"` + an `accessibilityLabel` (name + dial
      code), give the row a ≥44px target (minHeight or hitSlop), and drop
      both stale "parked" claims. Verify: lint/typecheck/tests + grep.
      (Done 2026-11-17: `FlagItem` gained `accessibilityRole="button"` +
      `accessibilityLabel` of `"{name} {dial_code}"` (e.g. "Pakistan
      +92") and `minHeight: 44` on the row; the doc comment now describes
      it as the live `CountryPickerScreen` row instead of "parked". Stale
      wording also dropped from README's kit bullet ("`FlagItem`
      country-code row (used by the phone-OTP picker)") and from
      `RegisterPhoneScreen`'s comment — the only other place calling it
      parked; `CountryPickerScreen`'s "parked scaffold revived" stays
      (accurate history: the OTP scaffold was parked, then revived).
      New suite `src/components/__tests__/FlagItem.test.js` (4 tests:
      labelled button role, ≥44px minHeight, flag/name/dial rendering,
      onPress payload minus the emoji) — mutation-checked: against the
      old implementation 3/4 fail (only the render test passes).
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test -- --ci` — 176/176 across 24 suites (was 172/172 across
      23).)
- [x] **Search deep-link `q` param is silently ignored**:
      `scripts/capture-screens.mjs:62` opens `/Search?q=pizza` and the API
      spec defines search as `q=...`, but `SearchScreen` (line 28)
      destructures only `{ navigation }` — never reads `route.params` — and
      `RootStackParamList` types `Search: undefined`. Any `/Search?q=…`
      URL lands on the idle suggestions state, so the captured "search"
      screenshot never shows results and the param is dead wiring.
      Either wire an initial query from `route.params.q` (seed the query
      state + run the search on mount; type the param as
      `{ q?: string } | undefined`) or drop `?q=pizza` from the capture
      path so the script stops implying it works. Verify:
      lint/typecheck/tests (+ recapture or a mount-search unit test if
      wired).
      (Done 2026-11-17: wired — `SearchScreen` now reads
      `route?.params?.q` (string-guarded) and seeds its `query` state with
      it, so the existing debounce effect runs the search on mount;
      `RootStackParamList.Search` typed `{ q?: string } | undefined`. The
      capture path's query moved `q=pizza` → `q=spice`: "pizza" matches
      no mock merchant, so even wired the screenshot would only show the
      empty state — `q=spice` matches "Spice Route Kitchen" and shows a
      real results list (the capture-path rationale the item cites).
      New suite `src/screens/__tests__/SearchScreen.test.js` (3 tests:
      seeds query + results render on mount, distinct empty-results state
      for an unmatched query, idle suggestions without the param) —
      mutation-checked: reverting the wiring fails 2/3 (the idle test
      passes, as expected), restored after. End-to-end recapture of the
      deep link: `node scripts/capture-screens.mjs --only search` re-exported
      the web build and `output/screens/search.png` shows the seeded
      "spice" input + "1 result — Spice Route Kitchen" (real rendered UI,
      previously the idle suggestions state). Verified: `npm run lint`
      (0/0), `npm run typecheck` (clean), `npm test -- --ci` — 179/179
      across 25 suites (was 176/176 across 24).)

### Quality debt (found in the 2026-11-17 analysis)

- [x] **11 of 13 `src/mock/` modules have zero test coverage — the pure
      resolvers (capability gating, expiry filtering, status mapping) are
      untested**: `npx jest --coverage --collectCoverageFrom="src/mock/**/*.js"`
      over the mock suites reports 26.2% stmts / 16.31% branch for the folder
      — only `otp.js` (100%) and `merchants.js` (57%) have suites;
      `floors`/`foodCourt`/`menus`/`navigation`/`orders`/`rewards`/
      `seatSessions` are at 0%, and `homeContent` (22%) / `offers` (22.5%) /
      `events` (34.6%) only execute where an other module happens to import
      them. No screen test imports them either (only SearchScreen →
      merchants, via this run's new suite). The uncovered logic is cheap,
      deterministic pure functions: capability gating + expired-date
      filtering (`getHomeSections`/`getExploreContent`, offer/event
      resolvers), published-floor + POI resolution (`floors`), zone
      Open/Busy/Full (`getZoneStatus`), order next-state hints/timeline
      (`orders`), scan outcome mapping (`resolveMockScan`), destination
      search + static route steps (`navigation`). Same class as the accepted
      2026-10-26 "Coverage gap on the trickiest pure logic" item. Add
      focused suites in the existing style (`src/mock/__tests__/
      merchants.test.js` precedent) — cover resolver behaviour, not raw
      presentation data. Verify: lint/typecheck/tests. (Done 2026-11-18:
      11 new suites under `src/mock/__tests__/` — floors (capability
      gating ENABLED/DEGRADED/DISABLED, unpublished floors kept, unknown
      mall, POI icon map + fallback), foodCourt (venue gating incl.
      separate seat_sessions flag, unknown-venue mall, zone Open/Busy/
      Full/Unknown incl. the exact 20% boundary), events (mall scoping,
      expired filtering with injected `now` in both directions, capability
      gating, icon map), homeContent (`isCapabilityVisible` tri-state,
      getHomeSections capability + expiry filtering + topSelling gating,
      getExploreContent directories/category grid gating, unknown mall
      empties), offers (getOfferById active/expired/unknown, headline by
      type + fallback, validity date shapes, per-merchant active summaries
      excluding expired), navigation (suggestion lists, search by name/
      category/floor + `!error` + gating, destination/start-point
      resolution, same-floor vs cross-floor route steps, endpoint/
      capability failures), orders (list gating + DEGRADED, currentState
      from last history entry, next-state hints vs terminal states,
      total/item line labels, meta groups for all 11 PRD states,
      date-time formatting), rewards (dashboard gating + DEGRADED,
      empty-ledger mall, unknown mall, LEDGER_META), seatSessions (every
      demo code outcome, unknown code, unique targets, 2-hour session
      window, help copy per non-AVAILABLE outcome), menus (formatPrice
      grouping/truncation/clamp/non-finite, menu + item resolvers),
      malls (unique slugs/ids, differing capability maps, valid status
      per capability, blocked branding + opening hours). No production
      code changed. Coverage: `src/mock/` 26.2% → 89.31% stmts / 16.31%
      → 80.14% branch (only `index.js` barrel at 0% — re-exports only).
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test -- --ci` — 293/293 across 36 suites (was 179/179.)

### Quality debt (found in the 2026-11-19 analysis)

- [x] **README claims the shared user state is "persisted to
      `AsyncStorage`" but it is write-only**: `README.md:39-40` says
      `UserProvider` + `useUserManagement` state is "persisted to
      `AsyncStorage`", yet `src/utils/userData.js` starts `useState(null)`
      with no hydration effect — only `setUser`/`removeUser` write, and
      `StorageService.getUser` has zero production callers (test-only).
      The stored `"user"` key is never read back; session restore is a
      deferred P2 decision (see the token/session item below). Reword the
      bullet to say the user is written to `AsyncStorage` (restore-on-
      launch deferred), matching the sibling `MallProvider`/
      `FavoritesProvider` which do hydrate. (Done 2026-11-20: bullet
      reworded to "sign-in/sign-out write the user to `AsyncStorage`
      (restore-on-launch is deferred — the app boots at Signin today; the
      mall and favorites contexts do hydrate from storage)". Re-verified
      before editing: `StorageService.getUser` has zero production
      callers (grep across `src/`, `scripts/`, `App.js` excluding tests)
      and `userData.js` has no hydration effect. Markdown-only — verified
      by re-read.)
- [x] **README project-structure tree misdescribes two things it shows**:
      the `navigators/` line comments "context providers" but the
      providers are defined in `src/utils/` (`userData.js`/`mallData.js`/
      `favorites.js`) and merely composed by `src/navigators/index.js`
      (README's own key-modules row says "composes"); and the tree omits
      top-level entries the same README links to — `scripts/`,
      `.github/workflows/`, `MallMate_Project_Blueprint/`, `TODO.md`,
      `webpack.config.js`, `tsconfig.json` — while reading as exhaustive.
      Fix the comment and add the missing entries. (Done 2026-11-20:
      `navigators/` comment now reads "composes the context providers"
      (and `utils/` says "context providers" — they are defined there),
      and the six named top-level entries added to the tree with
      one-line descriptions. Re-verified against `ls` of the repo root
      and `src/navigators/index.js` (imports providers from `../utils`,
      only wraps children). Markdown-only — verified by re-read.)
- [x] **README tech-stack table omits shipped, load-bearing packages**:
      the Navigation row lists only `@react-navigation/native`/`stack` +
      `react-native-gesture-handler`, but `@react-navigation/bottom-tabs`
      (package.json, powers the 5-tab shell in `MainTabNavigator.js`),
      `expo-localization` (i18n locale detection) and `expo-constants`
      (backend URL resolution in `ApiContants.js`) are all installed and
      imported. Add the missing rows/packages. (Done 2026-11-20:
      `@react-navigation/bottom-tabs` added to the Navigation row; new
      `i18n` row (`expo-localization`) and `Config` row
      (`expo-constants`). Re-verified before editing: all three in
      package.json dependencies and imported by `MainTabNavigator.js`,
      `src/i18n/index.js` and `src/constants/ApiContants.js`
      respectively. Markdown-only — verified by re-read; lint/typecheck
      clean.)
- [x] **AGENTS.md export-convention line is false at file level**: the
      Conventions bullet says "Default exports for screens/services/
      components; named exports for constants and utils", but the
      constants files default-export (`Theme.js`, `ApiContants.js`,
      `Capabilities.js` default, `Colors.js`, `CustomFonts.js`,
      `Images.js`) and utils are mixed (providers named, hooks
      default-exported) — consumers see named imports only because the
      barrels re-export. Reword to describe what the code does (source
      modules mostly default-export; barrels expose named imports).
      (Done 2026-11-20: bullet rewritten — source modules mostly
      default-export (screens/services/components + most constants
      named in the item), utils mixed (providers named, hooks
      default), consumers see named imports via the folder barrels
      which import defaults and re-export under names; new modules
      should match their folder's pattern and be added to the barrel.
      Re-verified before editing: `grep export default` across
      `src/constants/`/`src/utils/` (defaults on Theme/ApiContants/
      Capabilities/Colors/CountryCode/CustomFonts/Images/Display +
      the three hooks; named `export const` providers), barrel files
      re-export defaults under names (`constants/index.js`,
      `utils/index.js`), and all non-barrel screens/services/
      components default-export. Markdown-only — verified by re-read;
      lint/typecheck clean.)

### Quality debt (found in the 2026-11-22 analysis)

- [x] **`UserProvider` is the only context provider with no direct test
      suite**: `src/utils/userData.js` has no file under
      `src/utils/__tests__/` while its siblings `mallData.test.js` and
      `favorites.test.js` cover `MallProvider`/`FavoritesProvider`. Grep
      across all 36 suites finds no test referencing `updateUser`/
      `resetUser` directly — the sign-out persist half is only asserted
      indirectly (ProfileScreen's `removeUser` spy) and `updateUser`'s
      persist half (`StorageService.setUser`) is asserted nowhere
      (SigninScreen.test mocks it but never checks the call). Add a
      focused suite in the `mallData.test.js` probe style: `updateUser`
      sets `userData` (incl. the `?? null` coercion) and persists via
      `setUser`, `resetUser` clears state and calls `removeUser`, and
      `useUserManagement` throws outside the provider. Verify:
      lint/typecheck/tests. (Done 2026-11-22:
      `src/utils/__tests__/userData.test.js` — 6 tests in the probe
      style: starts empty; `updateUser` sets state + `setUser` spy;
      persisted to AsyncStorage under the `"user"` key; no-arg
      `updateUser` coerces state/persistence to null (`"null"` payload);
      `resetUser` clears state, calls `removeUser` and removes the
      stored key; `useUserManagement` throws outside `UserProvider`.
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test`.)

### Quality debt (found in the 2026-11-24 analysis)

- [x] **README automation table overstates the issue-path merge for PR
      triggers**: the `opencode.yml` row's trigger cell correctly lists
      OWNER pull requests and PR review comments, but the "What it does"
      cell then says the workflow "merges it straight into `work` (no PR),
      comments the result on your issue" — true only for the issue path.
      For PR-triggered runs the `review-pr` job is read-only (no merge),
      and `pull_request_review_comment` runs push to THAT PR's branch and
      comment "merge this PR manually" (`.github/workflows/opencode.yml`
      around the `PR_NUMBER`/`gh pr comment` steps); likewise the
      "lands everything on one long-lived branch: `work`" sentence above
      the table is overbroad for the same reason. Reword both so the
      issue path is described as landing in `work` and the PR paths as
      landing on the PR branch (owner merges). Doc-only; verify by
      re-reading against the workflow's `on:`/`if:` gates. (Done
      2026-11-25: the intro sentence now says issue-driven runs land on
      `work` while PR-triggered runs push to that PR's branch; the
      `opencode.yml` row splits issue/issue-comment runs (implement on
      `opencode/*` → merge into `work`, comment on the issue) from PR
      review-comment runs (commit to the PR branch, owner merges) and
      notes `review-pr` is read-only and never merges. Doc-only —
      verified by re-reading against `opencode.yml`'s `on:` block and
      the `issue-task`/`comment-task`/`review-pr` job `if:` gates.)
- [x] **Four stale file references in TODO.md**: (a) the factory rule
      (lines 18–19) says mock data "lives in `src/constants/` or a new
      `src/mock/`" — no mock data lives in `src/constants/` anymore and
      AGENTS.md correctly names `src/mock/` as the single source;
      (b) the Stage A font item's text and Done note say names are
      "exposed through `Fonts.js`" / "names exposed in `Fonts.js`", but
      `Fonts.js` was deleted with the legacy scaffold (TODO itself
      records this); (c) the Stage A apiClient Done note points at
      `src/services/apiClient.js` — the file is `apiClient.ts` (renamed
      later); (d) the open P2 token item says to wire auth headers via
      `utils/Generator.js#authHeader`, but `Generator.js` was deleted in
      the dead-code sweep and no header code exists — rewrite the item
      to say "add auth headers to the services/`apiClient.ts` once token
      storage exists". Doc-only; verify each against the filesystem.
      (Done 2026-11-25: all four fixed — (a) the factory rule now says
      mock data lives in `src/mock/` as the single source per AGENTS.md;
      (b) the font item no longer points at `Fonts.js` in its text and
      the Done note records the later deletion with `Theme.js`
      `fontFamily` as the current name source; (c) the apiClient Done
      note points at `src/services/apiClient.ts`; (d) the open P2 token
      item now says to wire `refreshToken()`/auth headers into the
      services and `apiClient.ts` once token storage exists, noting the
      `Generator.js#authHeader` helper was deleted. Each verified
      against the filesystem first: no `Fonts.js`, no `Generator.js`,
      `apiClient.ts` present, zero mock files under `src/constants/`.
      Markdown-only — lint/typecheck unaffected (still clean).)
- [x] **Three dead code leftovers from the legacy removal**: (a)
      `src/constants/Images.js` is orphaned — zero imports anywhere, not
      exported from `src/constants/index.js`, and its only payload
      (`src/assets/images/facebook.png`/`google.png`) is referenced only
      from that file; the legacy note "kept for future social re-wire"
      has aged out since social sign-in was removed from SigninScreen —
      wire or delete (the two PNGs go with it); (b)
      `src/mock/merchants.js` exports `isCapabilityOn` with zero call
      sites repo-wide (the module gates via its private
      `isCapabilityVisible`; siblings each define their own private
      copy) — drop the export or the function; (c)
      `src/services/apiClient.ts` exports `createApiClient` (named +
      default-object) with zero consumers anywhere, tests included —
      drop it from the export list (keep or delete the factory). Same
      class as the earlier dead-export sweeps. Verify: re-grep each
      name, lint/typecheck/tests. (Done 2026-11-25: (a) deleted —
      `Images.js` and its two PNGs removed (re-grep found zero
      references in `src/`, `scripts/`, `App.js`, `app.json`,
      `package.json` and `webpack.config.js`; no barrel export existed);
      (b) the whole `isCapabilityOn` function dropped from
      `merchants.js` — it had zero call sites even inside its own module
      (gating goes through the imported `isCapabilityVisible`), which
      also made the now-unused `CAPABILITY_STATUS` import removable;
      (c) `createApiClient` factory deleted along with both export
      entries (zero consumers incl. tests). Verified: `npm run lint`
      (0/0), `npm run typecheck` (clean), `npm test -- --ci` — 299/299
      across 37 suites.)

### Quality debt (found in the 2026-11-27 analysis)

- [x] **The "capability is visible" rule is hand-rolled in 9 places**:
      `status === CAPABILITY_STATUS.ENABLED || status ===
      CAPABILITY_STATUS.DEGRADED` exists as a byte-identical private
      `isCapabilityOn` helper in six mock modules (`events.js:104`,
      `orders.js:202`, `rewards.js:73`, `floors.js:63`, `navigation.js:11`,
      `foodCourt.js:50`), as the barrel-exported `isCapabilityVisible` in
      `homeContent.js:336` (which adds a `!capability → true` guard), and
      inline in two screens (`MapScreen.js:20`, `HomeScreen.js:203`) —
      seven of the nine sites import `CAPABILITY_STATUS` only for this
      check. Changing the DEGRADED semantics (or adding a status) means
      editing nine files with nothing tying them together; the 2026-11-25
      sweep removed the dead tenth copy in `merchants.js` but explicitly
      left the six private ones. Consolidate onto one helper. Note: a
      plain re-export of `isCapabilityVisible` into `events.js` would
      create an import cycle (`homeContent.js` imports `./events`), so
      hoist the check into a tiny cycle-free module (or reuse the existing
      helper from the five cycle-free modules) and point the two screens at
      the barrel export. Behaviour note: the private copies return `false`
      for a missing capability while `isCapabilityVisible` returns `true` —
      every current call site passes a literal key, so unify without
      changing any caller's result. Verify: lint/typecheck/tests (each
      mock suite covers gating per module). (Done: the canonical helper
      now lives in `src/constants/Capabilities.js` (cycle-free — constants
      import no mock code) and is exported via the constants barrel. All
      nine sites use it: the six private `isCapabilityOn` copies deleted
      (`events`/`orders`/`navigation` drop their now-unused
      `CAPABILITY_STATUS` import; `rewards`/`floors`/`foodCourt` keep it
      for their `degraded` flags), `homeContent.js`'s definition removed
      (it imports the helper for its internal gates), `merchants.js` and
      the two screens (`MapScreen` capability gate, `HomeScreen` visible-
      capability filter) import from `../../constants`. The mock barrel
      still exports `isCapabilityVisible` (re-sourced from constants) so
      `MerchantListScreen`'s `from "../../mock"` import is unchanged. The
      falsy-key guard is kept as the single semantics — the six former
      private copies only ever passed literal keys, so no caller's result
      changes (their mock suites still pin gating per module). The helper's
      semantics tests moved with it to
      `src/constants/__tests__/capabilities.test.js`. Verified: `npm run
      lint` (0/0), `npm run typecheck` (clean), `npm test -- --ci` —
      299/299 across 38 suites; mutation check (drop DEGRADED from the
      helper) fails the helper suite + the floors DEGRADED gate as
      expected.)
- [x] **33 of 36 screens have no direct test suite**: only
      `SigninScreen`, `ProfileScreen` and `SearchScreen` have files under
      `src/screens/__tests__/` (grep-verified across all 37 suites) — the
      2026-11-11/12 rounds covered the mallmate kit and 2026-11-18 covered
      `src/mock/`, but the tab screens, merchant/menu, orders, maps and
      food-court screens render untested, so a broken capability gate,
      `t()` key or navigation row in them ships unnoticed. Add per-area
      suites in the existing Signin/Profile style (render in the right
      providers, RNTL queries, mutation-check the assertions) — one area
      per task, starting with the five tab screens. (Progress 2026-11-29:
      the tab-screen area shipped — four new suites in
      `src/screens/__tests__/` (`HomeScreen`, `ExploreScreen`,
      `MapScreen`, `RewardsScreen`; Profile already had one), 11 tests:
      default-mall renders with section/header/row assertions, navigation
      wiring (mall selector, Search, directory routes, category
      placeholders, OfferDetail/EventDetail, Explore), capability gates
      (DISABLED caps hidden — Pay online/Parking/Reservations absent;
      DEGRADED visible with "Limited" chips; Harbour Walk unavailable
      states via pre-seeded `StorageService` mall slug + `waitFor`
      hydration, which avoids act warnings from render-time selection),
      and expired-campaign hiding (`queryByText(/Expired/)`). Each suite
      mutation-checked: neutering the Home capability filter, the Map
      gate, the Rewards availability gate and Explore's restaurants route
      each fails its suite. 29 of 36 screens still lack a suite — next
      areas: merchant/menu, orders, maps/route, food-court, auth/OTP,
      settings. Verified: `npm run lint` (0/0), `npm run typecheck`
      (clean), `npm test -- --ci` — 310/310 across 42 suites.)
      (Progress 2026-11-29: the merchant/menu area shipped — three new
      suites in `src/screens/__tests__/` (`MerchantDetailScreen`,
      `MenuScreen`, `MenuItemScreen`; 11 tests): merchant identity/status/
      sections/contact render, back + map-placeholder + OfferDetail +
      Menu navigation wiring, favorites toggle with accessible selected
      state (flushed via `await act(async () => {})` after render so
      `FavoritesProvider` hydration stays inside act), not-found states,
      menu sections/item cards/tabular prices/sold-out chip, item-card →
      MenuItem route, empty-menu state and item availability status.
      Each suite mutation-checked: neutering the favorite `onPress`, the
      MenuScreen item route and the MenuItemScreen availability label each
      fail their suite. 26 of 36 screens still lack a suite — next areas:
      orders, maps/route, food-court, auth/OTP, settings. Verified: `npm
      run lint` (0/0), `npm run typecheck` (clean), `npm test -- --ci` —
      321/321 across 45 suites.)
      (Progress 2026-11-29: the orders area shipped — two new suites in
      `src/screens/__tests__/` (`OrderHistoryScreen`, `OrderDetailScreen`;
      7 tests): history list rows with per-state StatusChips + mock
      disclosure, row → OrderDetail navigation + back, capability-gated
      unavailable state at Harbour Walk (pre-seeded slug + `waitFor`
      hydration), detail render of an in-flight order (status, timeline
      states, pending next-step row, item lines, tabular totals), a
      completed order with no next-step row, unknown-id unavailable state
      and back wiring. Mutation-checked: neutering the mock capability
      gate, the detail next-step row and the detail not-found gate each
      fail their suite. 24 of 36 screens still lack a suite — next areas:
      maps/route, food-court, auth/OTP, settings. Verified: `npm run
      lint` (0/0), `npm run typecheck` (clean), `npm test -- --ci` —
      328/328 across 47 suites.)
      (Progress 2026-11-30: the maps/route area shipped — five new suites
      in `src/screens/__tests__/` (`DestinationDetailScreen`,
      `DestinationSearchScreen`, `StartPointSelectScreen`,
      `FloorMapScreen`, `RoutePreviewScreen`; 19 tests): destination
      detail render + Get directions/back wiring with unknown-id and
      DISABLED-capability unavailable states; destination search idle
      suggestions → suggestion-fill, typed query results →
      DestinationDetail navigation, distinct empty-results state, the
      `!error` recoverable error + Retry, and the DISABLED capability
      failure; start-point list → RoutePreview wiring plus
      missing-destination and capability unavailable states; floor
      selector with the degraded "Limited" chip, plan + POI pin
      tap/un-tap card, unpublished-floor "map data unavailable",
      DISABLED unavailable state and back; cross-floor and same-floor
      static route summary/steps/route note plus the unbuildable-route
      and capability unavailable states. Mutation-checked: dropping the
      mock escalator step, redirecting the search-result navigation and
      removing the degraded StatusChip each fail exactly the matching
      suite (sources reverted after). 19 of 36 screens still lack a
      suite — next areas: food-court, auth/OTP, settings. Verified:
      `npm run lint` (0/0), `npm run typecheck` (clean), `npm test --
      --ci` — 347/347 across 52 suites.)
      (Progress 2026-11-30: the food-court area shipped — six new
      suites in `src/screens/__tests__/` (`FoodCourtScreen`,
      `SeatScanScreen`, `SeatConfirmScreen`, `SeatSessionScreen`,
      `SeatSessionEndScreen`, `SeatHelpScreen`; 15 tests): venue hero +
      zone cards with derived Open/Busy/Full chips, seat counts and
      accessible-seating badges, scan-to-sit → SeatScan wiring and the
      DISABLED food_court unavailable state at Harbour Walk; the
      camera-permission explainer + five demo scan targets routing
      AVAILABLE → SeatConfirm (with the resolved seat) and
      OCCUPIED/INVALID → SeatHelp; seat confirm rendering the resolved
      seat with Available chip, "Yes, start session" →
      `replace("SeatSession", …)` carrying the display-only mock
      session, missing-seat escape hatch; the active-session card
      (seat, Started/Preview until, disclosure) with End session →
      `reason: "ended"` and Simulate expiry → `reason: "expired"`, plus
      the no-active-session fallback; ended vs expired outcome copy
      with seat meta and unknown-reason fallback; and SeatHelp's
      occupied/invalid copy with scanned-seat meta, Scan again /
      Back-to-food-court actions and unknown-outcome fallback.
      Mutation-checked: pointing the scan card at Home, routing the
      AVAILABLE scan to SeatHelp and flipping End session's reason each
      fail exactly the matching suite (sources reverted after). 13 of
      36 screens still lack a suite — next areas: auth/OTP, settings.
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test -- --ci` — 362/362 across 58 suites.)
      (Progress 2026-11-30: the auth/OTP area shipped — five new
      suites in `src/screens/__tests__/` (`SignupScreen`,
      `ForgotPasswordScreen`, `RegisterPhoneScreen`,
      `VerificationScreen`, `CountryPickerScreen`; 22 tests): signup
      form rendering with the four fields, required/email-format/
      password-match validation before `AuthenticationService.register`,
      register → `navigate("RegisterPhone", { flow: "register",
      username })` hand-off (issue #9) and the service-error state,
      plus password visibility toggle and back/sign-in links; forgot
      password rendering, email validation before `checkUserExist`,
      success info vs service-error messages and back links; phone step
      with the default Pakistan country row, required-phone validation,
      mock-OTP send → `navigate("Verification", { flow, destination:
      "+92…", username })` and the country-row → CountryPicker link;
      verification rendering the destination subtitle + on-screen demo
      code, short/wrong-code mock errors, valid `123456` →
      `replace("Main")` with `StorageService.setUser({ username, phone,
      mockSession: true })` for register vs the login-review note with
      no session write, and the resend affordance; country picker
      rendering/search filtering, selection → `navigate({
      name: "RegisterPhone", params: { country }, merge: true })` and
      the no-match empty state. Mutation-checked: dropping the signup
      username param, flipping verification's `replace("Main")` and
      removing the picker's `merge: true` each fail exactly the
      matching suite (sources reverted after). 8 of 36 screens still
      lack a suite — next areas: settings, events/favorites, mall,
      offer. Verified: `npm run lint` (0/0), `npm run typecheck`
      (clean), `npm test -- --ci` — 384/384 across 63 suites.)
      (Progress 2026-11-30: the settings + mall-selector area shipped —
      two new suites in `src/screens/__tests__/` (`SettingsScreen`,
      `MallSelectorScreen`; 9 tests): settings rendering both section
      headers with all five preference rows at their documented
      defaults (order/loyalty/event on, merchant alerts/marketing off),
      independent per-row `valueChange` toggles, the device-only
      footnote and the back button; mall selector rendering both malls
      with addresses and the derived hours summaries (LuckyOne's
      uniform hours → "Daily 10:00–23:00", Harbour Walk's mixed days →
      "See weekly hours"), the default-selected LuckyOne card,
      storage-hydrated selection highlighting, card press → `selectMall`
      + `goBack` with the persisted slug, and the back-without-select
      path. Mutation-checked: flipping the `merchantAlerts` default,
      rewiring the order-updates switch value, forcing the uniform-hours
      branch off and dropping `goBack` from `onSelect` each fail
      exactly the matching suite (sources reverted after). 6 of 36
      screens still lack a suite — next areas: events/favorites, offer,
      explore merchant list. Verified: `npm run lint` (0/0),
      `npm run typecheck` (clean), `npm test -- --ci` — 393/393 across
      65 suites.)
      (Progress 2026-11-30: the events + favorites area shipped —
      three new suites in `src/screens/__tests__/` (`EventsScreen`,
      `EventDetailScreen`, `FavoritesScreen`; 15 tests): event list
      rendering both active LuckyOne events with mall subtitle and the
      expired event hidden, card taps → `navigate("EventDetail", {
      eventId })`, the zero-events empty state (via a `getEventList`
      passthrough mock) and the capability-unavailable state at Harbour
      Walk (its `events` capability flipped DISABLED in the mock
      factory since neither stock mall disables it); event detail
      rendering banner/category/title/subtitle with when/location/
      organised-by rows, the capacity row only when declared, About +
      Registration sections, the register row →
      `navigate("ProfilePlaceholder", …)` hand-off, and unknown-id /
      expired-id unavailable states; favorites rendering the
      mall-scoped empty how-to, a seeded favorite's caption + row with
      `MerchantDetail` hand-off, the trailing heart removing the
      favorite (UI + persisted ids) and multi-favorite counting with
      other-mall ids filtered out. Mutation-checked: retargeting the
      list's `eventId`, flipping the registration hand-off to `Main`
      and dropping the `.filter(Boolean)` each fail exactly the
      matching suite (sources reverted after). 3 of 36 screens still
      lack a suite — next areas: offer detail, explore merchant list,
      ProfilePlaceholder. Verified: `npm run lint` (0/0),
      `npm run typecheck` (clean), `npm test -- --ci` — 408/408 across
      68 suites.)
      (Progress 2026-12-02: the offer detail area shipped — one new
      suite in `src/screens/__tests__/` (`OfferDetailScreen`; 9 tests):
      full percentage-offer render (type-derived headline, title,
      merchant row, description, Active chip, resolver-computed
      validity, all three eligibility bullets, terms row with "3 terms"
      count and the checkout note), BOGO + fixed-amount headlines,
      merchant row → `MerchantDetail { merchantId }` hand-off, terms
      sheet closed → open → close cycle (sheet title, term bullet,
      `Validity:` line, kit Close button), the eligibility-hidden /
      singular "1 term" branch and the sheet's no-extra-terms copy via
      an in-test `getOfferById` fixture (persistent mock restored in
      `afterEach` — a `mockReturnValueOnce` broke on the sheet
      re-render), unknown-id and expired-id unavailable states, and the
      back button. Mutation-checked: dropping the eligibility gate,
      retargeting the merchant navigation, breaking the singular-terms
      ternary, swapping the headline for the raw title and removing the
      no-extra-terms copy each fail exactly the matching suite (sources
      reverted after). 2 of 36 screens still lack a suite — next areas:
      explore merchant list, ProfilePlaceholder. Verified: `npm run
      lint` (0/0), `npm run typecheck` (clean), `npm test -- --ci` —
      417/417 across 69 suites.)
      (Progress 2026-12-02: the explore merchant list area shipped —
      one new suite in `src/screens/__tests__/` (`MerchantListScreen`;
      8 tests): first-page load (Loading → rows with category/cuisine/
      floor subtitles and Open/Closed chips, header + mall meta,
      end-of-list footer), row → `MerchantDetail` hand-off + back,
      load error with the ErrorState Retry recovery (second fetch
      refetches page 1), empty-list state, the capability-unavailable
      state at Harbour Walk (restaurants — the first optimistic default-
      mall fetch is dropped by the screen's requestId guard), page-2
      append via FlatList `onEndReached`, the inline load-more error
      with its Retry recovery, and the `outlets` route kind. Each suite
      mutation-checked: bypassing the capability gate, dropping the
      error `onRetry`, retargeting the row navigation and ignoring the
      `kind` param each fail exactly the matching suite (sources
      reverted after). 1 of 36 screens still lacks a suite —
      ProfilePlaceholder. Verified: `npm run lint` (0/0 after
      `eslint --fix` on the new file), `npm run typecheck` (clean),
      `npm test -- --ci` — 425/425 across 70 suites.)
      (Done 2026-12-02: the last screen shipped — one new suite in
      `src/screens/__tests__/` (`ProfilePlaceholderScreen`; 4 tests):
      route-provided title in both the header role and the EmptyState
      body, the coming-soon fallback when `route.params` is absent, a
      provided title with only the message defaulted, and the back
      button. Mutation-checked: dropping the title fallback and
      removing the back handler each fail exactly their suite, and
      making the header ignore the route title fails the title suite
      (sources reverted after). Final coverage sweep: all 36 screen
      files under `src/screens/` now have a sibling suite (the 37th
      path is the `index.js` barrel — comm-verified). Verified:
      `npm run lint` (0/0), `npm run typecheck` (clean), `npm test --
      --ci` — 429/429 across 71 suites.)

### Quality debt (found in the 2026-12-04 analysis)

- [x] **Auth screens still rendered food-ordering subtitle copy**:
      `auth.welcomeSubtitle` ("Enter your username and password, and
      enjoy ordering food") and `auth.signupSubtitle` ("Join us and
      start ordering your favorite food") — leftovers of the removed
      food-ordering scaffold (the 2026-10-21 removal missed these two
      strings); they render on Signin/Signup. Rewrote both en+ur to
      MallMate-neutral copy ("Sign in to continue to MallMate" / "Create
      an account to get started with MallMate"). No test, doc or TODO
      referenced the old strings. Found + fixed in the same run.
      Verified: `npm run lint` (0/0), `npm run typecheck` (clean),
      `npm test -- --ci` — 445/445 across 73 suites; re-captured
      signin/signup screenshots show the new copy.)
- [x] **Capture pipeline shipped stale compositor frames**: after the
      onboarding gate landed, `scripts/capture-screens.mjs`'s
      `--headless --screenshot --virtual-time-budget` flow could paint
      an earlier frame than the final DOM — the `/Signin` PNG rendered
      the boot Onboarding route while `--dump-dom` and a real-time CDP
      check proved the app itself was correct (all screenshot modes and
      larger budgets reproduced it; `/ForgotPassword` showed a Sign In
      frame in one run). Rewrote `capture()` to drive Chrome over the
      DevTools protocol in real time (Node's built-in WebSocket, fresh
      temp profile per screen, no new dependencies): navigate → wait for
      load complete + stable page text → content guard rejects the
      boot/loading frame and any non-onboarding screen showing
      onboarding copy → screenshot. Found + fixed in the same run.
      Verified: 38/38 captures at 390×844; signin/forgot-password
      spot-checked as the correct screens.)

### Quality debt (found in the 2026-12-07 analysis)

- [x] **README prerequisites understate the capture pipeline's Node
      requirement**: "Getting started → Prerequisites" says "Node.js 18+
      and npm", and the `npm run capture:screens` table row mentions only
      "needs a local Chrome/Chromium" — but `scripts/capture-screens.mjs`
      hard-requires Node 22+ (its header comment says "Node's built-in
      WebSocket — needs Node 22+", and `capture()` throws "Node 22+ is
      required (built-in WebSocket) to run the capture pipeline" when
      `WebSocket` is undefined, as on Node 18/20). No `engines` field or
      `.nvmrc` corrects the README. Fix: state Node 22+ as the
      prerequisite (or call out the capture script's requirement
      separately in the table row). (Done 2026-12-08: both spots fixed —
      the Prerequisites bullet keeps "Node.js 18+ and npm" for the app
      itself and adds a parenthetical that `npm run capture:screens`
      needs Node.js 22+ (DevTools `WebSocket`), and the scripts table
      row now says "needs Node.js 22+ and a local Chrome/Chromium".
      Doc-only — verified by re-reading both edited lines against
      `scripts/capture-screens.mjs` lines 12/255–256.)
- [x] **README automation table overstates `opencode.yml`'s blocked-run
      behaviour**: the `opencode.yml` row says "Blocked? It opens a
      question issue @-mentioning you instead of guessing" as blanket
      behaviour, but only the `issue-task` job does that
      (`.github/workflows/opencode.yml` issue-task `gh issue create
      --title "question: …"`); the `comment-task` job (issue_comment +
      pull_request_review_comment triggers) instead instructs the agent
      to "comment your numbered questions on the thread instead of
      guessing" and never creates an issue. Fix: distinguish the two
      jobs in the cell. (Done 2026-12-08: the cell now reads "Blocked?
      The issue run (`issue-task`) opens a question issue @-mentioning
      you; a comment run (`comment-task`) comments its numbered
      questions on the thread instead — neither guesses." Doc-only —
      verified by re-reading the cell against `opencode.yml`
      issue-task's `gh issue create` step and comment-task's
      "comment your numbered questions on the thread" instruction.)
- [x] **README project-structure tree omits shipped top-level files**:
      the tree reads as a complete root listing (`├── …└── src/`) but
      leaves out `AGENTS.md` (linked from the README body),
      `babel.config.js` (referenced in README), `jest.setup.js` (wired
      via package.json `jest.setupFiles`), `LICENSE` (linked at the
      bottom), plus `.eslintrc.js`, `.prettierrc` and
      `package-lock.json`. Every listed entry exists; the gap is
      omission. Fix: add them (or a config-files line) to the tree.
      (Done 2026-12-08: all seven added as individual entries —
      `package-lock.json` after `package.json`, `babel.config.js` +
      `jest.setup.js` after `tsconfig.json`, `.eslintrc.js` +
      `.prettierrc` after `webpack.config.js`, and `AGENTS.md` +
      `LICENSE` before `TODO.md` — each with a one-line comment.
      Verified against a root `ls -A`: every added path exists.
      Doc-only — verified by re-reading the tree.)

### Quality debt (found in the 2026-12-10 analysis)

- [x] **`ToggleButton` ignores controlled `value` changes — the knob
      desyncs from the switch state**: the knob's `Animated.Value` is
      seeded once from `value` at mount
      (`src/components/ToggleButton.js:35`) and only animated inside
      `toggleHandle` on press — no effect re-syncs it when the
      controlled `value` prop changes after mount. Real flow:
      `SigninScreen` fetches the remembered username async and flips
      `rememberMe` to `true` after mount, so a returning user sees
      `accessibilityState.checked=true` and the green "on" track while
      the knob stays at the off position (the existing SigninScreen test
      only asserts the a11y state; ToggleButton has no suite of its
      own). Fix: add a `useEffect` animating the knob to
      `value ? 32 * size : 0` when `value`/`size` change, plus a
      ToggleButton suite covering the controlled flip. (Done 2026-12-12:
      the knob's `Animated.Value` is now driven purely by a `useEffect`
      keyed on `isActive`/`size` (first run skipped — the value is
      seeded at mount), so controlled flips after mount and `size`
      changes re-sync the knob; `toggleHandle` only flips internal
      state (uncontrolled) / reports `onValueChange` (controlled) and no
      longer animates directly. New `ToggleButton.test.js` suite (6
      tests): mount seeds without animating, controlled false→true→false
      re-syncs to 16/0, a11y checked tracks the value, uncontrolled
      press animates, controlled press leaves the knob to the parent,
      size change re-animates to 32. Verified: `npm run lint` (0/0),
      `npm run typecheck` (clean), `npm test -- --ci` — 451/451 across
      74 suites.)
- [x] **README project-structure tree still omits `.gitignore`**: the
      2026-12-08 pass added the seven shipped-but-omitted top-level
      files but missed `.gitignore` — a tracked dotfile (it carries the
      owner's security fix noted later in the README) sitting right
      next to the listed `.eslintrc.js`/`.prettierrc` in a tree that
      reads as a complete root listing. Add it to the tree. (Done
      2026-12-12: `.gitignore` added right after `.prettierrc` with a
      one-line comment covering its three jobs — node_modules, build
      output, .env secrets. Verified against `git ls-files` (tracked)
      and a root `ls -A`. Doc-only — verified by re-reading the tree.)
- [x] **AGENTS.md barrel rule overstates scope**: "Every source folder
      under `src/` has an aggregator" is false — the 14 first-level
      `src/screens/<area>/` folders have no barrel (only the parent
      `src/screens/index.js`), while the rule's parenthetical list omits
      `src/components/mallmate/`, which does have one. Reword to scope
      the rule to first-level folders (and name `mallmate/`) so agents
      don't add barrels to 14 screen subfolders. (Done 2026-12-12: the
      bullet now scopes the rule to "every first-level source folder
      under `src/`", names `src/components/mallmate/` as a
      second-level barrel, and states the 14 `src/screens/<area>/`
      subfolders deliberately have no barrel — parent
      `src/screens/index.js` is the single screen aggregator. Verified
      against a per-folder `ls`: first-level barrels exactly as listed,
      zero `index.js` in any area subfolder, `mallmate/index.js`
      present. Doc-only — verified by re-read.)

### Blocked — do NOT implement until the owner decides

P0 business decisions from
[`08-decisions/OPEN_DECISIONS.md`](./MallMate_Project_Blueprint/08-decisions/OPEN_DECISIONS.md):
payment model, merchant settlement, payment provider choice, LuckyOne data
and branding permissions, ordering scope, loyalty funding, ranking data
coverage, merchant onboarding verification. Additionally: **no cart /
checkout / payment UI logic, no loyalty earn-redeem logic, no real ranking
computation, no QR validation or seat-session rules, no parking, and no
live map routing** — those need the decisions above or real integration
data (keys, floor plans, merchant catalogs). Presentation-only screens on
mock data (Stages D–F) are allowed.

## Legacy backlog — food-ordering scaffold

P0 — App is broken / blocking

- [x] **Install a vector icon package.** Migrated all icon imports
      (`SigninScreen`, `FoodCard`, `RestaurantCard`, `RestaurantMediumCard`)
      from the uninstalled `react-native-vector-icons` to `@expo/vector-icons`
      (bundled with Expo).
- [x] **Fix hook misuse in `SigninScreen.signIn()`** (`src/screens/SigninScreen.js`):
  - `useUserManagement()` is now called at the top level of the component.
  - The response is referenced as `response` (was the undefined
    `loginResponse`).
- [x] **Fix duplicate keys in `src/constants/ApiContants.js`.** Renamed to
      `ALL_RESTAURANTS` (`"/getAllRestaurants"`) and `BOOKMARK_LIST`
      (`"/bookmark"`); consumers (`RestaurantService`, `BookmarkService`)
      updated. Note `RestaurantService` previously read a non‑existent
      `RESTAURANT` key, so its URLs contained `undefined`.
- [x] **Make the backend URL configurable.** `ApiContants` resolves the base
      URL from `EXPO_PUBLIC_BACKEND_URL`, then `expo.extra.backendUrl`
      (`app.json` via `expo-constants`), then falls back to
      `http://localhost:3001`. No hardcoded IPs remain.

## P1 — Missing screens & flow

- [x] `SignupScreen` — created (validation + `AuthenticationService.register`)
      and registered in the navigator.
- [x] `ForgotPasswordScreen` — created (email lookup via `checkUserExist`)
      and registered in the navigator.
- [x] `RegisterPhoneScreen` + `VerificationScreen` (still stubbed as comments
      in `src/navigators/index.js` and `src/screens/index.js`). (Skipped
      2026-10-19: no phone/OTP endpoints exist in `ApiContants`/
      `AuthenticationService` and nothing in the signup flow references a
      phone step — building it would mean inventing the verification flow
      and hook points. Needs owner input on the intended flow first.)
      (2026-10-19 later run: a provisional implementation was briefly
      committed to `work` by mistake and reverted in the next commit —
      nothing ships until the flow question in issue #9 is answered.)
      (2026-10-21: the owner ANSWERED the flow on issue #9 — "register →
      otp → app, login → check if not sus proceed without otp / if sus ask
      for otp → app". Build as a presentation-only mock flow on the seat
      session precedent: OTP send/verify stand-ins in `src/mock/`, no real
      validation rules, country picker via `CountryCode.js` + `FlagItem`.)
      (Done 2026-10-21: `src/mock/otp.js` stand-ins — `sendMockOtp`
      (demo code `123456`, `!error` destination fails recoverably),
      `verifyMockOtp` (6-digit demo code only), `isSuspiciousLogin`
      (usernames containing "sus" stand in for the backend risk check).
      Three stack routes — `RegisterPhone` (country row via `CountryPicker`,
      phone entry, mock send), `CountryPicker` (searchable bundled
      `CountryCode` list rendered with `FlagItem`, selection merged back
      into RegisterPhone), `Verification` (6-digit entry, resend, on-screen
      demo-code note, review-note for the login flow). Signup success now
      navigates RegisterPhone → Verification → Main with a mock session;
      Signin routes suspicious usernames through Verification and everyone
      else straight to Main. New screens use `t()` (`otp.*` keys, en+ur).
      No SMS, no real validation, no backend endpoints.)
- [x] Post‑login main flow: home / restaurants, restaurant detail, food detail,
      cart, bookmarks, profile. Components already exist
      (`RestaurantCard`, `RestaurantMediumCard`, `FoodCard`, `WelcomeCard`,
      `CategoryMenuItem`, `CategoryListItem`) but no screens use them.
      (Item text corrected 2026-10-19: sign‑in DOES navigate now —
      `SigninScreen` replaces into the MallMate `Main` tab navigator. What's
      missing is a legacy restaurant/cart flow that consumes those scaffold
      components. Needs owner direction: build the legacy flow, or retire
      this item and the unused components now that MallMate covers
      discovery.) (Retired 2026-10-21: the owner answered "remove the legacy
      stuff" on issue #9 — MallMate covers discovery, so the legacy flow is
      not built. Removed in the same pass: the six unused components
      (`FoodCard`, `RestaurantCard`, `RestaurantMediumCard`, `WelcomeCard`,
      `CategoryMenuItem`, `CategoryListItem`), the dead services
      (`RestaurantService`, `FoodService`, `CartService`, `BookmarkService`,
      `UserService`, `StaticImageService`), `General.js` (onboarding copy),
      the unused Poppins/image assets including the ~58MB
      gallery/logo/poster trees, and the unused `lottie-react-native`
      dependency. Kept: `Separator` + `ToggleButton` (in use), `FlagItem`
      (parked for the OTP flow), `Images.FACEBOOK`/`GOOGLE` (future social
      re-wire), `Colors.js` (ToggleButton).)
- [x] Wire social sign‑in buttons (Facebook / Google) or hide them until real
      auth exists. (Done via the "hide" option: no social auth provider is
      integrated, so the "OR / Connect with Facebook / Connect with Google"
      block and its dead styles/imports were removed from `SigninScreen`.
      `Images.FACEBOOK`/`Images.GOOGLE` assets and constants are kept for a
      future re-wire.)
- [x] Country code picker screen (`CountryCode.js` + `FlagItem.js` are ready;
      note `countryflags.io` is dead — use emoji flags or a bundled image set).
      (Parked with the phone‑verification flow — issue #9: a provisional
      CountryCode screen was reverted in commit `22ac53c` because its only
      entry point is the also‑parked `RegisterPhoneScreen`. 2026-10-21: the
      flow is now decided (register → OTP → app; login → OTP only when the
      backend flags a suspicious attempt) — build the picker together with
      the OTP screens. `FlagItem` was kept and restyled to MallMate theme
      fonts/logical margins during the legacy removal.) (Done 2026-10-21
      with the OTP flow: `CountryPickerScreen` stack route — searchable
      filter over the bundled `CountryCode` list (emoji flags, no remote
      flag service), rows rendered with `FlagItem`, selection merged back
      into `RegisterPhone`. Entry point: the country row on RegisterPhone.)

## P2 — State, storage & auth hardening

- [x] Replace/upgrade `useUserManagement` (`src/utils/userData.js`) with a
      Context or Redux store so the logged‑in user is shared across screens.
      (Stale duplicate — already done via the React Context entry below.)
- [x] **Fix `StorageService`:**
  - `setUser` now `JSON.stringify`s before writing.
  - `getUser` reads the same `"user"` key and `JSON.parse`s the result.
- [x] Replace/upgrade `useUserManagement` (`src/utils/userData.js`) with a
      React Context (`UserProvider` + `useUserManagement`), mounted in
      `src/navigators/index.js`, so the logged‑in user is shared across
      screens and persisted.
- [x] Fix `StorageService`:
  - `setUser` now `JSON.stringify`s before writing to `AsyncStorage`.
  - `getUser` reads the same `"user"` key that `setUser` writes and parses it.
  - Added `removeUser()`; fixed the `AsyncSorage` typo.
- [x] **Restore the persisted session on app launch (client-only half of
      the old "Persist the token and restore session" item)**:
      `UserProvider` hydrates the stored user from AsyncStorage on mount
      (exposing a `hydrated` flag) and the root navigator holds a themed
      loading frame until the read settles, then boots into `Main` when a
      user exists and at `Signin` otherwise — the owner decided this on
      issue #12 (2026-10-30: "if there is user data in persistent memory
      then load into the main page of the app"; Remember me confirmed
      good, already shipped). Sign-out (2026-10-23) clears storage +
      resets the stack to Signin, so the escape hatch holds; web deep
      links still override the boot route (capture script unaffected).
      An in-flight hydration read cannot clobber a newer
      `updateUser`/`resetUser` (wroteRef guard). (Done 2026-12-04:
      hydration in `src/utils/userData.js` + `RootNavigator` gate and
      `initialRouteName={userData ? "Main" : "Signin"}` in
      `src/navigators/index.js`; 4 new UserProvider hydration tests +
      2 navigator boot tests, mutation-checked (hard-coding
      `initialRouteName` to Signin or dropping the `hydrated` gate each
      fails the boots-into-Main case; removing the wroteRef guard fails
      the clobber test); screen-test render helpers now flush hydration
      inside `act` (zero new act warnings). Verified: `npm run lint`
      (0/0), `npm run typecheck` (clean), `npm test -- --ci` — 435/435
      across 72 suites (was 429/429 across 71), `npx expo export:web`
      exit 0.)
- [ ] **Persist the auth token and wire `refreshToken()` into the auth
      flow** (the remaining backend half of the old item): no flow
      produces a real token today — the mock OTP session is
      `{username, phone, mockSession: true}` and real login always fails
      without a backend — so inventing a token/refresh shape would guess
      the API (Skipped 2026-10-23). Needs a live backend contract; when
      one exists, persist the token, call `refreshToken()` before expiry
      and attach the bearer header once in `apiClient.ts` (AGENTS.md —
      pairs with the P3 auth-headers item below). The client-only
      session-restore half shipped 2026-12-04 (see the [x] item above).
- [x] Decide on a state library (Redux Toolkit vs React Query vs Context) and
      remove the commented‑out `react-redux` / `src/actions` leftovers in
      `FoodCard.js` and `RestaurantCard.js`. (Done: Context is the decision —
      `UserProvider`/`MallProvider`/`FavoritesProvider` are mounted in
      `src/navigators/index.js` and `react-redux` is not installed (AGENTS.md:
      "Redux was removed"). Dead `useDispatch`/`useSelector`/`../actions`
      imports and their commented dispatch/selector bodies were removed from
      `FoodCard.js` and `RestaurantCard.js`; the local console-stub cart/
      bookmark handlers they guarded are unchanged.)

## P3 — API & data cleanup

- [ ] `AuthenticationService.login` performs a **GET with a request body** and
      stringifies `user` into the URL path (`/api/getUser/{json}`). Redesign to a
      proper `POST /login` (requires backend coordination — the bogus second
      argument to `axios.get` was removed, behaviour unchanged).
- [x] Remove the hardcoded `test()` endpoint / dead `ngrok` URLs from
      `AuthenticationService.js`.
- [x] Consolidate `resdata.js` / `fooddata.js` / `Mock.js` mock data vs the live
      API; decide which is the source of truth. (Done: decision documented in
      AGENTS.md architecture rules — services are the live‑API path and
      `src/mock/` is the single mock‑data source. The three legacy scaffold
      files were provably dead — exported from the constants barrel but
      imported by no screen, component, service, test or script — so they were
      deleted along with their barrel exports; README's mock‑data bullet now
      points at `src/mock/`.)
- [ ] Services ignore auth headers everywhere — add them consistently once token
      storage works.

## P4 — Tooling & quality

- [x] Add ESLint (`eslint-config-universe` or similar) + `npm run lint`.
- [x] Bring the existing codebase to a clean lint baseline: run
      `npx eslint . --fix` (clears ~260 of the ~275 current warnings) and
      fix the remainder by hand. (Done: baseline was 174 warnings / 0
      errors; `npx eslint . --fix` cleared 159; the 15 leftovers were
      fixed by hand — unused imports removed from `FoodCard`,
      `RestaurantCard`, `RestaurantMediumCard`, `WelcomeCard`,
      `ToggleButton`; unused `setAnimatedValue` setter dropped in
      `ToggleButton`; unused catch args renamed to `_error` in
      `Bookmark`/`Cart`/`Food`/`Restaurant` services. `npm run lint` now
      reports 0 errors and 0 warnings; AGENTS.md verification note
      updated to match.)
- [x] Add tests (Jest + `@testing-library/react-native`) for services and the
      sign‑in flow; add `npm test`. (Done incrementally: `npm test` +
      jest-expo landed earlier; this pass added
      `src/services/__tests__/authenticationService.test.js` —
      register/login/checkUserExist/refreshToken cover validation
      short-circuits, URL/body/params wiring (including a test that locks
      the current GET-with-credentials quirk from P3 so a redesign
      updates it deliberately) and never-throws failure envelopes, axios
      mocked — plus `src/screens/__tests__/SigninScreen.test.js`: form
      renders with no social buttons, error message on failed login,
      submit → `replace("Main")` on success, forgot-password/signup
      navigation, password-visibility toggle (services mocked, screen
      wrapped in `UserProvider`). New global `jest.setup.js` mocks
      `react-native-safe-area-context` (wired via `setupFiles`).
      5 suites / 34 tests, all passing.)
- [x] Consider TypeScript migration for screens/services. (Done: decision =
      migrate file-by-file under `strict`; the first slice lands the pattern —
      `src/services/apiClient.js` → `apiClient.ts` (typed envelope helpers,
      `unknown` payload/catch narrowing via type guards) and
      `ProfilePlaceholderScreen` → `.tsx` typed with
      `RootStackScreenProps<"ProfilePlaceholder">` from the new
      `src/types/navigation.ts` (`RootStackParamList` mirroring the root
      stack routes + params). Added the missing `@types/react` devDependency
      (required for any `.tsx`) and a JSDoc optional-props signature on the
      kit `EmptyState` so its inferred props match real usage. Barrels and
      the navigator are untouched — extensionless imports resolve `.ts`/`.tsx`
      in tsc/jest/Metro. Remaining screens/services stay JS until touched;
      future slices follow the AGENTS.md note. Verified: lint 0/0 (ESLint
      covers `.ts`/`.tsx`), typecheck clean, 34/34 tests.)
- [x] Add `react-native-reanimated` / gesture handler setup notes if the stack
      navigator needs them. (Done: audited the need — `@react-navigation/stack`
      hard-requires `react-native-gesture-handler` (already a dependency) but
      nothing imported it at the app entry, which is the documented setup;
      `App.js` now imports it first. Reanimated is not installed and not
      needed (animations use `Animated` + lottie) — README "Navigation setup
      notes" documents both, including the Babel-plugin caveat if reanimated
      is ever added. Verified: lint/typecheck/tests clean and the web export
      still compiles and renders.)
- [x] Review `app.json` (icon/splash/name `user_logsignin`) and rename the
      package to match the product. (Done via the MallMate "App identity"
      item above — app.json + package.json renamed, splash/adaptive
      backgrounds themed.)
- [x] `expo-doctor` still flags pre‑existing version drift (`expo`,
      `lottie-react-native`, `react-native`, `react-native-safe-area-context`)
      — align them with `npx expo install --check` when convenient. (Done:
      `npx expo install --check` → `--fix` aligned all four to the Expo
      SDK 50 expected versions — `expo@~50.0.20`, `lottie-react-native@6.5.1`,
      `react-native@0.73.6`, `react-native-safe-area-context@4.8.2`; a
      follow-up `--check` reports "Dependencies are up to date". Verified:
      lint 0/0, typecheck clean, 34/34 tests, web export compiles and the
      home screenshot still renders.)

---

## Done

- [x] **Software-factory automation.** Issue runs now auto-open *and*
      auto-merge PRs via a before/after branch-list diff (works even when
      the agent forgets `gh pr create`); comment runs merge issue-driven
      branches and PR-driven commits; the scheduled worker loops up to 3
      tasks per run (every 2h), ships a README `todoAgent Ran` footer each
      run, and stops to open a question issue mentioning the owner whenever
      it is blocked.

- [x] Project scaffolded with Expo SDK 50, Poppins fonts, navigation skeleton.
- [x] Sign In screen with validation, loading animation and error display.
- [x] Service layer (`AuthenticationService`, `RestaurantService`, `FoodService`,
      `CartService`, `BookmarkService`, `UserService`, `StorageService`,
      `StaticImageService`).
- [x] Design tokens (`Colors`, `Fonts`, `Images`) and responsive helpers
      (`Display`).
- [x] README.md and AGENTS.md written.
- [x] Vector icons migrated to `@expo/vector-icons` (Expo SDK 50 bundling fixed).
- [x] `SigninScreen` hook misuse fixed — `useUserManagement` called at component
      top level; `loginResponse` → `response`.
- [x] `ApiContants.js` duplicate keys resolved (`ALL_RESTAURANTS` / `RESTAURANT`;
      `BOOKMARK` no longer shadowed by `"/test"`). `RestaurantService` updated.
- [x] Backend base URL is configurable via `EXPO_PUBLIC_BACKEND_URL` /
      `app.json` `extra.backendUrl` (`expo-constants`), replacing the
      hardcoded IP in `ApiContants.js` and `AuthenticationService.test()`.
- [x] `StorageService.setUser`/`getUser` key and serialization mismatch fixed.
- [x] P0 hardening: icon package migration, `SigninScreen` hook fix, duplicate
      API constant keys, configurable backend URL.
- [x] `SignupScreen` and `ForgotPasswordScreen` implemented and wired into the
      navigator.
- [x] User state moved to a shared `UserProvider` context; `StorageService`
      fixed (key mismatch, missing `JSON.stringify`).
- [x] Removed dead `test()` endpoint / `ngrok` leftovers from
      `AuthenticationService`.
- [x] Added missing `react-native-screens` peer dependency (required by
      `@react-navigation/stack` outside Expo Go) plus explicit
      `@expo/vector-icons`, `expo-constants`, `expo-font` dependencies.
- [x] GitHub Actions automation hardened: issue-triggered OpenCode runs now
      auto-open **and auto-merge** a PR (deterministic `opencode/issue-<n>`
      branch + merge step); daily 09:00 UTC TODO agent does one task or
      analyzes the repo, always appends a `todoAgent Ran` footer to README,
      and auto-merges; triggers restricted to OWNER with documented
      customization comments in both workflows.
- [x] **TypeScript introduced incrementally**: `tsconfig.json` with
      `allowJs: true` (existing JS stays JS, `checkJs` off), `typescript`
      devDependency and `npm run typecheck` (`tsc --noEmit`);
      `src/types/mallmate.ts` (+ `src/types/index.ts` barrel) defines core
      entity types `Mall`, `Capability`, `Merchant`, `OpeningHours` derived
      from `02-data/ERD.md`. No existing screens converted.
- [x] ESLint + Prettier introduced (`eslint-config-universe` `universe/native`,
      `.eslintrc.js` + `.prettierrc`) with `npm run lint`; existing style
      debt left as warnings pending a follow-up `--fix` pass.
- [x] Legacy food-ordering scaffold removed per the owner decision on issue
      #9 ("remove the legacy stuff"): six unused components, six dead
      services, `General.js`, `Fonts.js`, Poppins TTFs, unused images
      (incl. the ~58MB gallery/logo/poster trees) and the unused
      `lottie-react-native` dependency; barrels, README and AGENTS updated.
- [x] Phone-OTP auth flow (presentation-only) built on the owner's decided
      flow from issue #9: `src/mock/otp.js` stand-ins, `RegisterPhone` +
      `CountryPicker` + `Verification` stack routes, Signup rewired to
      register → OTP → app, Signin routes suspicious usernames through the
      OTP step. No SMS, no real validation, no backend endpoints.
