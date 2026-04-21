import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PageShell } from '@/components/page-shell';
import { useAuth } from '@/contexts/auth-context';
import { getBookmark, updateBookmark } from '@/lib/bookmarks-service';
import type { Bookmark } from '@/types/bookmark';

export default function EditBookmarkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, loading } = useAuth();

  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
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

      try {
        const data = await getBookmark(user.id, id);
        if (!data) {
          setErrorText('Bookmark not found.');
          setLoadingBookmark(false);
          return;
        }

        const row = data as Bookmark;
        setUrl(row.url);
        setDescription(row.description ?? '');
      } catch (error) {
        setErrorText(error instanceof Error ? error.message : 'Failed to load bookmark.');
        setLoadingBookmark(false);
        return;
      }
      setLoadingBookmark(false);
    };

    loadBookmark();
  }, [id, user]);

  const onSubmit = async () => {
    if (!user || !id) {
      return;
    }

    setErrorText(null);

    if (!url.trim()) {
      setErrorText('URL is required.');
      return;
    }

    setSubmitting(true);

    try {
      await updateBookmark(user.id, id, url.trim(), description.trim());
    } catch (error) {
      setSubmitting(false);
      setErrorText(error instanceof Error ? error.message : 'Failed to update bookmark.');
      return;
    }

    setSubmitting(false);

    router.replace(`/bookmarks/${id}`);
  };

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
        <Text style={styles.title}>Edit Bookmark</Text>

        <Text style={styles.label}>URL</Text>
        <TextInput
          value={url}
          onChangeText={setUrl}
          style={styles.input}
          autoCapitalize="none"
          keyboardType="url"
          placeholder="https://example.com"
          placeholderTextColor="#8f96a3"
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          style={[styles.input, styles.textArea]}
          multiline
          numberOfLines={4}
          placeholder="Update description"
          placeholderTextColor="#8f96a3"
        />

        {errorText ? <Text style={styles.error}>{errorText}</Text> : null}

        <View style={styles.actions}>
          <Pressable style={[styles.button, styles.primaryButton]} onPress={onSubmit} disabled={submitting}>
            <Text style={styles.primaryButtonText}>{submitting ? 'Saving...' : 'Save Changes'}</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.secondaryButton]} onPress={() => router.back()}>
            <Text style={styles.secondaryButtonText}>Cancel</Text>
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
    maxWidth: 720,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf3',
    padding: 18,
    alignSelf: 'center',
    gap: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  label: {
    fontSize: 14,
    color: '#4b5563',
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d8dee9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fbfcff',
    color: '#111827',
    fontSize: 16,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  error: {
    fontSize: 14,
    color: '#c92a2a',
    marginTop: 4,
  },
  actions: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  button: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
  },
  primaryButton: {
    backgroundColor: '#0057ff',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryButton: {
    backgroundColor: '#edf1fa',
  },
  secondaryButtonText: {
    color: '#1f2937',
    fontWeight: '700',
    fontSize: 15,
  },
});
