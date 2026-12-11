# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## About Grocery Spotlight

Grocery Spotlight is a CS4803 Group 5 app that helps budget-conscious shoppers shop smarter. It combines three signals: staple prices compared with their usual levels, what produce is in season, and how prices are likely to change soon.

The first release covers three things: staple price checks, the seasonal produce list and the price outlook. The staple watchlist is not planned for the first release, and swap suggestions are optional.

| Tab | What it does | Main files |
| --- | --- | --- |
| Shopping list | The shopper's list, with swap and recall flags | `src/app/(tabs)/index.tsx` |
| What's fresh | In-season produce for Georgia, with swaps and a price outlook | `src/app/(tabs)/seasonal.tsx`, `src/app/seasonal/[item].tsx`, `src/app/swap/[item].tsx` |
| Recalls | FDA food recalls | `src/app/(tabs)/recalls.tsx`, `src/app/recall/[id].tsx`, `src/services/recalls.ts` |
| Trends | Grocery price changes from BLS data | `src/app/(tabs)/trends.tsx`, `src/services/cpi.ts` |

Accounts are local sign-up and login, in `src/app/auth` and `src/services/localAuth.ts`.

If you use an AI coding assistant, point it at `AGENTS.md` before it changes anything.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Grocery price data (BLS API key)

The Grocery prices tab and the price lookups read food price data from the U.S. Bureau of Labor Statistics (BLS) public API. The app runs without a key, but a free key raises the daily request limit and is recommended for development.

| | No key | Free key |
| --- | --- | --- |
| Requests per day | 25 | 500 |

Loading the Grocery prices tab uses 2 requests, and results are cached on the device for 24 hours.

### Set up your key

1. Register for a free key at https://data.bls.gov/registrationEngine/. The key is emailed to you and needs renewing at least once a year.
2. Create a file named `.env.local` in the project root (next to `package.json`) with one line:

   ```bash
   EXPO_PUBLIC_BLS_API_KEY=your_key_here
   ```

3. Restart the dev server so the variable is picked up:

   ```bash
   npx expo start --clear
   ```

If no key is set, or BLS can't be reached, the app falls back to cached data and then to bundled example data. The Grocery prices tab shows a banner when it is not showing live data.

### Rules for the key (for developers and AI assistants)

- Name the file `.env.local`, never `.env`. Only `.env*.local` is listed in `.gitignore`, so a plain `.env` would be committed.
- Never commit the key, paste it into source files, or include it in commit messages, pull requests, issues or docs. Each developer keeps their own key in their own `.env.local`.
- AI assistants must not ask for, print or copy the key. Code reads it only through `process.env.EXPO_PUBLIC_BLS_API_KEY`, in `src/services/cpi.ts` and `src/services/prices.ts`.
- Variables starting with `EXPO_PUBLIC_` are bundled into the app, so anyone with the app can extract the key. That is acceptable for a free, read-only BLS key. Do not use this pattern for real secrets.

### How the Grocery prices tab works

- **Data:** the BLS Consumer Price Index for seven food-at-home categories: all groceries, fruits and vegetables, meat/fish/eggs, dairy, cereals and bakery, drinks and other. The series IDs are in `CPI_CATS` in `src/services/cpi.ts`.
- **Comparison:** the tab shows the percent change from a month the shopper picks to the latest month. The marker on the chart slides month by month, and the 1 year, 5 years, 10 years and Max buttons change how far back it goes.
- **Loading:** up to 20 years of monthly history comes from two 10-year requests. The newest 10 years are required and the older 10 are optional. Results are cached for 24 hours under `cpi-cache-v2`, and pull-to-refresh forces a new fetch.
- **Fallback order:** live data, then the cached copy, then the bundled example data in `src/data/cpiSample.ts`.
- **Missing months:** BLS did not publish a CPI value for October 2025. Months with no value show as gaps and are skipped when the marker slides.
- **Tests:** `src/services/cpi.test.ts`. Run all tests with `npm test`.

## Accounts and cloud sync (Firebase)

Accounts use Firebase Authentication (email and password), and each account's shopping lists sync to Cloud Firestore. Without Firebase config the app falls back to local demo accounts stored on the device, so it still runs for anyone who hasn't set Firebase up.

### One-time setup (one person)

1. In the Firebase console, create a project on the free Spark plan and add a Web app.
2. Under Authentication, turn on the Email/Password sign-in method. To show the Google button too, turn on the Google provider and pick a support email.
3. Under Firestore Database, create a database in production mode.
4. Publish the rules in `firestore.rules`. Either paste them into the Rules tab in the console, or run `npx firebase-tools login` and then `npx firebase-tools deploy --only firestore:rules --project <your-project-id>`.

### Setup for everyone

1. Copy `.env.example` to `.env.local` and fill in the `EXPO_PUBLIC_FIREBASE_*` values from Project settings, under Your apps. The Firebase web config is not a secret, but keep it out of git like the BLS key.
2. Restart the dev server with `npx expo start --clear`.
3. When the values are set, the welcome screen says "Create account" instead of "Create demo account".

### How it works

- `src/services/firebaseConfig.ts` reads the env vars and exposes `hasFirebase`. `src/services/firebase.ts` starts Firebase the first time it is needed.
- `src/services/firebaseAuth.ts` implements the `AuthService` interface, and `src/services/auth.ts` picks Firebase or the local demo auth.
- Lists are saved by `SyncedListStorage`. It keeps a copy on the device and pushes changes to the Firestore document `users/{uid}` about 1.5 seconds after the last change. On load the newer copy wins, judged by `updatedAt`. If two devices edit at once, the last write wins.
- Firestore's own offline cache is not available in Expo, so the device copy is what works offline.
- Guests stay local only. Nothing is uploaded until someone signs in.
- The welcome screen has a Continue with Google button when Firebase is set up. It works in the web build through a Firebase popup. On phones in Expo Go it shows a short message, because native Google sign-in needs a development build. If the popup says the domain isn't approved, add it under Authentication, Settings, Authorized domains.
- `firestore.rules` lets each signed-in user read and write only their own `users/{uid}` document. Never leave Firestore in test mode.

## Seasonal calendar by state

The What's fresh tab has a tappable location chip in the top right. It opens a state picker. The choice is saved on the device only (AsyncStorage key `region-v1`) and is not synced to Firestore.

- `src/data/regions.ts` holds the 48 supported states (47 states plus DC), each mapped to one of seven regions: Southeast, Northeast and Mid-Atlantic, Midwest, Southwest, Mountain West, Pacific Northwest and California. Florida, Alaska and Hawaii are left out on purpose because their growing seasons do not fit any of these regions.
- Georgia's 30 items in `src/data/georgiaCalendar.ts` are the base list. Each region changes months, hides items that do not grow there (for example pecans in the Northwest) and rewrites the Georgia-specific notes. A few extra items (pumpkins, zucchini, asparagus, cherries, cranberries) are added where they apply. Georgia also gains pumpkins, zucchini and asparagus.
- The regional month tables are drafts written from general knowledge and have not been checked against NASS or state extension calendars. Treat them as a starting point and have someone from the region sanity-check them.
- Prices and the year-over-year outlook still come from the BLS South-region series for every state. The seasonal tab shows a note when a non-Southeast state is selected.
- Recalls are filtered by the chosen state, but the cached recalls are not yet keyed by state.

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
