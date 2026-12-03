import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { usePlayer, type Track } from "@/contexts/player-context";
import { formatTime } from "@/lib/music-library";

export const C = {
  bg: "#120F17",
  surface: "#1C1822",
  surface2: "#25202C",
  surface3: "#302A37",
  ink: "#F6F1E8",
  muted: "#A8A1AF",
  dim: "#6F6876",
  line: "#332D3A",
  lime: "#C6F36A",
  plum: "#6E5A91",
  coral: "#EF927D",
};

const ART_COLORS = ["#3E364F", "#28433E", "#4A3436", "#33414E", "#59433A", "#3A374E"];

export function Artwork({ track, size = 54 }: { track?: Track | null; size?: number }) {
  const seed = (track?.title ?? "S").split("").reduce((total, character) => total + character.charCodeAt(0), 0);
  const color = ART_COLORS[seed % ART_COLORS.length];
  return (
    <View style={[styles.artwork, { width: size, height: size, borderRadius: size * 0.23, backgroundColor: color }]}>
      <View style={[styles.discOuter, { width: size * 0.61, height: size * 0.61, borderRadius: size * 0.31 }]}>
        <View style={[styles.discMiddle, { width: size * 0.38, height: size * 0.38, borderRadius: size * 0.19 }]}>
          <View style={[styles.discCenter, { width: size * 0.12, height: size * 0.12, borderRadius: size * 0.06 }]} />
        </View>
      </View>
      <View style={[styles.artTick, { height: size * 0.42 }]} />
    </View>
  );
}

export function ScreenShell({ children, scroll = true, contentStyle }: { children: React.ReactNode; scroll?: boolean; contentStyle?: object }) {
  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      {scroll ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.screenContent, contentStyle]}>
          {children}
        </ScrollView>
      ) : <View style={[styles.screenContent, { flex: 1 }, contentStyle]}>{children}</View>}
    </SafeAreaView>
  );
}

export function BrandHeader({ eyebrow = "YOUR OFFLINE LISTENING ROOM", title, right }: { eyebrow?: string; title: string; right?: React.ReactNode }) {
  return (
    <View style={styles.brandHeader}>
      <View style={styles.brandLockup}>
        <View style={styles.brandMark}><View style={styles.markWave} /><View style={styles.markDot} /></View>
        <View>
          <Text style={styles.brandName}>soundbox</Text>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
        </View>
      </View>
      {right}
      <Text style={styles.screenTitle}>{title}</Text>
    </View>
  );
}

export function SectionHeading({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && onAction ? <Pressable onPress={onAction} hitSlop={10}><Text style={styles.sectionAction}>{action}</Text></Pressable> : null}
    </View>
  );
}

export function PillButton({ label, icon, onPress, secondary = false }: { label: string; icon: keyof typeof Ionicons.glyphMap; onPress: () => void; secondary?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[styles.pillButton, secondary && styles.pillSecondary]}>
      <Ionicons name={icon} size={17} color={secondary ? C.ink : C.bg} />
      <Text style={[styles.pillLabel, secondary && styles.pillSecondaryLabel]}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({ icon, title, body, action, onAction }: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.emptyCard}>
      <View style={styles.emptyIcon}><Ionicons name={icon} size={23} color={C.lime} /></View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {action && onAction ? <PillButton label={action} icon="refresh-outline" onPress={onAction} /> : null}
    </View>
  );
}

export function TrackRow({ track, index, list, onAdd, onRemove, subtitle }: {
  track: Track;
  index?: number;
  list: Track[];
  onAdd?: (track: Track) => void;
  onRemove?: (track: Track) => void;
  subtitle?: string;
}) {
  const { currentTrack, playTrack, favorites, toggleFavorite } = usePlayer();
  const active = currentTrack?.id === track.id;
  return (
    <View style={styles.trackRow}>
      <Pressable onPress={() => playTrack(track, list)} style={styles.trackMain}>
        {active ? <View style={styles.playingTick}><View /><View /><View /></View> : typeof index === "number" ? <Text style={styles.trackIndex}>{String(index + 1).padStart(2, "0")}</Text> : null}
        <Artwork track={track} size={48} />
        <View style={styles.trackCopy}>
          <Text numberOfLines={1} style={[styles.trackName, active && { color: C.lime }]}>{track.title || track.filename}</Text>
          <Text numberOfLines={1} style={styles.trackArtist}>{subtitle ?? track.artist}</Text>
        </View>
        <Text style={styles.trackDuration}>{formatTime(track.duration)}</Text>
      </Pressable>
      <Pressable onPress={() => toggleFavorite(track.id)} hitSlop={8} style={styles.rowIcon} accessibilityLabel={favorites.includes(track.id) ? "Remove from favorites" : "Add to favorites"}>
        <Ionicons name={favorites.includes(track.id) ? "heart" : "heart-outline"} size={19} color={favorites.includes(track.id) ? C.coral : C.muted} />
      </Pressable>
      {onAdd ? <Pressable onPress={() => onAdd(track)} hitSlop={8} style={styles.rowIcon} accessibilityLabel="Add to playlist"><Ionicons name="add-circle-outline" size={21} color={C.muted} /></Pressable> : null}
      {onRemove ? <Pressable onPress={() => onRemove(track)} hitSlop={8} style={styles.rowIcon} accessibilityLabel="Remove track"><Ionicons name="close-circle-outline" size={20} color={C.muted} /></Pressable> : null}
    </View>
  );
}

export function MiniPlayer() {
  const { currentTrack, status, togglePlayback } = usePlayer();
  if (!currentTrack) return null;
  return (
    <View style={styles.miniWrap}>
      <Pressable style={styles.miniMain} onPress={() => router.push("/player")}>
        <Artwork track={currentTrack} size={42} />
        <View style={styles.miniCopy}>
          <Text numberOfLines={1} style={styles.miniTitle}>{currentTrack.title}</Text>
          <Text numberOfLines={1} style={styles.miniArtist}>{currentTrack.artist}</Text>
        </View>
      </Pressable>
      <Pressable onPress={togglePlayback} style={styles.miniControl} hitSlop={8} accessibilityLabel={status.playing ? "Pause" : "Play"}>
        <Ionicons name={status.playing ? "pause" : "play"} size={22} color={C.ink} />
      </Pressable>
      <View style={[styles.miniProgress, { width: status.duration > 0 ? `${Math.min(status.currentTime / status.duration, 1) * 100}%` : "0%" }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  screenContent: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 152, gap: 22 },
  brandHeader: { gap: 9, marginBottom: 1 },
  brandLockup: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.surface2, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  markWave: { width: 16, height: 2, backgroundColor: C.lime, borderRadius: 2 },
  markDot: { position: "absolute", width: 4, height: 4, borderRadius: 2, backgroundColor: C.ink },
  brandName: { color: C.ink, fontSize: 17, fontWeight: "800", letterSpacing: -0.6 },
  eyebrow: { color: C.muted, fontSize: 8, letterSpacing: 1.1, fontWeight: "700", marginTop: 1 },
  screenTitle: { color: C.ink, fontSize: 33, lineHeight: 38, fontWeight: "700", letterSpacing: -1.15, marginTop: 7 },
  sectionHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 2 },
  sectionTitle: { color: C.ink, fontSize: 18, fontWeight: "700", letterSpacing: -0.3 },
  sectionAction: { color: C.lime, fontSize: 12, fontWeight: "700" },
  pillButton: { height: 43, paddingHorizontal: 16, borderRadius: 22, backgroundColor: C.lime, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  pillLabel: { color: C.bg, fontWeight: "800", fontSize: 13 },
  pillSecondary: { backgroundColor: C.surface3, borderWidth: 1, borderColor: C.line },
  pillSecondaryLabel: { color: C.ink },
  artwork: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
  discOuter: { borderWidth: 1.25, borderColor: "rgba(246,241,232,0.58)", alignItems: "center", justifyContent: "center" },
  discMiddle: { borderWidth: 1.1, borderColor: "rgba(246,241,232,0.45)", alignItems: "center", justifyContent: "center" },
  discCenter: { backgroundColor: C.lime },
  artTick: { position: "absolute", width: 2, backgroundColor: C.lime, left: "23%", borderRadius: 2 },
  emptyCard: { padding: 24, borderRadius: 20, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, alignItems: "center", gap: 10 },
  emptyIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.surface2, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  emptyTitle: { color: C.ink, fontSize: 16, fontWeight: "700", textAlign: "center" },
  emptyBody: { color: C.muted, fontSize: 13, lineHeight: 19, textAlign: "center", maxWidth: 280, marginBottom: 3 },
  trackRow: { minHeight: 62, flexDirection: "row", alignItems: "center", paddingVertical: 7, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  trackMain: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 11 },
  trackCopy: { flex: 1, minWidth: 0, gap: 3 },
  trackName: { color: C.ink, fontSize: 13, fontWeight: "700" },
  trackArtist: { color: C.muted, fontSize: 11 },
  trackIndex: { width: 20, color: C.dim, fontSize: 10, fontWeight: "700" },
  playingTick: { width: 20, height: 20, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 2 },
  trackDuration: { color: C.dim, fontSize: 10, marginLeft: 5 },
  rowIcon: { width: 31, height: 42, alignItems: "center", justifyContent: "center", marginLeft: 2 },
  miniWrap: { position: "absolute", left: 13, right: 13, bottom: 73, minHeight: 61, backgroundColor: "#28232F", borderRadius: 18, borderWidth: 1, borderColor: "#403847", paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 9, zIndex: 10, elevation: 10, overflow: "hidden" },
  miniMain: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 10 },
  miniCopy: { flex: 1, minWidth: 0, gap: 3 },
  miniTitle: { color: C.ink, fontSize: 12, fontWeight: "700" },
  miniArtist: { color: C.muted, fontSize: 10 },
  miniControl: { width: 40, height: 44, alignItems: "center", justifyContent: "center" },
  miniProgress: { position: "absolute", bottom: 0, left: 0, height: 2, backgroundColor: C.lime },
});
