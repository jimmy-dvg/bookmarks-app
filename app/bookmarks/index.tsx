import { Link, router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { PageShell } from '@/components/page-shell';
import { useAuth } from '@/contexts/auth-context';
import { listBookmarks } from '@/lib/bookmarks-service';
import type { Bookmark } from '@/types/bookmark';

export default function BookmarksScreen() {
  const { user, loading, signOut } = useAuth();
  const { width } = useWindowDimensions();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [usingLocalFallback, setUsingLocalFallback] = useState(false);

  const isLarge = width >= 900;
  const cardWidth = useMemo(() => (isLarge ? '48.7%' : '100%'), [isLarge]);

  const loadBookmarks = useCallback(async () => {
    if (!user) {
      return;
    }

    setErrorText(null);
    try {
      const result = await listBookmarks(user.id);
      setUsingLocalFallback(result.usingLocalFallback);
      setBookmarks(result.bookmarks);
    } catch (error) {
      setUsingLocalFallback(false);
      setErrorText(error instanceof Error ? error.message : 'Failed to load bookmarks.');
      return;
    }
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user]);

  useEffect(() => {
    if (!user) {
      setListLoading(false);
      return;
    }

    setListLoading(true);
    loadBookmarks().finally(() => setListLoading(false));
  }, [loadBookmarks, user]);

  useFocusEffect(
    useCallback(() => {
      if (!user) {
        return;
      }
      loadBookmarks();
    }, [loadBookmarks, user]),
  );

  const onSignOut = async () => {
    await signOut();
    router.replace('/');
  };

  if (loading || listLoading) {
    return (
      <PageShell scroll={false}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#0057ff" />
        </View>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <View style={styles.headerRow}>
        <View style={styles.headerTextWrap}>
          <Text style={styles.title}>Your Bookmarks</Text>
          <Text style={styles.subtitle}>Save and manage your links from one place.</Text>
        </View>

        <View style={styles.topActions}>
          <Pressable style={[styles.actionBtn, styles.primaryBtn]} onPress={() => router.push('/bookmarks/add')}>
            <Text style={styles.primaryBtnText}>Add Bookmark</Text>
          </Pressable>
          <Pressable onPress={onSignOut} style={[styles.actionBtn, styles.lightBtn]}>
            <Text style={styles.lightBtnText}>Sign Out</Text>
          </Pressable>
        </View>
      </View>

      {errorText ? <Text style={styles.error}>{errorText}</Text> : null}
      {usingLocalFallback ? (
        <Text style={styles.fallbackNotice}>
          Running in local fallback mode because Supabase table public.bookmarks is missing.
        </Text>
      ) : null}

      <View style={styles.grid}>
        {bookmarks.map((bookmark) => (
          <View key={bookmark.id} style={[styles.card, { width: cardWidth }]}>
            <Text numberOfLines={1} style={styles.url}>
              {bookmark.url}
            </Text>
            <Text numberOfLines={3} style={styles.description}>
              {bookmark.description || 'No description'}
            </Text>

            <View style={styles.cardActions}>
              <Link href={`/bookmarks/${bookmark.id}`} style={styles.linkAction}>
                View
              </Link>
              <Link href={`/bookmarks/${bookmark.id}/edit`} style={styles.linkAction}>
                Edit
              </Link>
              <Link href={`/bookmarks/${bookmark.id}/delete`} style={styles.deleteAction}>
                Delete
              </Link>
            </View>
          </View>
        ))}

        {bookmarks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No bookmarks yet</Text>
            <Text style={styles.emptyText}>Create your first bookmark to get started.</Text>
            <Link href="/bookmarks/add" style={styles.linkAction}>
              Add a bookmark
            </Link>
          </View>
        ) : null}
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  headerTextWrap: {
    flexShrink: 1,
    gap: 4,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 15,
    color: '#4b5563',
  },
  topActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionBtn: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  primaryBtn: {
    backgroundColor: '#0057ff',
  },
  primaryBtnText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  lightBtn: {
    backgroundColor: '#edf1fa',
  },
  lightBtnText: {
    color: '#1f2937',
    fontWeight: '700',
  },
  error: {
    color: '#c92a2a',
    marginBottom: 12,
    fontSize: 14,
  },
  fallbackNotice: {
    color: '#6b4f00',
    backgroundColor: '#fff6db',
    borderColor: '#f3dd98',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf3',
    padding: 14,
    gap: 10,
  },
  url: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1d4ed8',
  },
  description: {
    fontSize: 14,
    color: '#364152',
    lineHeight: 20,
    minHeight: 56,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 14,
  },
  linkAction: {
    color: '#1f4ee5',
    fontSize: 14,
    fontWeight: '700',
  },
  deleteAction: {
    color: '#c92a2a',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf3',
    padding: 16,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  emptyText: {
    color: '#4b5563',
    fontSize: 14,
  },
});
