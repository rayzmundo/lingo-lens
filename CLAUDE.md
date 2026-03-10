# CLAUDE.md - LingoLens

## Project Overview

LingoLens is a mobile language learning app built with React Native and Expo. Users point their camera at real-world objects, the app identifies them using AI, translates them to a selected language, and generates contextual stories to aid learning. Features include WordBook, Story library, Quiz mode, user accounts with cloud sync, leaderboard, friends, and shared word lists.

## Tech Stack

- **Framework:** Expo ~54.0.33 / React Native 0.81.5 / React 19.1.0
- **Language:** TypeScript ~5.9.2 (strict mode)
- **Navigation:** expo-router ~6.0.23 (file-based routing)
- **Camera:** expo-camera ~17.0.10
- **Speech:** expo-speech ~14.0.8 (text-to-speech)
- **Storage:** @react-native-async-storage/async-storage 2.2.0 (local cache)
- **Auth:** @react-native-firebase/auth (Google, Apple, email/password)
- **Database:** @react-native-firebase/firestore (cloud sync)
- **Cloud Functions:** @react-native-firebase/functions (server-side API proxy)
- **IAP:** react-native-purchases ^9.8.0 (RevenueCat)
- **Entry point:** index.ts (registers Expo Router)

## Project Structure

```
app/                       # Screens (Expo Router file-based routing)
  _layout.tsx              # Root layout: AuthProvider, purchase init, sync trigger
  index.tsx                # Main camera screen
  wordbook.tsx             # Saved vocabulary list
  stories.tsx              # Saved stories library
  quiz.tsx                 # Quiz practice mode (syncs scores to Firestore)
  profile.tsx              # User profile, stats, sync, sign out
  leaderboard.tsx          # Leaderboard with quiz/words/streak tabs
  friends.tsx              # Friends list & pending requests
  shared-list.tsx          # Public shared word lists
  (auth)/
    _layout.tsx            # Auth route group layout
    login.tsx              # Login: Google, Apple, email/password, skip

components/                # Reusable UI components
  LanguageSelector.tsx     # Language picker modal
  ResultOverlay.tsx        # Results sheet (objects, translations, story)
  WordCard.tsx             # Word display with listen/remove actions
  StoryCard.tsx            # Story display with listen/remove actions
  StoryLineByLine.tsx      # Line-by-line story breakdown
  QuizCard.tsx             # Quiz card with reveal/feedback
  Paywall.tsx              # In-app purchase overlay
  ProfileAvatar.tsx        # Circular avatar (photo or initials fallback)
  StatCard.tsx             # Stats display card
  LeaderboardRow.tsx       # Leaderboard entry row
  FriendCard.tsx           # Friend item & friend request item

contexts/
  AuthContext.tsx           # React Context: { user, loading, isSignedIn }

services/                  # Business logic & API calls
  auth.ts                  # Firebase Auth: sign in/out, Google, Apple, email
  firestore.ts             # Firestore CRUD: words, stories, user profile, bulk upload
  sync.ts                  # Offline-first sync: AsyncStorage <-> Firestore bridge
  social.ts                # Leaderboard, friends, shared lists
  vision.ts                # Object identification (Cloud Functions -> Anthropic fallback)
  translation.ts           # Word translation (Cloud Functions -> Google Translate fallback)
  story.ts                 # Story generation (Cloud Functions -> Anthropic fallback)
  storage.ts               # AsyncStorage wrapper (local persistence layer)
  purchases.ts             # RevenueCat in-app purchases

functions/                 # Firebase Cloud Functions (server-side)
  src/
    index.ts               # Function exports
    vision.ts              # Anthropic vision API proxy
    story.ts               # Anthropic story API proxy
    translate.ts           # Google Translate API proxy
    leaderboard.ts         # Firestore trigger: auto-update leaderboard on user stats change
    friends.ts             # Friend request/response callable functions

constants/                 # Configuration & design tokens
  languages.ts             # 10 supported languages with flags & speech configs
  theme.ts                 # Colors, spacing, typography, border radius
```

## Commands

```bash
npm start              # Start Expo dev server
npm run android        # Build & run on Android
npm run ios            # Build & run on iOS
npm run web            # Run on web (limited features)

# Cloud Functions
cd functions && npm run build     # Build functions
cd functions && npm run deploy    # Deploy to Firebase
```

## Environment Variables

Client (`.env`):
```
EXPO_PUBLIC_ANTHROPIC_API_KEY=       # Anthropic Claude API key (fallback, optional with Cloud Functions)
EXPO_PUBLIC_GOOGLE_TRANSLATE_API_KEY= # Google Translate API key (fallback, optional with Cloud Functions)
```

Server (Firebase secrets):
```bash
firebase functions:secrets:set ANTHROPIC_API_KEY
firebase functions:secrets:set GOOGLE_TRANSLATE_API_KEY
```

Services try Cloud Functions first, then fall back to direct API, then mock data.

## Firebase Configuration

- **iOS config:** `ios/LingoLens/GoogleService-Info.plist`
- **Android config:** `android/app/google-services.json`
- Both files are gitignored

## Architecture & Patterns

- **Auth:** Firebase Auth (optional, app works anonymously). AuthContext provides state to all screens.
- **State management:** React Context for auth, local `useState` for screen state
- **Persistence:** Offline-first. AsyncStorage is primary read layer. Firestore is cloud sync layer.
- **Sync strategy:** Writes go to AsyncStorage first, then Firestore if signed in. On first login, local data migrates to cloud. Cloud data merges to local (latest `savedAt` wins).
- **API routing:** Client services use `USE_CLOUD_FUNCTIONS` flag. Cloud Functions proxy APIs server-side. Falls back to direct client API or mock data.
- **Navigation:** Stack-based via Expo Router. Routes: `/`, `/wordbook`, `/stories`, `/quiz`, `/profile`, `/leaderboard`, `/friends`, `/shared-list`, `/(auth)/login`

## Firestore Schema

```
users/{userId}
  ├── displayName, email, photoURL, preferredLanguage
  ├── stats: { totalWordsLearned, totalStoriesRead, quizzesTaken, quizCorrectAnswers, quizTotalAnswers, storiesUsed, currentStreak, lastActiveDate }
  ├── words/{wordId}: { english, translated, languageCode, languageName, category, savedAt, syncedAt }
  ├── stories/{storyId}: { story, translation, languageCode, languageName, words[], savedAt, syncedAt }
  ├── friends/{friendId}: { status, displayName, photoURL, createdAt }
  └── friendRequests/{requesterId}: { displayName, photoURL, createdAt }

leaderboard/{userId}: { displayName, photoURL, quizScore, totalWordsLearned, currentStreak }

sharedLists/{listId}
  ├── title, ownerId, ownerName, languageCode, isPublic, allowedUsers[], wordCount
  └── words/{wordId}: { english, translated, category, addedBy }
```

## Data Models

- **SavedWord:** `{ id, english, translated, languageCode, languageName, category, savedAt }`
- **SavedStory:** `{ id, story, translation, languageCode, languageName, words[], savedAt }`
- **IdentifiedObject:** `{ name, category, description }`

## Design System (constants/theme.ts)

- **Background:** #1a1a2e (dark) | **Primary:** #e94560 (red) | **Accent:** #53d8fb (cyan)
- **Spacing:** xs(4), sm(8), md(16), lg(24), xl(32), xxl(48)
- **Typography:** xs(12) through hero(40)

## Supported Languages

French, Spanish, German, Italian, Portuguese, Japanese, Korean, Mandarin, Arabic, Hindi (default: French)

## Monetization

- Free tier: 3 story generations, unlimited object identification/translation/wordbook/quiz
- Premium (RevenueCat): Unlimited story generation

## Build Configuration (eas.json)

- **development:** Uses dev client
- **preview:** Internal distribution
- **production:** Auto-increment version
