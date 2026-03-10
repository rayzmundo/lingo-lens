# LingoLens

**Point your camera at the world — learn a language from it.**

LingoLens is a mobile language learning app that uses AI-powered object recognition to identify real-world items, translate them into your target language, and generate immersive contextual stories to reinforce vocabulary.

---

## Screenshots

<p align="center">
  <img src="screenshots/lingolens2.png" width="220" alt="Camera screen"/>
  &nbsp;&nbsp;&nbsp;
  <img src="screenshots/lingolens1.png" width="220" alt="Translation and story result"/>
</p>

---

## Features

- **Live camera scanning** — point at any object to identify and translate it instantly
- **AI-powered translations** — 10 supported languages via Google Translate (with Claude fallback)
- **Contextual story generation** — Claude generates bilingual short stories around identified words to aid retention
- **WordBook** — save and review your personal vocabulary list
- **Story library** — browse and replay all generated stories
- **Quiz mode** — test your knowledge with flashcard-style quizzes; scores sync to the cloud
- **Text-to-speech** — hear correct pronunciation for every word and story
- **User accounts** — Google, Apple, or email/password sign-in via Firebase Auth
- **Offline-first sync** — words and stories are stored locally first, then synced to Firestore when online
- **Leaderboard** — compete on quiz scores, word counts, and streaks
- **Friends** — send/accept friend requests and share word lists
- **Shared word lists** — publish public vocabulary lists for others to import
- **In-app purchases** — free tier (3 stories); Premium (unlimited) via RevenueCat

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Expo ~54 / React Native 0.81.5 / React 19 |
| Language | TypeScript ~5.9 (strict) |
| Navigation | expo-router ~6 (file-based) |
| Camera | expo-camera ~17 |
| Speech | expo-speech ~14 |
| Auth | Firebase Auth (Google, Apple, email) |
| Database | Firestore (cloud) + AsyncStorage (local cache) |
| AI / Vision | Anthropic Claude (via Firebase Cloud Functions) |
| Translation | Google Translate API (via Firebase Cloud Functions) |
| IAP | RevenueCat (react-native-purchases ^9) |
| Backend | Firebase Cloud Functions (Node.js) |

---

## Installation

### Prerequisites

- Node.js ≥ 18
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- Android Studio (for Android) or Xcode ≥ 15 (for iOS)
- A Firebase project with Auth, Firestore, and Functions enabled
- *(Optional)* Anthropic and Google Translate API keys

### 1. Clone & install dependencies

```bash
git clone https://github.com/your-username/lingo-lens.git
cd lingo-lens
npm install
```

### 2. Configure Firebase

Place your Firebase config files in the correct locations:

- **iOS:** `ios/LingoLens/GoogleService-Info.plist`
- **Android:** `android/app/google-services.json`

Both files are gitignored — download them from the Firebase console.

### 3. Set environment variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_ANTHROPIC_API_KEY=your_anthropic_key       # optional if using Cloud Functions
EXPO_PUBLIC_GOOGLE_TRANSLATE_API_KEY=your_translate_key # optional if using Cloud Functions
```

### 4. Deploy Cloud Functions *(optional but recommended)*

```bash
cd functions
npm install
npm run build
cd ..
firebase deploy --only functions
```

Set server-side secrets:

```bash
firebase functions:secrets:set ANTHROPIC_API_KEY
firebase functions:secrets:set GOOGLE_TRANSLATE_API_KEY
```

---

## Usage

```bash
# Start the Expo development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on web (limited features)
npm run web
```

> For physical Android devices, run `adb reverse tcp:8081 tcp:8081` to route Metro traffic over USB.

---

## Project Structure

```
app/           # Screens (Expo Router file-based routing)
components/    # Reusable UI components
contexts/      # React Context (auth state)
services/      # Business logic: vision, translation, story, sync, auth, purchases
constants/     # Theme tokens and supported languages
functions/     # Firebase Cloud Functions (API proxies)
```

---

## Supported Languages

French · Spanish · German · Italian · Portuguese · Japanese · Korean · Mandarin · Arabic · Hindi

---

## License

This project is licensed under the [MIT License](LICENSE).
