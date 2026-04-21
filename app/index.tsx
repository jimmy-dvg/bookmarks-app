import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { PageShell } from '@/components/page-shell';
import { useAuth } from '@/contexts/auth-context';

export default function HomeScreen() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      router.replace('/bookmarks');
    }
  }, [loading, user]);

  if (loading) {
    return (
      <PageShell scroll={false}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#0057ff" />
          <Text style={styles.loadingText}>Checking your session...</Text>
        </View>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <View style={styles.heroCard}>
        <Text style={styles.eyebrow}>Bookmarks App</Text>
        <Text style={styles.title}>Save links. Find them fast.</Text>
        <Text style={styles.subtitle}>
          Sign in or create an account, then manage your personal bookmarks with full CRUD support.
        </Text>

        <View style={styles.actionsRow}>
          <Pressable style={[styles.button, styles.primaryButton]} onPress={() => router.push('/login')}>
            <Text style={styles.primaryButtonText}>Login</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.secondaryButton]} onPress={() => router.push('/register')}>
            <Text style={styles.secondaryButtonText}>Register</Text>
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
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: '#5f6570',
  },
  heroCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#e8ecf3',
    padding: 24,
    gap: 14,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0px 8px 16px rgba(16, 33, 60, 0.08)' }
      : {
          shadowColor: '#10213c',
          shadowOpacity: 0.08,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 3,
        }),
    marginTop: 24,
  },
  eyebrow: {
    fontSize: 13,
    color: '#0057ff',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    color: '#101828',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#374151',
  },
  actionsRow: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  primaryButton: {
    backgroundColor: '#0057ff',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryButton: {
    backgroundColor: '#eff3ff',
  },
  secondaryButtonText: {
    color: '#1f2b49',
    fontWeight: '700',
    fontSize: 16,
  },
});
