import type { Playlist } from "@/lib/music-library";

export type Track = {
  id: string;
  uri: string;
  filename: string;
  title: string;
  artist: string;
  duration: number;
  createdAt: number;
};

export type LibraryPermission = "loading" | "granted" | "denied" | "unavailable";
export type RepeatMode = "off" | "all" | "one";

export type PlaybackStatus = {
  currentTime: number;
  duration: number;
  playing: boolean;
  didJustFinish: boolean;
  isLoaded: boolean;
  isBuffering: boolean;
};

export type PlayerContextValue = {
  tracks: Track[];
  permission: LibraryPermission;
  canAskAgain: boolean;
  scanning: boolean;
  currentTrack: Track | null;
  queue: Track[];
  status: PlaybackStatus;
  favorites: string[];
  playlists: Playlist[];
  repeatMode: RepeatMode;
  shuffle: boolean;
  refreshLibrary: () => Promise<void>;
  playTrack: (track: Track, sourceQueue?: Track[]) => void;
  togglePlayback: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seekTo: (seconds: number) => void;
  toggleFavorite: (trackId: string) => void;
  createPlaylist: (name: string) => void;
  deletePlaylist: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  setRepeatMode: (mode: RepeatMode) => void;
  toggleShuffle: () => void;
};
