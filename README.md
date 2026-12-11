# Recall

Recall is a React Native (Expo) mobile app for [one or two sentences about
what it does, e.g. keeping track of your friends, with photos, reminders
and AI voice search].

## Screenshots

<table>
  <tr>
    <td><img src="screenshots/Home-page.jpeg" width="200" alt="Home"></td>
    <td><img src="screenshots/Voice-search.jpeg" width="200" alt="Voice search"></td>
    <td><img src="screenshots/Notifications-page.jpeg" width="200" alt="Notifications"></td>
    <td><img src="screenshots/Add-Friend-page.jpeg" width="200" alt="Add Friends"></td>
  </tr>
</table>

## Features
- User authentication (Firebase Auth)
- Create, read, update and delete friends (Firestore)
- AI voice search (Gemini via Firebase AI Logic)
- Push/local notifications, camera and photo picker
- Global state with React Context

## Tech stack
React Native, Expo SDK 58, Expo Router, Firebase (Auth, Firestore, AI Logic),
NativeWind, TypeScript

## Download (Android)
APK: https://github.com/chathurarathnayake443-coder/Recall-Mobile-App/releases/tag/v1.0.0

## Setup
1. Clone the repo and install dependencies:
   ```bash
   git clone https://github.com/chathurarathnayake443-coder/Recall-Mobile-App.git
   cd Recall
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Start the app:
   ```bash
   npx expo start
   ```
   Scan the QR code with Expo Go, or press `a` for an Android emulator.

## Build the APK
```bash
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

## Notes
- Voice search uses the Gemini free tier, which is rate limited
  (about 5 requests per minute). If you see an error, wait a minute and retry.
- [Anything about App Check or setup the marker needs to know.]