import {
  setAudioModeAsync,
  useAudioPlaylist,
  useAudioPlaylistStatus,
} from "expo-audio";
import * as MediaLibrary from "expo-media-library";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Platform } from "react-native";

import {
  artistFromFilename,
  loadSavedMusic,
  saveFavorites,
  savePlaylists,
  titleFromFilename,
  type Playlist,
} from "@/lib/music-library";
import type { LibraryPermission, PlayerContextValue, RepeatMode, Track } from "@/contexts/player-types";

export type { LibraryPermission, RepeatMode, Track } from "@/contexts/player-types";

const PlayerContext = createContext<PlayerContextValue | null>(null);
const PLAYBACK_OPTIONS = {
  showNextTrack: true,
  showPreviousTrack: true,
  showSeekForward: true,
  showSeekBackward: true,
  seekForwardIntervalSeconds: 15,
  seekBackwardIntervalSeconds: 15,
};

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const playlistPlayer = useAudioPlaylist({ updateInterval: 300, loop: "none" });
  const status = useAudioPlaylistStatus(playlistPlayer);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [permission, setPermission] = useState<LibraryPermission>("loading");
  const [canAskAgain, setCanAskAgain] = useState(true);
  const [scanning, setScanning] = useState(true);
  const [queue, setQueue] = useState<Track[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const pendingQueueIndex = useRef<number | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [repeatMode, setRepeatModeState] = useState<RepeatMode>("off");
  const [shuffle, setShuffle] = useState(false);

  const currentTrack = useMemo(
    () => tracks.find((track) => track.id === currentId) ?? queue.find((track) => track.id === currentId) ?? null,
    [currentId, queue, tracks],
  );

  const refreshLibrary = useCallback(async () => {
    setScanning(true);
    if (Platform.OS === "web") {
      setPermission("unavailable");
      setTracks([]);
      setScanning(false);
      return;
    }
    try {
      let access = await MediaLibrary.getPermissionsAsync(false, ["audio"]);
      if (!access.granted) access = await MediaLibrary.requestPermissionsAsync(false, ["audio"]);
      setCanAskAgain(access.canAskAgain);
      if (!access.granted) {
        setPermission("denied");
        setTracks([]);
        return;
      }
      setPermission("granted");
      const found: Track[] = [];
      let after: string | undefined;
      let hasNextPage = true;
      while (hasNextPage) {
        const page = await MediaLibrary.getAssetsAsync({
          mediaType: [MediaLibrary.MediaType.AUDIO],
          first: 500,
          ...(after ? { after } : {}),
        });
        found.push(...page.assets.map((asset) => ({
          id: asset.id,
          uri: asset.uri,
          filename: asset.filename,
          title: titleFromFilename(asset.filename),
          artist: artistFromFilename(asset.filename),
          duration: asset.duration || 0,
          createdAt: asset.creationTime || 0,
        })));
        after = page.endCursor;
        hasNextPage = page.hasNextPage;
      }
      found.sort((a, b) => b.createdAt - a.createdAt);
      setTracks(found);
    } catch (error) {
      console.warn("Unable to scan the local audio library", error);
      setPermission("denied");
    } finally {
      setScanning(false);
    }
  }, []);

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: "doNotMix",
    }).catch((error) => console.warn("Audio mode could not be configured", error));
    void loadSavedMusic().then((saved) => {
      setFavorites(saved.favorites);
      setPlaylists(saved.playlists);
    });
    void refreshLibrary();
  }, [refreshLibrary]);

  useEffect(() => {
    const activeTrack = queue[status.currentIndex];
    if (!activeTrack) return;
    if (pendingQueueIndex.current !== null) {
      if (status.currentIndex !== pendingQueueIndex.current) return;
      pendingQueueIndex.current = null;
    }
    if (activeTrack.id !== currentId) setCurrentId(activeTrack.id);
  }, [currentId, queue, status.currentIndex]);

  useEffect(() => {
    if (!currentTrack) {
      playlistPlayer.clearLockScreenControls();
      return;
    }
    playlistPlayer.setActiveForLockScreen(true, {
      title: currentTrack.title,
      artist: currentTrack.artist,
      albumTitle: "Soundbox · Offline",
    }, PLAYBACK_OPTIONS);
  }, [currentTrack?.id, currentTrack?.title, currentTrack?.artist, currentTrack?.duration, playlistPlayer]);

  const playAt = useCallback((list: Track[], index: number) => {
    const track = list[index];
    if (!track) return;
    setQueue(list);
    setCurrentId(track.id);
    pendingQueueIndex.current = index;
    playlistPlayer.clear();
    list.forEach((item) => playlistPlayer.add({ uri: item.uri, name: item.title }));
    playlistPlayer.skipTo(index);
    playlistPlayer.play();
  }, [playlistPlayer]);

  const playTrack = useCallback((track: Track, sourceQueue?: Track[]) => {
    const original = sourceQueue?.length ? sourceQueue : tracks;
    const withTrack = original.some((item) => item.id === track.id) ? original : [track, ...original];
    let list = withTrack;
    if (shuffle && withTrack.length > 1) {
      const rest = withTrack.filter((item) => item.id !== track.id);
      for (let i = rest.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [rest[i], rest[j]] = [rest[j], rest[i]];
      }
      list = [track, ...rest];
    }
    playAt(list, list.findIndex((item) => item.id === track.id));
  }, [playAt, shuffle, tracks]);

  const playNext = useCallback(() => {
    if (!queue.length) return;
    const index = queue.findIndex((track) => track.id === currentId);
    if (shuffle && queue.length > 1) {
      const choices = queue.map((_, i) => i).filter((i) => i !== index);
      const nextIndex = choices[Math.floor(Math.random() * choices.length)];
      playlistPlayer.skipTo(nextIndex);
      setCurrentId(queue[nextIndex].id);
      return;
    }
    if (index < queue.length - 1 || repeatMode === "all") playlistPlayer.next();
    else {
      playlistPlayer.pause();
      void playlistPlayer.seekTo(0);
    }
  }, [currentId, playlistPlayer, queue, repeatMode, shuffle]);

  const playPrevious = useCallback(() => {
    if (!queue.length) return;
    if (status.currentTime > 3) {
      void playlistPlayer.seekTo(0);
      return;
    }
    const index = queue.findIndex((track) => track.id === currentId);
    if (shuffle && queue.length > 1) {
      const choices = queue.map((_, i) => i).filter((i) => i !== index);
      const previousIndex = choices[Math.floor(Math.random() * choices.length)];
      playlistPlayer.skipTo(previousIndex);
      setCurrentId(queue[previousIndex].id);
    } else if (index > 0 || repeatMode === "all") playlistPlayer.previous();
    else void playlistPlayer.seekTo(0);
  }, [currentId, playlistPlayer, queue, repeatMode, shuffle, status.currentTime]);

  const setRepeatMode = useCallback((mode: RepeatMode) => {
    setRepeatModeState(mode);
    playlistPlayer.loop = mode === "one" ? "single" : mode === "all" ? "all" : "none";
  }, [playlistPlayer]);

  const togglePlayback = useCallback(() => {
    if (!currentTrack) {
      if (tracks[0]) playTrack(tracks[0], tracks);
      return;
    }
    if (status.playing) playlistPlayer.pause();
    else playlistPlayer.play();
  }, [currentTrack, playlistPlayer, playTrack, status.playing, tracks]);

  const toggleFavorite = useCallback((trackId: string) => {
    setFavorites((current) => {
      const next = current.includes(trackId) ? current.filter((id) => id !== trackId) : [...current, trackId];
      void saveFavorites(next);
      return next;
    });
  }, []);

  const createPlaylist = useCallback((name: string) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    setPlaylists((current) => {
      const next = [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: cleanName, trackIds: [], createdAt: Date.now() }, ...current];
      void savePlaylists(next);
      return next;
    });
  }, []);

  const deletePlaylist = useCallback((playlistId: string) => {
    setPlaylists((current) => {
      const next = current.filter((playlist) => playlist.id !== playlistId);
      void savePlaylists(next);
      return next;
    });
  }, []);

  const addTrackToPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((current) => {
      const next = current.map((playlist) => playlist.id === playlistId && !playlist.trackIds.includes(trackId)
        ? { ...playlist, trackIds: [...playlist.trackIds, trackId] }
        : playlist);
      void savePlaylists(next);
      return next;
    });
  }, []);

  const removeTrackFromPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((current) => {
      const next = current.map((playlist) => playlist.id === playlistId
        ? { ...playlist, trackIds: playlist.trackIds.filter((id) => id !== trackId) }
        : playlist);
      void savePlaylists(next);
      return next;
    });
  }, []);

  const value: PlayerContextValue = {
    tracks, permission, canAskAgain, scanning, currentTrack, queue, status, favorites, playlists,
    repeatMode,
    shuffle,
    refreshLibrary,
    playTrack,
    togglePlayback,
    playNext,
    playPrevious,
    seekTo: (seconds) => { void playlistPlayer.seekTo(seconds); },
    toggleFavorite,
    createPlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    setRepeatMode,
    toggleShuffle: () => setShuffle((current) => !current),
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("usePlayer must be used inside PlayerProvider");
  return value;
}
