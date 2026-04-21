/* eslint-disable no-console */
const fs = require('node:fs');
const path = require('node:path');
const { createClient } = require('@supabase/supabase-js');

function loadEnvFromFile() {
  const envPath = path.resolve(process.cwd(), '.env');
  const raw = fs.readFileSync(envPath, 'utf8');

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex);
    const value = trimmed.slice(eqIndex + 1);
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function main() {
  loadEnvFromFile();

  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY in .env');
  }

  const email = process.env.SEED_DEMO_EMAIL || 'demo@example.com';
  const password = process.env.SEED_DEMO_PASSWORD || 'pass123';

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  const signIn = await supabase.auth.signInWithPassword({ email, password });
  if (signIn.error) {
    throw new Error(`Sign-in failed for ${email}: ${signIn.error.message}`);
  }

  const user = signIn.data.user;
  if (!user) {
    throw new Error('Sign-in succeeded but user is missing from response.');
  }

  const sampleBookmarks = [
    {
      user_id: user.id,
      url: 'https://docs.expo.dev/router/introduction/',
      description: 'Expo Router guide for file-based navigation and routes.',
    },
    {
      user_id: user.id,
      url: 'https://supabase.com/docs/guides/auth',
      description: 'Supabase Auth documentation and flows.',
    },
    {
      user_id: user.id,
      url: 'https://reactnative.dev/docs/getting-started',
      description: 'React Native docs and API references.',
    },
    {
      user_id: user.id,
      url: 'https://docs.expo.dev/develop/user-interface/layouts/',
      description: 'Responsive layout patterns for Expo and React Native.',
    },
    {
      user_id: user.id,
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
      description: 'MDN JavaScript reference for core language features.',
    },
  ];

  const existing = await supabase
    .from('bookmarks')
    .select('url')
    .eq('user_id', user.id)
    .in(
      'url',
      sampleBookmarks.map((item) => item.url),
    );

  if (existing.error) {
    throw new Error(`Failed to query existing bookmarks: ${existing.error.message}`);
  }

  const existingUrls = new Set((existing.data || []).map((item) => item.url));
  const rowsToInsert = sampleBookmarks.filter((item) => !existingUrls.has(item.url));

  if (rowsToInsert.length > 0) {
    const insert = await supabase.from('bookmarks').insert(rowsToInsert);
    if (insert.error) {
      throw new Error(`Insert failed: ${insert.error.message}`);
    }
  }

  await supabase.auth.signOut();

  console.log(`Seed complete for ${email}. Added ${rowsToInsert.length} new bookmarks.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
