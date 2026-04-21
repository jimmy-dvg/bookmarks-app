import { Link, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { PageShell } from '@/components/page-shell';
import { useAuth } from '@/contexts/auth-context';
import { supabase } from '@/lib/supabase';
import type { Bookmark } from '@/types/bookmark';

export default function ViewBookmarkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, loading } = useAuth();

  const [bookmark, setBookmark] = useState<Bookmark | null>(null);
  const [loadingBookmark, setLoadingBookmark] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user]);

  useEffect(() => {
    const loadBookmark = async () => {
      if (!user || !id) {
        setLoadingBookmark(false);
        return;
      }

      setErrorText(null);
      const { data, error } = await supabase
        .from('bookmarks')
        .select('id, user_id, url, description, created_at')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (error) {
        setErrorText(error.message);
        setLoadingBookmark(false);
        return;
      }

      setBookmark(data as Bookmark);
      setLoadingBookmark(false);
    };

    loadBookmark();
  }, [id, user]);

  if (loading || loadingBookmark) {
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
      <View style={styles.card}>
        <Text style={styles.title}>Bookmark Details</Text>

        {errorText ? <Text style={styles.error}>{errorText}</Text> : null}

        {bookmark ? (
          <>
            <Text style={styles.label}>URL</Text>
            <Text style={styles.value}>{bookmark.url}</Text>

            <Text style={styles.label}>Description</Text>
            <Text style={styles.value}>{bookmark.description || 'No description'}</Text>

            <Text style={styles.label}>Created At</Text>
            <Text style={styles.value}>{new Date(bookmark.created_at).toLocaleString()}</Text>

            <View style={styles.actions}>
              <Pressable
                style={[styles.button, styles.primaryButton]}
                onPress={() => Linking.openURL(bookmark.url)}>
                <Text style={styles.primaryButtonText}>Open URL</Text>
              </Pressable>
              <Link href={`/bookmarks/${bookmark.id}/edit`} style={styles.linkAction}>
                Edit
              </Link>
              <Link href={`/bookmarks/${bookmark.id}/delete`} style={styles.deleteAction}>
                Delete
              </Link>
              <Link href="/bookmarks" style={styles.linkAction}>
                Back to list
              </Link>
            </View>
          </>
        ) : (
          <Text style={styles.value}>Bookmark not found.</Text>
        )}
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf3',
    padding: 18,
    gap: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    textTransform: 'uppercase',
    color: '#637083',
    letterSpacing: 0.6,
    fontWeight: '700',
  },
  value: {
    fontSize: 16,
    color: '#1f2937',
    lineHeight: 24,
  },
  error: {
    color: '#c92a2a',
    fontSize: 14,
  },
  actions: {
    marginTop: 8,
    flexDirection: 'row',
    gap: 14,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  button: {
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  primaryButton: {
    backgroundColor: '#0057ff',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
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
});
