# Soundbox — implementation and design plan

## Confirmed scope

Build an Expo/React Native Android-focused offline music player for audio already stored on the device. It must browse and search local tracks, play/pause/seek and navigate a queue, continue playback in the background with Android system media controls, persist favorites and user playlists on-device, and provide an installable APK path through GitHub Actions. Playback and library operations must not require a network connection. The project is the fixed Expo Router/React Native/TypeScript starter; retain its backend and runtime configuration, but do not make the music experience depend on them.

## Implementation approach

Use `expo-media-library` to request Android audio-library access and enumerate on-device audio assets; present a useful empty/permission state and refreshable/searchable library. Use the already installed `expo-audio` for playback, queue navigation, seeking, playback status, background audio mode, and Android lock-screen/media-session metadata and controls. Keep the selected queue and player state in a shared React context so screens and the persistent mini-player stay synchronized. Use `@react-native-async-storage/async-storage` already in the starter for favorites, playlist definitions, and playback preferences, storing only device-local metadata and track IDs. The source audio stays in its original location and is never uploaded.

Use a portrait-first four-destination tab layout (Home, Library, Playlists, Favorites) and a full-player sheet/route with artwork placeholder styling, seek bar, shuffle/repeat, and queue controls. Keep the main use flow reachable one-handed, and make permissions explicit; surface saved playlist entries whose local files are no longer in the current library. Restrict Android runtime permission declarations to the audio media permission needed by the library. Include a GitHub Actions workflow that installs the JavaScript dependencies, runs Expo Prebuild for Android, builds a debug APK with Gradle, and exposes it as a workflow artifact. Include concise README instructions for copying the source to the user's GitHub repository, running the workflow, and retrieving the artifact. No EAS token or signing secret is needed for this debug build, and do not claim an APK has been generated in this task.

## Project structure

- `app/(tabs)/`: home, library, playlists, favorites, plus tab navigation.
- `app/player.tsx`: full-screen player and queue controls.
- `components/`: shared mini-player, track rows, artwork glyphs, and small UI primitives.
- `contexts/player-context.tsx`: permission, media-library scan/search, playback queue, and shared audio state.
- `lib/music-library.ts`: local persistence for favorites, playlists, and preferences.
- `app.config.ts`: native app name/icon and Android audio permission/plugin configuration; preserve the initialized app identifiers.
- `eas.json`, `.github/workflows/android-apk.yml`, and `README.md`: reproducible GitHub-driven APK build instructions.
- `assets/images/`: coordinated Soundbox launcher/splash Android icon assets.

## Design direction

Three sampled low-probability options: nocturnal hi-fi editorial (0.08); cassette-shop nostalgia (0.05); luminous modular equalizer (0.03). Choose **nocturnal hi-fi editorial**.

- **Design Movement:** Contemporary hi-fi editorial with restrained late-night listening-room cues.
- **Core Principles:** Put the current track and listening actions first; keep the library legible; use color to signal playback; keep decoration subordinate to usable controls.
- **Color Philosophy:** Ink-black plum and warm charcoal create a quiet listening space; a vivid acid-lime signal color makes active playback and key actions instantly legible; cream text stays comfortable against the dark surface.
- **Layout Paradigm:** A vertically editorial home feed, compact track rows, and a persistent bottom mini-player above a shallow four-item navigation rail; full-player controls occupy a clear thumb-friendly lower zone.
- **Signature Elements:** Lime playback ticks; a nested-ring “S” record mark; soft rounded dark track surfaces with small catalog labels.
- **Interaction Philosophy:** Immediate feedback, forgiving tap targets, confirmation for destructive playlist removal, and local-only behavior with no account or connectivity prerequisite.
- **Animation:** Short 160–220 ms fades and scale transitions; animate the equalizer ticks only during active playback; avoid continuous motion elsewhere and respect reduced motion.
- **Typography System:** Use the platform system sans for high legibility; bold condensed-feeling uppercase through weight/letter-spacing for section labels, large regular-weight titles for editorial hierarchy, and compact secondary metadata.
- **Brand Essence:** A private, no-signal-needed listening room for your own music; calm, tactile, assured.
- **Brand Voice:** Direct, low-key and helpful. Examples: “Your music, right here.” / “Nothing online. Just press play.”
- **Wordmark & Logo:** Custom circular record-disc glyph crossed by a short lime waveform, with an “S” negative-space center, repeated in the launcher icon and compact player badges.
- **Signature Brand Color:** Signal lime `#C6F36A`.
