# Pavilion

An adaptive, eyes-up second-screen companion for live cricket. Demo with a simulated match.

## Run
    npm install
    cp .env.example .env     # optional: add GEMINI_API_KEY
    npm run dev

Without a key every AI feature uses built-in offline answers.

## Deploy to Vercel
1. Push this folder to a GitHub repo.
2. In Vercel: Add New > Project > import the repo (it detects Vite).
3. Settings > Environment Variables: add `GEMINI_API_KEY`, then redeploy.

## 60-second walkthrough
1. Calm Over: tap "Play crowd".
2. TV Ad Break: eye reset, then answer the trivia.
3. Next Ball: double strike. Open Catch-Me-Up, then judge a ritual (jinx).
4. Strategic Timeout: chai combo.
5. Crunch Time: open a second tab and tap Hype Wave.

## Changes from the PRD
- Model is `gemini-3.5-flash-lite` (`gemini-2.5-flash` was retired on 1 Dec 2026). Override with `GEMINI_MODEL`.
- DejaVu uses a hand-written real match, not AI output or a "93% twin" score. The PRD example's figures were wrong.
- "Calm Over" is labelled 46 to match the dataset (PRD button said 42).
- Step 7 win-probability delta is +48 (52% to 100%) rather than +38.

## What is simulated
- All three matches, scores and win probability.
- Without Firebase, CouchSync members are samples and sync only between tabs.
- Swiggy/Zomato buttons open search pages. No ordering or gifting integration.
- Sponsor "ChaiCo" is invented.

## Before real users
- `/api/ai` allows 60 requests a minute per address, per server instance. Use a shared store or Vercel's firewall for a real limit, and set a quota cap on the Gemini key.
- Replace the simulated match with a licensed live score feed.
- Have the privacy text reviewed, and add a contact address and terms of use.
- Check the name "Pavilion" for trademark conflicts, and get permission before using delivery brands or player and team marks commercially.
- Offline, the app opens and uses built-in answers instead of live AI.

## Sections
Live (adaptive dashboard), Match (key moments and run rates), You (name, install, settings, erase data).

Predict (pop-up on Live) has a per-room, per-match leaderboard. Test controls hide behind the Test tab on the right edge.

## Install as an app
Needs the deployed HTTPS site (or `npm run build && npm run preview` locally; not `npm run dev`).
- Android / desktop Chrome or Edge: You tab > Install Pavilion.
- iPhone: Safari > Share > Add to Home Screen.
- Play Store package: after deploying, paste the URL into https://www.pwabuilder.com to generate one.

## Accounts and sync (Firebase)
1. console.firebase.google.com > create a project > add a Web app. Copy apiKey, authDomain, projectId, appId into `.env`.
2. Authentication > Sign-in method > enable Email/Password.
3. Authentication > Users > Add user: a NEW demo email and password used nowhere else.
4. Firestore Database > Create database (production mode) > Rules > paste `firestore.rules` > Publish.
5. Set VITE_DEMO_EMAIL, VITE_DEMO_PASSWORD, VITE_DEMO_NAME in `.env`.
6. On Vercel add the same VITE_ variables and redeploy.

The demo login is public. Anyone with the link can use it, and could change its password; if so, reset it in the console. Remove the VITE_DEMO_ variables after testing.

Local test without a Firebase project (needs Java): `npx firebase-tools emulators:start --project demo-pavilion`, with VITE_FIREBASE_API_KEY=x, VITE_FIREBASE_PROJECT_ID=demo-pavilion, VITE_FIREBASE_EMULATOR=true.

## How Ask Pavilion works
1. The fan types a question (max 200 characters) in `AskCard.jsx`.
2. The app sends it to `/api/ai` with the match situation (score, equation, win chance) and the moments that have already happened. Future moments are never sent.
3. `api/ai.js` asks Gemini to answer in under 50 words using only that data and standard cricket rules, in a fixed JSON shape (`{ answer }`). The key stays on the server.
4. If Gemini is unavailable or returns something invalid, `fallbacks.js` answers common questions from the match numbers. The card says "Answered by Gemini" or "Offline answer".

## Reviewer experience
The shared demo login keeps no progress: each page load starts the match fresh, and its leaderboard is local only. Personal accounts keep their progress and compete on the room leaderboard.


## Scorecards and Ask grounding

- `src/data/scorecards.js` holds a simulated scorecard for each match (all players are fictional). `scorecard(match, step)` returns the batters, bowlers, extras and fall of wickets for that moment. `npm run` is not needed: `node scripts/check-scorecards.mjs` checks the numbers add up at every step.
- The Match tab has a collapsible full Scorecard (driven by how far the match has been watched). The Live scoreboard shows a small "at the crease" strip with the batters, strike marker and current bowler.
- The same data goes into `toMatchState`, so Ask Pavilion can answer "who is bowling?" or "how many has Desai scored?". If a player is not in the data, the AI is told to say so.
