# Soundbox delivery outcomes

- [ ] **On-device music library and search** — Browse and search audio files stored on the device; ask for the Android audio-library permission clearly, show an actionable empty/permission-denied state, and never upload or require a network request to enumerate or play local tracks.
- [ ] **Playback and queue** — Play, pause, seek, navigate to the previous or next track, and continue through the current playback queue with the player state shared across app screens.
- [ ] **Background and system media controls** — Continue playback when the app is backgrounded and expose track metadata and playback controls through Android's system media session/lock-screen controls.
- [ ] **Favorites and playlists** — Mark and unmark tracks as favorites, create and manage user playlists, and persist favorites and playlists locally across app restarts.
- [ ] **Polished responsive Android experience** — Provide a polished, responsive interface suited to Android devices, with usable portrait navigation, a current-track mini-player, and a full player.
- [ ] **GitHub APK build path** — Include a GitHub Actions workflow that installs dependencies, runs Expo Prebuild and Gradle to build an installable debug APK, plus instructions to run it from the user's GitHub repository and retrieve its artifact. No EAS token/signing secret is needed; do not represent an APK as created unless that workflow has actually run.
