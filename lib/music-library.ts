import AsyncStorage from "@react-native-async-storage/async-storage";

export type Playlist = {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
};

export type SavedMusicState = {
  favorites: string[];
  playlists: Playlist[];
};

const FAVORITES_KEY = "soundbox:favorites:v1";
const PLAYLISTS_KEY = "soundbox:playlists:v1";

export async function loadSavedMusic(): Promise<SavedMusicState> {
  try {
    const values = await AsyncStorage.multiGet([FAVORITES_KEY, PLAYLISTS_KEY]);
    const favoritesRaw = values.find(([key]) => key === FAVORITES_KEY)?.[1];
    const playlistsRaw = values.find(([key]) => key === PLAYLISTS_KEY)?.[1];
    return {
      favorites: favoritesRaw ? JSON.parse(favoritesRaw) as string[] : [],
      playlists: playlistsRaw ? JSON.parse(playlistsRaw) as Playlist[] : [],
    };
  } catch {
    return { favorites: [], playlists: [] };
  }
}

export async function saveFavorites(favorites: string[]) {
  await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

export async function savePlaylists(playlists: Playlist[]) {
  await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
}

export function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remaining}`;
}

export function titleFromFilename(filename: string) {
  const withoutExtension = filename.replace(/\.[^.]+$/, "");
  const parts = withoutExtension.split(" - ");
  return parts.length > 1 ? parts.slice(1).join(" - ").trim() : withoutExtension.trim();
}

export function artistFromFilename(filename: string) {
  const withoutExtension = filename.replace(/\.[^.]+$/, "");
  const parts = withoutExtension.split(" - ");
  return parts.length > 1 ? parts[0].trim() : "Unknown artist";
}
