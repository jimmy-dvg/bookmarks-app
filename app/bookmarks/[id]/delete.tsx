import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { PageShell } from '@/components/page-shell';
import { useAuth } from '@/contexts/auth-context';
import { deleteBookmark } from '@/lib/bookmarks-service';

export default function DeleteBookmarkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, loading } = useAuth();

  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user]);

  const onDelete = async () => {
    if (!id || !user) {
      return;
    }

    setErrorText(null);
    setSubmitting(true);

    try {
      await deleteBookmark(user.id, id);
    } catch (error) {
      setSubmitting(false);
      setErrorText(error instanceof Error ? error.message : 'Failed to delete bookmark.');
      return;
    }

    setSubmitting(false);

    router.replace('/bookmarks');
  };

  if (loading) {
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
        <Text style={styles.title}>Delete Bookmark</Text>
        <Text style={styles.subtitle}>Are you sure you want to delete this bookmark? This action cannot be undone.</Text>

        {errorText ? <Text style={styles.error}>{errorText}</Text> : null}

        <View style={styles.actions}>
          <Pressable
            style={[styles.button, styles.deleteButton]}
            onPress={onDelete}
            disabled={submitting}>
            <Text style={styles.deleteButtonText}>{submitting ? 'Deleting...' : 'Yes, Delete'}</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.cancelButton]} onPress={() => router.back()}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>
        </View>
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
    maxWidth: 680,
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f1d2d4',
    padding: 18,
    gap: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#7b1020',
  },
  subtitle: {
    fontSize: 15,
    color: '#4b5563',
    lineHeight: 22,
  },
  error: {
    color: '#c92a2a',
    fontSize: 14,
  },
  actions: {
    marginTop: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  button: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  deleteButton: {
    backgroundColor: '#be123c',
  },
  deleteButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  cancelButton: {
    backgroundColor: '#edf1fa',
  },
  cancelButtonText: {
    color: '#1f2937',
    fontWeight: '700',
    fontSize: 15,
  },
});
