import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PageShell } from '@/components/page-shell';
import { useAuth } from '@/contexts/auth-context';

export default function RegisterScreen() {
  const { signUp, user, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/bookmarks');
    }
  }, [loading, user]);

  const onSubmit = async () => {
    setMessage(null);
    setErrorText(null);
    setSubmitting(true);

    const { error } = await signUp(email.trim(), password);
    setSubmitting(false);

    if (error) {
      setErrorText(error);
      return;
    }

    setMessage('Registration successful. If email confirmation is enabled, check your inbox, then login.');
    router.replace('/login');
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
        <Text style={styles.title}>Register</Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
          placeholder="you@example.com"
          placeholderTextColor="#8f96a3"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
          placeholder="Choose a password"
          placeholderTextColor="#8f96a3"
        />

        {errorText ? <Text style={styles.error}>{errorText}</Text> : null}
        {message ? <Text style={styles.success}>{message}</Text> : null}

        <Pressable
          onPress={onSubmit}
          disabled={submitting}
          style={[styles.button, submitting && styles.buttonDisabled]}>
          <Text style={styles.buttonText}>{submitting ? 'Creating account...' : 'Register'}</Text>
        </Pressable>

        <View style={styles.linksRow}>
          <Link href="/login" style={styles.linkText}>
            Already have an account? Login
          </Link>
          <Link href="/" style={styles.linkText}>
            Back home
          </Link>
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
    maxWidth: 560,
    backgroundColor: '#ffffff',
    alignSelf: 'center',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e8ecf3',
    padding: 20,
    gap: 10,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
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
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#fbfcff',
  },
  error: {
    color: '#c92a2a',
    fontSize: 14,
    marginTop: 4,
  },
  success: {
    color: '#1f7a39',
    fontSize: 14,
    marginTop: 4,
  },
  button: {
    marginTop: 8,
    backgroundColor: '#0057ff',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  linksRow: {
    marginTop: 8,
    gap: 8,
  },
  linkText: {
    color: '#1f4ee5',
    fontSize: 15,
    fontWeight: '600',
  },
});
