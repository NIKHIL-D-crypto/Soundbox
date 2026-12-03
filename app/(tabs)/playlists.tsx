import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Artwork, BrandHeader, C, EmptyState, ScreenShell, SectionHeading, TrackRow } from "@/components/music-ui";
import { usePlayer, type Track } from "@/contexts/player-context";

export default function PlaylistsScreen() {
  const { playlists, tracks, createPlaylist, deletePlaylist, removeTrackFromPlaylist, playTrack } = usePlayer();
  const [name, setName] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const selected = playlists.find((playlist) => playlist.id === selectedId);
  const selectedTracks = selected ? selected.trackIds.map((id) => tracks.find((track) => track.id === id)).filter((track): track is Track => !!track) : [];
  const unavailableTrackCount = selected ? selected.trackIds.length - selectedTracks.length : 0;

  const savePlaylist = () => {
    if (!name.trim()) return;
    createPlaylist(name);
    setName("");
    setShowCreate(false);
  };

  if (selected) {
    return (
      <ScreenShell>
        <Pressable onPress={() => setSelectedId(null)} style={styles.back}><Ionicons name="arrow-back" size={18} color={C.lime} /><Text style={styles.backLabel}>ALL PLAYLISTS</Text></Pressable>
        <View style={styles.detailHero}>
          <View style={styles.detailArtwork}><Artwork track={selectedTracks[0]} size={105} /></View>
          <Text style={styles.detailLabel}>YOUR MIX</Text>
          <Text style={styles.detailTitle}>{selected.name}</Text>
          <Text style={styles.detailSub}>{selectedTracks.length} available · {unavailableTrackCount} unavailable · saved on this device</Text>
          {selectedTracks.length ? <Pressable onPress={() => playTrack(selectedTracks[0], selectedTracks)} style={styles.playListButton}><Ionicons name="play" size={17} color={C.bg} /><Text style={styles.playListText}>Play playlist</Text></Pressable> : null}
        </View>
        <View style={{ gap: 8 }}>
          <SectionHeading title="In this playlist" />
          {selectedTracks.length ? selectedTracks.map((track, index) => <TrackRow key={track.id} track={track} index={index} list={selectedTracks} onRemove={(item) => removeTrackFromPlaylist(selected.id, item.id)} />) : <EmptyState icon="albums-outline" title={unavailableTrackCount ? "Tracks not found" : "Start this mix"} body={unavailableTrackCount ? `${unavailableTrackCount} saved track${unavailableTrackCount === 1 ? " is" : "s are"} not currently available in your device library. Refresh the library or remove and re-add them.` : "Add tracks from your library using the plus button beside a song."} />}
        </View>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <BrandHeader eyebrow="MADE BY YOU · SAVED HERE" title="Your playlists" right={<Pressable onPress={() => setShowCreate(true)} style={styles.addButton} accessibilityLabel="Create playlist"><Ionicons name="add" size={23} color={C.bg} /></Pressable>} />
      <View style={styles.note}><Ionicons name="phone-portrait-outline" size={16} color={C.lime} /><Text style={styles.noteText}>Your mixes stay on this device, even offline.</Text></View>
      <SectionHeading title="Made for the moment" />
      {playlists.length ? playlists.map((playlist, index) => {
        const firstTrack = tracks.find((track) => playlist.trackIds.includes(track.id));
        return (
          <Pressable key={playlist.id} style={styles.playlistCard} onPress={() => setSelectedId(playlist.id)}>
            <Artwork track={firstTrack} size={62} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.cardTitle} numberOfLines={1}>{playlist.name}</Text>
              <Text style={styles.cardSub}>{playlist.trackIds.filter((id) => tracks.some((track) => track.id === id)).length} available · {playlist.trackIds.filter((id) => !tracks.some((track) => track.id === id)).length} unavailable · MIX {String(playlists.length - index).padStart(2, "0")}</Text>
            </View>
            <Pressable onPress={() => setDeleteTarget(playlist.id)} hitSlop={9} style={styles.deleteIcon} accessibilityLabel={`Delete ${playlist.name}`}><Ionicons name="ellipsis-vertical" size={17} color={C.muted} /></Pressable>
            <Ionicons name="chevron-forward" size={16} color={C.dim} />
          </Pressable>
        );
      }) : <EmptyState icon="albums-outline" title="Make a mix of your own" body="Create a playlist, then add tracks from your library. Your mixes are saved locally." action="Create playlist" onAction={() => setShowCreate(true)} />}

      <Modal visible={showCreate} transparent animationType="fade" onRequestClose={() => setShowCreate(false)}>
        <View style={styles.scrim}><View style={styles.dialog}>
          <Text style={styles.dialogTitle}>New playlist</Text>
          <Text style={styles.dialogSub}>Give this mix a name.</Text>
          <TextInput value={name} onChangeText={setName} placeholder="e.g. Late night" placeholderTextColor={C.dim} style={styles.input} autoFocus maxLength={36} returnKeyType="done" onSubmitEditing={savePlaylist} />
          <View style={styles.dialogActions}>
            <Pressable onPress={() => { setShowCreate(false); setName(""); }} style={styles.cancelButton}><Text style={styles.cancelLabel}>Cancel</Text></Pressable>
            <Pressable onPress={savePlaylist} style={[styles.createButton, !name.trim() && { opacity: 0.45 }]}><Text style={styles.createLabel}>Create mix</Text></Pressable>
          </View>
        </View></View>
      </Modal>

      <Modal visible={!!deleteTarget} transparent animationType="fade" onRequestClose={() => setDeleteTarget(null)}>
        <View style={styles.scrim}><View style={styles.dialog}>
          <Text style={styles.dialogTitle}>Delete playlist?</Text>
          <Text style={styles.dialogSub}>This removes the playlist from Soundbox. Your music files stay untouched.</Text>
          <View style={styles.dialogActions}>
            <Pressable onPress={() => setDeleteTarget(null)} style={styles.cancelButton}><Text style={styles.cancelLabel}>Keep it</Text></Pressable>
            <Pressable onPress={() => { if (deleteTarget) deletePlaylist(deleteTarget); setDeleteTarget(null); }} style={styles.deleteButton}><Text style={styles.deleteLabel}>Delete</Text></Pressable>
          </View>
        </View></View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  addButton: { width: 42, height: 42, backgroundColor: C.lime, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  note: { borderRadius: 13, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface, paddingHorizontal: 13, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 9 },
  noteText: { color: C.muted, fontSize: 11 },
  playlistCard: { minHeight: 81, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 18, padding: 10, flexDirection: "row", alignItems: "center", gap: 12 },
  cardTitle: { color: C.ink, fontSize: 14, fontWeight: "700" },
  cardSub: { color: C.muted, fontSize: 9, letterSpacing: 0.5 },
  deleteIcon: { width: 30, height: 40, alignItems: "center", justifyContent: "center" },
  scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.66)", alignItems: "center", justifyContent: "center", padding: 24 },
  dialog: { width: "100%", maxWidth: 360, backgroundColor: C.surface, borderRadius: 23, borderWidth: 1, borderColor: C.line, padding: 20, gap: 10 },
  dialogTitle: { color: C.ink, fontSize: 19, fontWeight: "700" },
  dialogSub: { color: C.muted, fontSize: 12, lineHeight: 18 },
  input: { height: 47, paddingHorizontal: 13, backgroundColor: C.bg, borderColor: C.line, borderWidth: 1, borderRadius: 13, color: C.ink, fontSize: 14, marginTop: 4 },
  dialogActions: { flexDirection: "row", justifyContent: "flex-end", gap: 9, marginTop: 5 },
  cancelButton: { paddingHorizontal: 15, height: 41, justifyContent: "center" },
  cancelLabel: { color: C.muted, fontSize: 12, fontWeight: "700" },
  createButton: { height: 41, paddingHorizontal: 16, borderRadius: 21, justifyContent: "center", backgroundColor: C.lime },
  createLabel: { color: C.bg, fontSize: 12, fontWeight: "800" },
  deleteButton: { height: 41, paddingHorizontal: 16, borderRadius: 21, justifyContent: "center", backgroundColor: C.coral },
  deleteLabel: { color: C.bg, fontSize: 12, fontWeight: "800" },
  back: { height: 37, flexDirection: "row", alignItems: "center", gap: 8 },
  backLabel: { color: C.lime, fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  detailHero: { backgroundColor: "#211D29", borderWidth: 1, borderColor: C.line, borderRadius: 25, padding: 20, alignItems: "center", gap: 8 },
  detailArtwork: { marginBottom: 5 },
  detailLabel: { color: C.lime, fontSize: 8, letterSpacing: 1.2, fontWeight: "800" },
  detailTitle: { color: C.ink, fontSize: 25, fontWeight: "700", textAlign: "center" },
  detailSub: { color: C.muted, fontSize: 11 },
  playListButton: { flexDirection: "row", gap: 8, alignItems: "center", backgroundColor: C.lime, borderRadius: 22, paddingHorizontal: 18, height: 41, marginTop: 7 },
  playListText: { color: C.bg, fontSize: 12, fontWeight: "800" },
});
