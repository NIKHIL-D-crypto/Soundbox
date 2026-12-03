import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { BrandHeader, C, EmptyState, PillButton, ScreenShell, SectionHeading, TrackRow } from "@/components/music-ui";
import { usePlayer, type Track } from "@/contexts/player-context";

export default function LibraryScreen() {
  const { tracks, permission, canAskAgain, scanning, refreshLibrary, playlists, addTrackToPlaylist } = usePlayer();
  const [query, setQuery] = useState("");
  const [pendingTrack, setPendingTrack] = useState<Track | null>(null);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return tracks;
    return tracks.filter((track) => `${track.title} ${track.artist} ${track.filename}`.toLowerCase().includes(needle));
  }, [query, tracks]);

  return (
    <ScreenShell>
      <BrandHeader eyebrow="STORED ON THIS DEVICE" title="Your library" right={<Pressable onPress={refreshLibrary} style={styles.refresh} accessibilityLabel="Refresh library"><Ionicons name="refresh" size={18} color={C.lime} /></Pressable>} />
      <View style={styles.searchBox}>
        <Ionicons name="search" size={17} color={C.muted} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Search tracks or artists" placeholderTextColor={C.dim} style={styles.searchInput} returnKeyType="search" />
        {query ? <Pressable onPress={() => setQuery("")}><Ionicons name="close-circle" size={17} color={C.muted} /></Pressable> : null}
      </View>
      <View style={styles.metaLine}>
        <Text style={styles.count}>{query ? `${filtered.length} MATCHES` : `${tracks.length} TRACK${tracks.length === 1 ? "" : "S"}`}</Text>
        <Text style={styles.localTag}>LOCAL ONLY</Text>
      </View>
      {permission === "denied" ? <EmptyState icon="musical-notes-outline" title="Audio permission needed" body={canAskAgain ? "Allow Soundbox to read audio files to build your local library. Nothing is uploaded." : "Audio access is blocked. Open Android Settings and allow Soundbox to access music and audio."} action={canAskAgain ? "Request access" : "Open Settings"} onAction={() => canAskAgain ? void refreshLibrary() : void Linking.openSettings()} /> : null}
      {permission === "unavailable" ? <EmptyState icon="phone-portrait-outline" title="Open on Android" body="Your Android device’s audio files appear here when the app is installed on the phone." /> : null}
      {scanning ? <View style={styles.loading}><Text style={styles.loadingText}>Scanning music on this device…</Text></View> : null}
      {!scanning && permission === "granted" && filtered.length === 0 ? <EmptyState icon="search-outline" title={query ? "No matches" : "No audio files found"} body={query ? "Try another title or artist." : "Add audio files to your device, then refresh the library."} action="Refresh library" onAction={refreshLibrary} /> : null}
      {filtered.length > 0 ? (
        <View style={styles.list}>
          <SectionHeading title={query ? "Search results" : "All tracks"} />
          {filtered.map((track, index) => <TrackRow key={track.id} track={track} index={index} list={filtered} onAdd={(selected) => setPendingTrack(selected)} />)}
        </View>
      ) : null}

      <Modal visible={!!pendingTrack} transparent animationType="fade" onRequestClose={() => setPendingTrack(null)}>
        <View style={styles.scrim}>
          <View style={styles.picker}>
            <View style={styles.pickerHead}>
              <View style={{ flex: 1 }}><Text style={styles.pickerTitle}>Add to playlist</Text><Text style={styles.pickerSubtitle} numberOfLines={1}>{pendingTrack?.title}</Text></View>
              <Pressable onPress={() => setPendingTrack(null)} hitSlop={10}><Ionicons name="close" size={23} color={C.muted} /></Pressable>
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {playlists.length ? playlists.map((playlist) => (
                <Pressable key={playlist.id} style={styles.playlistChoice} onPress={() => { if (pendingTrack) addTrackToPlaylist(playlist.id, pendingTrack.id); setPendingTrack(null); }}>
                  <View style={styles.playlistGlyph}><Ionicons name="musical-notes" size={17} color={C.lime} /></View>
                  <View style={{ flex: 1 }}><Text style={styles.playlistName}>{playlist.name}</Text><Text style={styles.playlistTracks}>{playlist.trackIds.length} tracks</Text></View>
                  <Ionicons name="add" size={20} color={C.lime} />
                </Pressable>
              )) : <Text style={styles.noLists}>No playlists yet. Create one in the Playlists tab.</Text>}
            </ScrollView>
            <PillButton label="Done" icon="checkmark" secondary onPress={() => setPendingTrack(null)} />
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  refresh: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 21, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  searchBox: { height: 49, borderRadius: 15, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 10 },
  searchInput: { flex: 1, color: C.ink, fontSize: 13, paddingVertical: 0 },
  metaLine: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  count: { fontSize: 9, color: C.muted, fontWeight: "800", letterSpacing: 1.05 },
  localTag: { color: C.lime, fontSize: 8, fontWeight: "800", letterSpacing: 0.9, backgroundColor: "#272D20", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 5 },
  list: { gap: 7 },
  loading: { paddingVertical: 26, alignItems: "center" },
  loadingText: { color: C.muted, fontSize: 12 },
  scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.66)", justifyContent: "flex-end", padding: 14 },
  picker: { backgroundColor: C.surface, borderRadius: 24, padding: 19, borderWidth: 1, borderColor: C.line, gap: 12 },
  pickerHead: { flexDirection: "row", alignItems: "center", gap: 12, paddingBottom: 4 },
  pickerTitle: { color: C.ink, fontSize: 18, fontWeight: "700" },
  pickerSubtitle: { color: C.muted, fontSize: 11, marginTop: 4 },
  playlistChoice: { minHeight: 59, borderTopWidth: StyleSheet.hairlineWidth, borderColor: C.line, flexDirection: "row", alignItems: "center", gap: 11 },
  playlistGlyph: { width: 36, height: 36, borderRadius: 11, backgroundColor: C.surface2, alignItems: "center", justifyContent: "center" },
  playlistName: { color: C.ink, fontSize: 13, fontWeight: "700" },
  playlistTracks: { color: C.muted, fontSize: 10, marginTop: 3 },
  noLists: { color: C.muted, fontSize: 12, paddingVertical: 17, lineHeight: 19 },
});
