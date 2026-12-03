import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Artwork, C, EmptyState, SectionHeading, TrackRow } from "@/components/music-ui";
import { usePlayer } from "@/contexts/player-context";
import { formatTime } from "@/lib/music-library";

export default function PlayerScreen() {
  const { currentTrack, queue, status, togglePlayback, playNext, playPrevious, seekTo, favorites, toggleFavorite, shuffle, toggleShuffle, repeatMode, setRepeatMode } = usePlayer();
  const [barWidth, setBarWidth] = useState(0);
  if (!currentTrack) {
    return <SafeAreaView style={styles.safe}><Pressable style={styles.topButton} onPress={() => router.back()}><Ionicons name="chevron-down" size={25} color={C.ink} /></Pressable><EmptyState icon="musical-notes-outline" title="Nothing playing" body="Pick a track from your library to start listening." /></SafeAreaView>;
  }
  const duration = status.duration || currentTrack.duration;
  const progress = duration > 0 ? Math.min(status.currentTime / duration, 1) : 0;
  const cycleRepeat = () => setRepeatMode(repeatMode === "off" ? "all" : repeatMode === "all" ? "one" : "off");

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.topbar}>
        <Pressable style={styles.topButton} onPress={() => router.back()} hitSlop={8}><Ionicons name="chevron-down" size={23} color={C.ink} /></Pressable>
        <View style={styles.nowLabel}><Text style={styles.nowEyebrow}>NOW PLAYING</Text><Text style={styles.nowTitle}>FROM YOUR LIBRARY</Text></View>
        <Pressable style={styles.topButton} onPress={() => toggleFavorite(currentTrack.id)} hitSlop={8}><Ionicons name={favorites.includes(currentTrack.id) ? "heart" : "heart-outline"} size={22} color={favorites.includes(currentTrack.id) ? C.coral : C.ink} /></Pressable>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.artWrap}><Artwork track={currentTrack} size={250} /><View style={styles.artHalo} /></View>
        <View style={styles.trackHeading}>
          <View style={{ flex: 1 }}><Text numberOfLines={2} style={styles.trackTitle}>{currentTrack.title}</Text><Text numberOfLines={1} style={styles.artist}>{currentTrack.artist}</Text></View>
          <Ionicons name="ellipsis-horizontal" size={22} color={C.muted} />
        </View>
        <View style={styles.seekArea}>
          <View onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)} style={styles.seekTrack}>
            <View style={[styles.seekFill, { width: `${progress * 100}%` }]} />
            <Pressable style={StyleSheet.absoluteFill} onPress={(event) => { if (barWidth > 0 && duration > 0) seekTo((event.nativeEvent.locationX / barWidth) * duration); }} accessibilityLabel="Seek through track" />
            <View pointerEvents="none" style={[styles.seekKnob, { left: `${progress * 100}%` }]} />
          </View>
          <View style={styles.times}><Text style={styles.time}>{formatTime(status.currentTime)}</Text><Text style={styles.time}>{formatTime(duration)}</Text></View>
        </View>
        <View style={styles.controls}>
          <Pressable onPress={toggleShuffle} style={styles.sideControl} hitSlop={10}><Ionicons name="shuffle" size={22} color={shuffle ? C.lime : C.muted} /></Pressable>
          <Pressable onPress={playPrevious} style={styles.skipControl} hitSlop={10}><Ionicons name="play-skip-back" size={26} color={C.ink} /></Pressable>
          <Pressable onPress={togglePlayback} style={styles.playButton} accessibilityLabel={status.playing ? "Pause track" : "Play track"}><Ionicons name={status.playing ? "pause" : "play"} size={28} color={C.bg} /></Pressable>
          <Pressable onPress={playNext} style={styles.skipControl} hitSlop={10}><Ionicons name="play-skip-forward" size={26} color={C.ink} /></Pressable>
          <Pressable onPress={cycleRepeat} style={styles.sideControl} hitSlop={10}><Ionicons name={repeatMode === "one" ? "repeat" : "repeat"} size={22} color={repeatMode !== "off" ? C.lime : C.muted} />{repeatMode === "one" ? <Text style={styles.repeatOne}>1</Text> : null}</Pressable>
        </View>
        <View style={styles.queueSection}>
          <SectionHeading title="Up next" action={`${queue.length} TRACKS`} />
          {queue.map((track, index) => <TrackRow key={track.id} track={track} index={index} list={queue} />)}
        </View>
        <View style={styles.offlineStamp}><Ionicons name="cloud-offline-outline" size={14} color={C.lime} /><Text style={styles.offlineText}>PLAYING FROM THIS DEVICE</Text></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  topbar: { height: 60, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  topButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  nowLabel: { alignItems: "center", gap: 3 },
  nowEyebrow: { color: C.ink, fontSize: 9, fontWeight: "800", letterSpacing: 1.5 },
  nowTitle: { color: C.muted, fontSize: 7, fontWeight: "700", letterSpacing: 1.3 },
  scrollContent: { paddingHorizontal: 25, paddingTop: 18, paddingBottom: 36, gap: 24 },
  artWrap: { alignItems: "center", justifyContent: "center", paddingVertical: 15 },
  artHalo: { position: "absolute", width: 274, height: 274, borderRadius: 137, borderWidth: 1, borderColor: "rgba(198,243,106,0.14)", zIndex: -1 },
  trackHeading: { flexDirection: "row", alignItems: "center", gap: 12 },
  trackTitle: { color: C.ink, fontSize: 23, lineHeight: 28, fontWeight: "700", letterSpacing: -0.7 },
  artist: { color: C.muted, fontSize: 13, marginTop: 5 },
  seekArea: { gap: 9, marginTop: -4 },
  seekTrack: { height: 4, borderRadius: 3, backgroundColor: C.surface3, justifyContent: "center" },
  seekFill: { height: 4, backgroundColor: C.lime, borderRadius: 3 },
  seekKnob: { position: "absolute", width: 11, height: 11, borderRadius: 6, marginLeft: -5.5, backgroundColor: C.lime, top: -3.5 },
  times: { flexDirection: "row", justifyContent: "space-between" },
  time: { color: C.muted, fontSize: 10, fontVariant: ["tabular-nums"] },
  controls: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: -2 },
  sideControl: { width: 36, height: 45, alignItems: "center", justifyContent: "center", position: "relative" },
  skipControl: { width: 44, height: 48, alignItems: "center", justifyContent: "center" },
  playButton: { width: 67, height: 67, borderRadius: 34, backgroundColor: C.lime, alignItems: "center", justifyContent: "center", paddingLeft: 3 },
  repeatOne: { position: "absolute", right: 4, top: 7, color: C.lime, fontSize: 8, fontWeight: "900" },
  queueSection: { gap: 7, borderTopWidth: 1, borderColor: C.line, paddingTop: 17 },
  offlineStamp: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 7, paddingVertical: 9 },
  offlineText: { color: C.muted, fontSize: 8, letterSpacing: 1, fontWeight: "800" },
});
