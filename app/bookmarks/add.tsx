import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PageShell } from '@/components/page-shell';
import { useAuth } from '@/contexts/auth-context';
import { createBookmark } from '@/lib/bookmarks-service';

export default function AddBookmarkScreen() {
  const { user, loading } = useAuth();
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user]);

  const onSubmit = async () => {
    if (!user) {
      return;
    }

    setErrorText(null);

    if (!url.trim()) {
      setErrorText('URL is required.');
      return;
    }

    setSubmitting(true);
    try {
      await createBookmark(user.id, url.trim(), description.trim());
    } catch (error) {
      setSubmitting(false);
      setErrorText(error instanceof Error ? error.message : 'Failed to save bookmark.');
      return;
    }

    setSubmitting(false);

    router.replace('/bookmarks');
  };

  return (
    <PageShell>
      <View style={styles.card}>
        <Text style={styles.title}>Add Bookmark</Text>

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
          placeholder="What is this bookmark about?"
          placeholderTextColor="#8f96a3"
        />

        {errorText ? <Text style={styles.error}>{errorText}</Text> : null}

        <View style={styles.actions}>
          <Pressable style={[styles.button, styles.primaryButton]} onPress={onSubmit} disabled={submitting}>
            <Text style={styles.primaryButtonText}>{submitting ? 'Saving...' : 'Save Bookmark'}</Text>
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
