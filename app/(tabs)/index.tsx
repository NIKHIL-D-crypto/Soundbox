import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Linking, StyleSheet, Text, View } from "react-native";

import { Artwork, BrandHeader, C, EmptyState, PillButton, ScreenShell, SectionHeading, TrackRow } from "@/components/music-ui";
import { usePlayer } from "@/contexts/player-context";

export default function HomeScreen() {
  const { tracks, permission, canAskAgain, scanning, refreshLibrary, playTrack, toggleShuffle, shuffle, favorites, playlists } = usePlayer();
  const newest = tracks.slice(0, 5);

  return (
    <ScreenShell>
      <BrandHeader eyebrow="LISTEN WITHOUT A SIGNAL" title="Your music,\nright here." />

      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.liveMark}><View style={styles.liveDot} /><Text style={styles.liveText}>ON DEVICE · OFFLINE</Text></View>
          <Ionicons name="radio-outline" size={22} color={C.lime} />
        </View>
        <Text style={styles.heroTitle}>Nothing online.{"\n"}Just press play.</Text>
        <Text style={styles.heroCopy}>A listening room for the music already on your phone.</Text>
        <View style={styles.heroActions}>
          <PillButton label={tracks.length ? "Play your music" : "Find my music"} icon={tracks.length ? "play" : "scan-outline"} onPress={() => tracks.length ? playTrack(tracks[0], tracks) : refreshLibrary()} />
          {tracks.length ? <PillButton label={shuffle ? "Shuffle is on" : "Shuffle"} icon="shuffle" secondary onPress={() => { toggleShuffle(); playTrack(tracks[0], tracks); }} /> : null}
        </View>
        <View style={styles.heroArt}><Artwork track={tracks[0]} size={104} /></View>
      </View>

      {permission === "denied" ? (
        <EmptyState icon="musical-notes-outline" title="Let your music in" body={canAskAgain ? "Soundbox only needs access to audio files on this device. Your music stays right here." : "Audio access is blocked. Open Android Settings and allow Soundbox to access music and audio."} action={canAskAgain ? "Try permission again" : "Open Settings"} onAction={() => canAskAgain ? void refreshLibrary() : void Linking.openSettings()} />
      ) : permission === "unavailable" ? (
        <EmptyState icon="phone-portrait-outline" title="Made for your Android" body="Connect an Android device to browse music stored on it. This preview can’t scan your phone’s library." />
      ) : null}

      <View style={styles.statsRow}>
        <Stat label="TRACKS" value={scanning ? "···" : String(tracks.length)} />
        <Stat label="LIKED" value={String(favorites.length)} />
        <Stat label="PLAYLISTS" value={String(playlists.length)} />
      </View>

      <View style={styles.section}>
        <SectionHeading title="Recently added" action="See library" onAction={() => router.push("/(tabs)/library")} />
        {scanning ? <Text style={styles.hint}>Looking through your music…</Text> : newest.length ? newest.map((track, index) => <TrackRow key={track.id} track={track} index={index} list={tracks} />) : (
          <EmptyState icon="headset-outline" title="Your next favorite is here" body="Scan your local audio files to fill this space. No account, stream, or upload needed." action="Scan device" onAction={refreshLibrary} />
        )}
      </View>
    </ScreenShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  hero: { backgroundColor: "#211D29", borderRadius: 25, borderWidth: 1, borderColor: C.line, padding: 19, minHeight: 225, overflow: "hidden", gap: 10 },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  liveMark: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 9, paddingVertical: 6, backgroundColor: "#302A37", borderRadius: 20 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.lime },
  liveText: { color: C.lime, fontSize: 8, fontWeight: "800", letterSpacing: 1 },
  heroTitle: { color: C.ink, fontSize: 24, lineHeight: 29, fontWeight: "700", letterSpacing: -0.7, marginTop: 5 },
  heroCopy: { maxWidth: 230, color: C.muted, fontSize: 11, lineHeight: 16 },
  heroActions: { flexDirection: "row", gap: 8, marginTop: 4, alignItems: "center" },
  heroArt: { position: "absolute", right: -10, bottom: 42, transform: [{ rotate: "-10deg" }], opacity: 0.9 },
  statsRow: { flexDirection: "row", gap: 9 },
  stat: { flex: 1, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, paddingHorizontal: 13, paddingVertical: 12, borderRadius: 15, gap: 4 },
  statValue: { fontSize: 18, fontWeight: "700", color: C.ink },
  statLabel: { fontSize: 8, fontWeight: "700", color: C.muted, letterSpacing: 0.8 },
  section: { gap: 8 },
  hint: { color: C.muted, fontSize: 12, paddingVertical: 16 },
});
