# AGENTS.md

Guidance for AI agents (and humans) working on this repository.

## What this project is

An **Expo SDK 50 / React Native 0.73** JavaScript app. Historically a food
ordering scaffold (sign‑in flow implemented); **it is now becoming the
MallMate multi‑mall app** (see below). TypeScript is introduced incrementally
(`tsconfig.json` with `allowJs`); new type files live in `src/types/`.
`npm run lint` (ESLint) and `npm run typecheck` (`tsc --noEmit`) exist; there
is a `test` script (`npm test`, `jest-expo`) with first suites under
`src/*/__tests__/`.

Entry point: `App.js` → loads fonts → renders `src/navigators/index.js`.

## MallMate — the direction

The product blueprint lives in
[`MallMate_Project_Blueprint/`](./MallMate_Project_Blueprint/README.md)
(source of truth for features, design and API shape). Read, in order:

1. `MallMate_Project_Blueprint/PRD.md`
2. `MallMate_Project_Blueprint/08-decisions/OPEN_DECISIONS.md`
3. Then whichever blueprint doc your task links to.

Rules for agents working toward MallMate:

- **The actionable queue is the "MallMate" section of `TODO.md`.** Pick one
  small item, implement it, verify it, mark it done. Never attempt a whole
  phase.
- **Respect the "Blocked" list in `TODO.md`.** Payments, loyalty ledger,
  rankings and backend work are blocked on business decisions — do not
  implement them, even partially.
- **New MallMate code uses `src/constants/Theme.js`** (Midnight Graphite +
  Emerald tokens) and `src/constants/Capabilities.js` (capability keys /
  statuses). `Colors.js` survives only for `ToggleButton` (the lone
  remaining consumer) — do not rewrite it just to swap tokens.
- **TypeScript is introduced incrementally** (`allowJs`): new type files are
  `.ts`, existing `.js` files stay as they are unless a TODO item says to
  convert them. The first migration slice landed the pattern: services can be
  renamed to `.ts` and screens to `.tsx` with props typed as
  `RootStackScreenProps<"Route">` from `src/types/navigation.ts` (keep
  `RootStackParamList` in sync when converting); everything is `strict`, so
  converted files need real narrowing (JS kit components may need a JSDoc
  `@param` to mark props optional — `EmptyState` has one). Converted so far:
  `src/services/apiClient.ts` and `ProfilePlaceholderScreen.tsx`
  (`@types/react` is a devDependency — required for any `.tsx`).
- The blueprint recommends a feature‑folder layout long term
  (`01-architecture/PROJECT_STRUCTURE.md`); keep new screens organized under
  `src/screens/<area>/` so a later restructure is cheap.

## Commands

```bash
npm install          # install dependencies
npm start            # expo start (dev server)
npm run android      # expo start --android
npm run ios          # expo start --ios
npm run web          # expo start --web
```

There is now a `lint` script (ESLint + Prettier via `eslint-config-universe`,
`npm run lint`), `npm run typecheck` (`tsc --noEmit`) and a `test` script
(`jest-expo` preset, `npm test`; AsyncStorage is mapped to its jest mock via
`moduleNameMapper` in `package.json`). Do not claim verification you cannot
perform; at minimum re-read the files you changed and keep JSX/imports
consistent, and run `npm run lint` (the codebase is at a clean baseline —
0 errors and 0 warnings; keep it that way) plus `npm test` when you touch
covered code.

## Architecture rules

- **Barrel files.** Every first-level source folder under `src/` has an
  aggregator — `index.js` (`src/components/`, `src/constants/`,
  `src/i18n/`, `src/mock/`, `src/navigators/`, `src/screens/`,
  `src/services/`, `src/utils/`) or `index.ts` for `src/types/` — as does
  `src/components/mallmate/`. The 14 area subfolders under
  `src/screens/<area>/` deliberately do **not** get their own barrel (the
  parent `src/screens/index.js` is the single screen aggregator). Test
  (`src/**/__tests__/`) and asset (`assets/`) folders have no barrel. When
  you add a module, export it from the barrel too, and import via the
  folder (`../components`, `../services`), not deep relative paths.
- **Screens live in `src/screens/`,** registered either as stack routes in
  `src/navigators/index.js` or as the five bottom‑tab screens (Home,
  Explore, Map, Rewards, Profile) in `src/navigators/MainTabNavigator.js`.
  A screen must be exported from `src/screens/index.js` *and* registered in
  one of those two navigators. All auth screens shipped 2026-10-21 (Signin,
  Signup, ForgotPassword, plus the phone‑OTP trio `RegisterPhoneScreen`,
  `VerificationScreen`, `CountryPickerScreen` — mock flow per owner
  decision on issue #9) and are registered; MallMate tab/stack screens
  live under `src/screens/<area>/`.
- **Network calls only in `src/services/`.** Services return a stable envelope:
  `{ status: boolean, message: string, data?: any }`. Keep that shape.
- **API paths and base URL come from `src/constants/ApiContants.js`.** Never
  hardcode a host inside a service — resolve every path and the base URL from
  `ApiContants` (the hardcoded-IP cleanup shipped; don't regress it).
- **New MallMate network calls go through the shared API client helper**
  (`src/services/apiClient.ts`) — see "API client helper" below.
- **Mock data lives in `src/mock/`** (barrel‑exported) — that is the single
  source of truth for preview/demo data. Services are the live‑API path.
  The legacy scaffold mocks (`resdata.js`, `fooddata.js`, `Mock.js`) were
  removed as dead code — don't reintroduce them.
- **Design tokens**: MallMate code uses `src/constants/Theme.js` (see the
  MallMate section). The legacy palette lives in `src/constants/Colors.js`
  (only `ToggleButton` still consumes it); `Fonts.js` was removed with the
  legacy scaffold — font names come from `Theme.fontFamily`. Don't inline
  hex colors or font names.
- **Styling** is `StyleSheet.create` at the bottom of each component file,
  sizing with plain React Native values and `Theme.js` tokens (the
  `Display.setWidth/setHeight` percentage helpers are only used by the
  legacy `FlagItem` — MallMate screens do not use them).
- **State:** Redux was removed (and the old commented‑out
  `useDispatch`/`useSelector`/`src/actions` leftovers have been cleaned up).
  Current state lives in local `useState` plus React Context providers
  (`useUserManagement` in `src/utils/userData.js` — hydrates the persisted
  user on launch so the root navigator can boot into Main, plus the mall and
  favorites contexts).

### API client helper (`src/services/apiClient.ts`)

New MallMate network code should use the shared typed axios wrapper instead of
calling `axios` directly:

```js
import { ApiClient } from "../services";
// or: import ApiClient from "../services/apiClient";

const res = await ApiClient.get("/malls");
if (res.status) {
  // res.data is the payload
} else {
  // res.message is a user-safe string; the call never threw
}
```

- **Base URL** is always `ApiContants.BACKEND_API.BASE_API_URL` (resolved in
  `ApiContants.js` from `EXPO_PUBLIC_BACKEND_URL` / `app.json`
  `extra.backendUrl`). Do not pass a different host unless you have a
  documented reason.
- **Never throws.** `get`/`post`/`put`/`patch`/`del` and `request` always
  resolve to `{ status: boolean, message: string, data?: any }` — the same
  envelope legacy services already return. HTTP/network failures become
  `{ status: false, message }`.
- **Envelope-shaped bodies.** A `2xx` body that already looks like
  `{ status: boolean, ... }` has its `message` (with a fallback) and its
  nested `data` field lifted into the envelope — but `status` is not passed
  through: every `2xx` resolves `{ status: true, ... }` even when the body
  itself says `status: false` (HTTP outcome governs). Otherwise a `2xx`
  yields `{ status: true, message, data }` where `data` is the body (or its
  nested `data` field).
- **Types** live in `src/types/api.ts` (`ApiEnvelope<T>`,
  `ApiSuccessEnvelope`, `ApiFailureEnvelope`) and are re-exported from
  `src/types`. Prefer the helper over hand-rolling envelope shaping.
- **Auth headers are not wired yet** (no flow produces a real token — the
  user session restores from AsyncStorage, but there is no bearer token to
  attach). When a token lands, attach it here once — not in each service.
- Prefer migrating a legacy service onto the helper only when you touch that
  service; do not mass-rewrite existing endpoints as a drive-by.

## Known landmines (read before editing)

1. ~~**Dead third‑party API:** `countryflags.io` in `ApiContants.COUNTRY_FLAG`.~~
   Fixed: `COUNTRY_FLAG` removed; country picker uses emoji flags from
   `CountryCode.js`.
2. **`AuthenticationService.login`** still does a GET with the credentials
   JSON‑stringified into the URL path (see TODO P3) — do not copy that pattern
   into new services.
3. **Web build:** `webpack.config.js` maps node's `crypto` to `false` so
   Expo web compiles (`expo-modules-core/uuid`). Do not delete it.

Previously documented and now fixed (do not regress): icons come from
`@expo/vector-icons`; `SigninScreen` calls `useUserManagement` at the top level
with `response?.data` and declares it only once; `ApiContants.js` has unique
keys (duplicate keys fixed long ago; the dead legacy endpoint keys were
removed in 2026-10-23 — only the auth paths remain); the backend URL is
configurable via `EXPO_PUBLIC_BACKEND_URL` / `app.json` `extra.backendUrl`
(`expo-constants`); `StorageService` serializes with `JSON.stringify`/
`JSON.parse` on the shared `"user"` key; `useUserManagement` is a React
Context (`UserProvider`) shared across screens; `SignupScreen` and
`ForgotPasswordScreen` exist and are registered in the navigator; the
commented‑out `react-redux`/`src/actions` leftovers in the legacy card
components are removed (state is Context + local `useState`; those
components were themselves deleted in the 2026-10-21 legacy removal).

## Conventions

- JavaScript‑first (`.js`, JSX), double quotes in newer files, 2‑space
  indent; TypeScript is introduced incrementally under `strict` (see the
  MallMate note above) — new type files are `.ts`, existing `.js` files
  stay as they are unless a task says to convert them.
- Export style: source modules mostly default‑export — screens,
  services and components do, as do most `src/constants/` files
  (`Theme.js`, `ApiContants.js`, `Capabilities.js`, `Colors.js`, …) —
  while utils are mixed (the context providers `UserProvider`/
  `MallProvider`/`FavoritesProvider` are named exports, the hooks
  default‑export). Consumers see named imports because the folder
  barrels (`src/*/index.js`) import the defaults and re‑export them
  under names; match your folder's existing pattern and add new
  modules to the barrel.
- Network service functions (`AuthenticationService`, `ApiClient` consumers)
  are `async` and never throw — they catch and return
  `{ status: false, message }`. The envelope rule does not apply to
  non‑network services: `StorageService` helpers never throw either, but
  they resolve to safe defaults (`null`/`[]`, or a fire‑and‑forget
  `undefined`) — no envelope fields.
- Comments in the codebase are often commented‑out legacy code; don't assume
  they are intentional documentation.
- Keep `App.js` minimal (font loading + navigator mount).

## When you finish a task

- Update `TODO.md`: move completed items to Done, add any new debt you created.
- Update `README.md` if you changed setup steps, scripts or architecture.
- Do not add dependencies without checking `package.json` first.
