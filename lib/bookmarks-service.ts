import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';
import type { Bookmark } from '@/types/bookmark';

type ListBookmarksResult = {
  bookmarks: Bookmark[];
  usingLocalFallback: boolean;
};

function isBookmarksTableMissing(message: string) {
  return message.includes("Could not find the table 'public.bookmarks'");
}

function getLocalStorageKey(userId: string) {
  return `bookmarks_local_${userId}`;
}

async function readLocalBookmarks(userId: string): Promise<Bookmark[]> {
  const key = getLocalStorageKey(userId);
  const raw = Platform.OS === 'web' ? localStorage.getItem(key) : await AsyncStorage.getItem(key);

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as Bookmark[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalBookmarks(userId: string, bookmarks: Bookmark[]) {
  const key = getLocalStorageKey(userId);
  const raw = JSON.stringify(bookmarks);

  if (Platform.OS === 'web') {
    localStorage.setItem(key, raw);
    return;
  }

  await AsyncStorage.setItem(key, raw);
}

function createLocalId() {
  return `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function listBookmarks(userId: string): Promise<ListBookmarksResult> {
  const { data, error } = await supabase
    .from('bookmarks')
    .select('id, user_id, url, description, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (!error) {
    return { bookmarks: (data ?? []) as Bookmark[], usingLocalFallback: false };
  }

  if (isBookmarksTableMissing(error.message)) {
    const local = await readLocalBookmarks(userId);
    local.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    return { bookmarks: local, usingLocalFallback: true };
  }

  throw new Error(error.message);
}

export async function getBookmark(userId: string, id: string): Promise<Bookmark | null> {
  const { data, error } = await supabase
    .from('bookmarks')
    .select('id, user_id, url, description, created_at')
    .eq('id', id)
    .eq('user_id', userId)
    .single();

  if (!error) {
    return data as Bookmark;
  }

  if (isBookmarksTableMissing(error.message)) {
    const local = await readLocalBookmarks(userId);
    return local.find((item) => item.id === id) ?? null;
  }

  throw new Error(error.message);
}

export async function createBookmark(userId: string, url: string, description: string) {
  const { error } = await supabase.from('bookmarks').insert({
    user_id: userId,
    url,
    description,
  });

  if (!error) {
    return;
  }

  if (isBookmarksTableMissing(error.message)) {
    const local = await readLocalBookmarks(userId);
    local.unshift({
      id: createLocalId(),
      user_id: userId,
      url,
      description,
      created_at: new Date().toISOString(),
    });
    await writeLocalBookmarks(userId, local);
    return;
  }

  throw new Error(error.message);
}

export async function updateBookmark(userId: string, id: string, url: string, description: string) {
  const { error } = await supabase
    .from('bookmarks')
    .update({ url, description })
    .eq('id', id)
    .eq('user_id', userId);

  if (!error) {
    return;
  }

  if (isBookmarksTableMissing(error.message)) {
    const local = await readLocalBookmarks(userId);
    const updated = local.map((item) => (item.id === id ? { ...item, url, description } : item));
    await writeLocalBookmarks(userId, updated);
    return;
  }

  throw new Error(error.message);
}

export async function deleteBookmark(userId: string, id: string) {
  const { error } = await supabase.from('bookmarks').delete().eq('id', id).eq('user_id', userId);

  if (!error) {
    return;
  }

  if (isBookmarksTableMissing(error.message)) {
    const local = await readLocalBookmarks(userId);
    const updated = local.filter((item) => item.id !== id);
    await writeLocalBookmarks(userId, updated);
    return;
  }

  throw new Error(error.message);
}
