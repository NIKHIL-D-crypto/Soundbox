# Soundbox — offline Android music player

A private listening room for audio already stored on your Android phone. Soundbox scans local audio, searches by track or artist name, plays a queue with background media controls, and keeps favorites and playlists in local app storage. It does not upload your music or require an account or a network connection for playback.

## What’s included

- On-device audio-library permission and a paginated scan of local audio tracks.
- Search across displayed title, artist and filename. Filenames in the form `Artist - Track name.mp3` are shown as artist/title; Android’s Media Library does not expose all embedded tags uniformly.
- Play, pause, seek, next/previous, queue display, shuffle and repeat-one/repeat-all controls.
- Android background playback and lock-screen/system media controls.
- Favorites and named playlists saved on the phone, with add/remove and playlist deletion.
- A dark hi-fi interface, custom launcher artwork and persistent mini-player.

## Build an APK on GitHub

1. Put this project’s source files in a GitHub repository (the repository must include `pnpm-lock.yaml` and the `.github/workflows/android-apk.yml` workflow).
2. Push the `main` branch, or open **Actions → Build Soundbox Android APK → Run workflow**.
3. Wait for the **Build installable Android APK** job to finish, open that workflow run, and download the `Soundbox-Android-APK` artifact.
4. Extract the artifact and install `Soundbox.apk` on an Android device. This is a debug-signed, sideloadable APK for personal testing; it is not a Play Store release build.

The workflow builds on GitHub’s Android runner with Expo Prebuild and Gradle. It does not need an Expo/EAS token or a signing secret. The APK is produced by GitHub when the workflow runs; no APK artifact is bundled with this source project.

## Local development

Use Node.js 22 and pnpm 9.12.0. Run `pnpm install`, `pnpm check`, then `pnpm dev:metro` and `pnpm dev:server` in separate terminals as needed. Android audio-library access requires a native build/development client; web preview cannot scan the host phone’s music library.

The project uses Expo Router, React Native, `expo-media-library`, `expo-audio`, and AsyncStorage. On Android 13+, the app requests audio-media permission only. Soundbox reads file metadata and streams from each file’s local content URI; it does not copy your music into app storage.
