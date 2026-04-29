import * as SecureStore from 'expo-secure-store';

export interface Entry {
  id: string;
  name: string;
  url: string;
  username: string;
  password: string;
  category: string;
  createdAt: number;
}

const ENTRIES_KEY = 'squarekey_entries';
const USER_KEY = 'squarekey_user';

const DEMO: Entry[] = [
  { id: '1', name: 'GitHub',      url: 'github.com',    username: 'dev@email.com',    password: 'Gh!xP2#mK9',  category: 'Work',     createdAt: Date.now() },
  { id: '2', name: 'Gmail',       url: 'gmail.com',     username: 'you@gmail.com',    password: 'gM@!l2024$$', category: 'Personal', createdAt: Date.now() },
  { id: '3', name: 'Twitter',     url: 'twitter.com',   username: '@handle',          password: 'Tw1tt3r#99',  category: 'Social',   createdAt: Date.now() },
  { id: '4', name: 'Chase Bank',  url: 'chase.com',     username: 'yourusername',     password: 'Ch@se!7823',  category: 'Finance',  createdAt: Date.now() },
  { id: '5', name: 'Slack',       url: 'slack.com',     username: 'dev@company.com',  password: 'Sl@ck!w0rk', category: 'Work',     createdAt: Date.now() },
  { id: '6', name: 'Instagram',   url: 'instagram.com', username: '@myhandle',        password: 'Insta#2024',  category: 'Social',   createdAt: Date.now() },
];

export async function saveUser(email: string, name: string) {
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify({ email, name }));
}
export async function getUser(): Promise<{ email: string; name: string } | null> {
  const val = await SecureStore.getItemAsync(USER_KEY);
  return val ? JSON.parse(val) : null;
}
export async function deleteUser() {
  await SecureStore.deleteItemAsync(USER_KEY);
}
export async function loadEntries(): Promise<Entry[]> {
  const val = await SecureStore.getItemAsync(ENTRIES_KEY);
  if (!val) {
    await SecureStore.setItemAsync(ENTRIES_KEY, JSON.stringify(DEMO));
    return DEMO;
  }
  return JSON.parse(val);
}
export async function saveEntries(entries: Entry[]) {
  await SecureStore.setItemAsync(ENTRIES_KEY, JSON.stringify(entries));
}
export function generatePassword(length = 14): string {
  const chars = 'ABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}
export function passwordStrength(p: string): { score: number; label: string; color: string } {
  let score = 0;
  if (p.length >= 8) score++;
  if (p.length >= 12) score++;
  if (/[A-Z]/.test(p)) score++;
  if (/[0-9]/.test(p)) score++;
  if (/[^A-Za-z0-9]/.test(p)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'];
  const colors = ['#999', '#cc3333', '#d4a05b', '#97c459', '#4caf7d', '#0f9e75'];
  return { score, label: labels[score] || '', color: colors[score] || '#999' };
}
