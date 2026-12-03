import React, { createContext, useContext, useEffect, useState } from "react";

import { loadSavedMusic, saveFavorites, savePlaylists, type Playlist } from "@/lib/music-library";
import type { LibraryPermission, PlayerContextValue, RepeatMode, Track } from "@/contexts/player-types";

export type { LibraryPermission, RepeatMode, Track } from "@/contexts/player-types";

const PlayerContext = createContext<PlayerContextValue | null>(null);
const previewStatus: PlayerContextValue["status"] = {
  currentTime: 0,
  duration: 0,
  playing: false,
  didJustFinish: false,
  isLoaded: false,
  isBuffering: false,
};

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const [shuffle, setShuffle] = useState(false);

  useEffect(() => {
    void loadSavedMusic().then((saved) => {
      setFavorites(saved.favorites);
      setPlaylists(saved.playlists);
    });
  }, []);

  const value: PlayerContextValue = {
    tracks: [],
    permission: "unavailable" as LibraryPermission,
    canAskAgain: false,
    scanning: false,
    currentTrack: null,
    queue: [],
    status: previewStatus,
    favorites,
    playlists,
    repeatMode,
    shuffle,
    refreshLibrary: async () => undefined,
    playTrack: (_track: Track, _sourceQueue?: Track[]) => undefined,
    togglePlayback: () => undefined,
    playNext: () => undefined,
    playPrevious: () => undefined,
    seekTo: (_seconds: number) => undefined,
    toggleFavorite: (trackId) => {
      setFavorites((current) => {
        const next = current.includes(trackId) ? current.filter((id) => id !== trackId) : [...current, trackId];
        void saveFavorites(next);
        return next;
      });
    },
    createPlaylist: (name) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      setPlaylists((current) => {
        const next = [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: cleanName, trackIds: [], createdAt: Date.now() }, ...current];
        void savePlaylists(next);
        return next;
      });
    },
    deletePlaylist: (playlistId) => {
      setPlaylists((current) => {
        const next = current.filter((playlist) => playlist.id !== playlistId);
        void savePlaylists(next);
        return next;
      });
    },
    addTrackToPlaylist: (playlistId, trackId) => {
      setPlaylists((current) => {
        const next = current.map((playlist) => playlist.id === playlistId && !playlist.trackIds.includes(trackId)
          ? { ...playlist, trackIds: [...playlist.trackIds, trackId] }
          : playlist);
        void savePlaylists(next);
        return next;
      });
    },
    removeTrackFromPlaylist: (playlistId, trackId) => {
      setPlaylists((current) => {
        const next = current.map((playlist) => playlist.id === playlistId
          ? { ...playlist, trackIds: playlist.trackIds.filter((id) => id !== trackId) }
          : playlist);
        void savePlaylists(next);
        return next;
      });
    },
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
