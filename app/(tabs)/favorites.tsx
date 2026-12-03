import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { BrandHeader, C, EmptyState, ScreenShell, SectionHeading, TrackRow } from "@/components/music-ui";
import { usePlayer } from "@/contexts/player-context";

export default function FavoritesScreen() {
  const { tracks, favorites, scanning } = usePlayer();
  const liked = favorites.map((id) => tracks.find((track) => track.id === id)).filter((track): track is NonNullable<typeof track> => !!track);
  return (
    <ScreenShell>
      <BrandHeader eyebrow="SAVED FOR YOURSELF" title="The good ones" />
      <View style={styles.summary}>
        <View style={styles.heart}><Ionicons name="heart" size={20} color={C.coral} /></View>
        <View style={{ flex: 1 }}><Text style={styles.summaryTitle}>Your favorites</Text><Text style={styles.summarySub}>Saved on this device · always yours</Text></View>
        <Text style={styles.count}>{liked.length}</Text>
      </View>
      <View style={{ gap: 7 }}>
        <SectionHeading title="Liked tracks" />
        {scanning ? <Text style={styles.loading}>Loading your saved music…</Text> : liked.length ? liked.map((track, index) => <TrackRow key={track.id} track={track} index={index} list={liked} />) : <EmptyState icon="heart-outline" title="Keep the ones you love" body="Tap the heart beside any track to save it here. Favorites stay on your device." />}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  summary: { minHeight: 76, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 19, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  heart: { width: 42, height: 42, backgroundColor: "#392B33", borderRadius: 14, alignItems: "center", justifyContent: "center" },
  summaryTitle: { color: C.ink, fontSize: 14, fontWeight: "700" },
  summarySub: { color: C.muted, fontSize: 10, marginTop: 4 },
  count: { color: C.lime, fontSize: 18, fontWeight: "700" },
  loading: { color: C.muted, fontSize: 12, paddingVertical: 14 },
});
