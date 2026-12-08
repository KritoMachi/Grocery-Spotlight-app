This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Project context

This is Grocery Spotlight, the CS4803 Group 5 app. It helps budget-conscious grocery shoppers by combining staple prices against their usual levels, in-season produce, and a near-term price outlook. MVP scope from the team Design Documentation (PRD): staple price checks, the seasonal produce list and the price outlook. The staple watchlist is not in the MVP, and swap suggestions are optional.

Keep user-facing text plain for people who know nothing about economics. Do not show CPI or index jargon in the UI.

The README has a table of which tab lives in which files. Read it before adding or moving screens.

## BLS price data and the API key

- Price data comes from the U.S. Bureau of Labor Statistics. `src/services/cpi.ts` (Grocery prices tab) and `src/services/prices.ts` (item prices) both read `process.env.EXPO_PUBLIC_BLS_API_KEY`.
- The key lives only in `.env.local` at the project root. Never use a plain `.env`, because `.gitignore` only covers `.env*.local`. Never hardcode the key, commit it, or repeat it in code, commit messages, pull request text, docs or chat. Do not ask the user to paste it. Tell them to add it to `.env.local` themselves. Setup steps are in the README.
- Changing an env variable needs a dev server restart: `npx expo start --clear`.
- The app must keep working without a key (lower BLS daily limit) and without network. In `cpi.ts` the fallback order is live data, then the cached copy, then the bundled sample in `src/data/cpiSample.ts`. Do not remove a step.
- `cpi.ts` caches under the `cpi-cache-v2` key. Bump the version suffix if the cached data shape changes.
- BLS did not publish October 2025 CPI. Never assume every month has a value. Missing months are gaps.
- `EXPO_PUBLIC_` variables are bundled into the app and visible to anyone who has it. That is fine for a free BLS key and wrong for real secrets.

## Git and workflow

- Commits and pull requests are authored by the developer only. Do not add `Co-Authored-By` trailers, "Generated with" lines or any other AI attribution.
- Files are committed with LF line endings, even though Windows working trees may be CRLF. Do not convert a whole file's line endings. If a diff shows every line changed, it is line endings, and `git diff --ignore-cr-at-eol` shows the real change.
- Never commit `.env.local` or anything containing an API key.
- Before calling work done, run `npm test`, `npx expo lint` and `npx tsc --noEmit`.
