import { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons, Entypo, AntDesign } from '@expo/vector-icons';
import { COLORS, CATEGORIES, CAT_COLORS } from '../store/theme';
import { Entry, loadEntries, saveEntries, getUser, deleteUser } from '../store/vault';

function CatIcon({ category, size = 22, color = '#111' }: { category: string; size?: number; color?: string }) {
  if (category === 'Work')     return <MaterialIcons name="work"        size={size} color={color} />;
  if (category === 'Social')   return <AntDesign     name="message1"     size={size} color={color} />;
  if (category === 'Finance')  return <Entypo        name="credit-card" size={size} color={color} />;
  if (category === 'Personal') return <Ionicons      name="person"      size={size} color={color} />;
  return                              <Entypo        name="key"         size={size} color={color} />;
}

export default function VaultScreen() {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [userName, setUserName] = useState('');

  useFocusEffect(useCallback(() => {
    loadEntries().then(setEntries);
    getUser().then(u => u && setUserName(u.name));
  }, []));

  const filtered = entries.filter(e => {
    const matchCat = activeCategory === 'All' || e.category === activeCategory;
    const q = search.toLowerCase();
    return matchCat && (!q || e.name.toLowerCase().includes(q) || e.username.toLowerCase().includes(q));
  });

  async function handleDelete(id: string) {
    Alert.alert('Delete entry', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const updated = entries.filter(e => e.id !== id);
        await saveEntries(updated); setEntries(updated);
      }},
    ]);
  }

  async function handleLogout() {
    Alert.alert('Sign out', 'You will be signed out.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: async () => {
        await deleteUser(); router.replace('/auth');
      }},
    ]);
  }

  const initials = userName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <View>
          <Text style={s.appTitle}>SquareKey</Text>
          <Text style={s.entriesCount}>{entries.length} passwords</Text>
        </View>
        <View style={s.headerRight}>
          <TouchableOpacity style={s.addBtn} onPress={() => router.push('/entry/new')} activeOpacity={0.8}>
            <Ionicons name="add" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={s.avatar} onPress={handleLogout}>
            <Text style={s.avatarText}>{initials}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.searchWrap}>
        <Ionicons name="search" size={16} color={COLORS.textTer} />
        <TextInput style={s.searchInput} placeholder="Search passwords..." placeholderTextColor={COLORS.textTer} value={search} onChangeText={setSearch} autoCapitalize="none" />
        {search.length > 0 && <TouchableOpacity onPress={() => setSearch('')}><Ionicons name="close-circle" size={16} color={COLORS.textTer} /></TouchableOpacity>}
      </View>

      <FlatList
        horizontal showsHorizontalScrollIndicator={false}
        data={['All', ...CATEGORIES]} keyExtractor={i => i}
        style={{ maxHeight: 44, marginBottom: 4 }}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        renderItem={({ item }) => {
          const active = activeCategory === item;
          const cc = CAT_COLORS[item];
          return (
            <TouchableOpacity
              style={[s.catChip, active && cc ? { backgroundColor: cc.bg, borderColor: cc.bg } : active ? s.catChipActive : null]}
              onPress={() => setActiveCategory(item)} activeOpacity={0.75}
            >
              {item !== 'All' && <CatIcon category={item} size={13} color={active && cc ? cc.text : COLORS.textSec} />}
              <Text style={[s.catChipText, active && cc ? { color: cc.text } : active ? { color: COLORS.text } : null]}>{item}</Text>
            </TouchableOpacity>
          );
        }}
      />

      <FlatList
        data={filtered} keyExtractor={e => e.id}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 32 }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="lock-closed-outline" size={40} color={COLORS.border} />
            <Text style={s.emptyText}>No passwords here yet</Text>
            <TouchableOpacity onPress={() => router.push('/entry/new')}>
              <Text style={s.emptyLink}>Add your first entry</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => {
          const cc = CAT_COLORS[item.category] || CAT_COLORS.Other;
          return (
            <TouchableOpacity style={s.card} onPress={() => router.push(`/entry/${item.id}`)} activeOpacity={0.85}>
              <View style={[s.cardIcon, { backgroundColor: cc.bg }]}>
                <CatIcon category={item.category} size={22} color={cc.text} />
              </View>
              <View style={s.cardInfo}>
                <Text style={s.cardName}>{item.name}</Text>
                <Text style={s.cardUser}>{item.username}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <View style={[s.catBadge, { backgroundColor: cc.bg }]}>
                  <Text style={[s.catBadgeText, { color: cc.text }]}>{item.category}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDelete(item.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Ionicons name="trash-outline" size={14} color={COLORS.textTer} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  appTitle: { fontSize: 22, fontWeight: '700', color: COLORS.text, letterSpacing: -0.3 },
  entriesCount: { fontSize: 12, color: COLORS.textSec, marginTop: 1 },
  headerRight: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  addBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: COLORS.text, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 12, fontWeight: '600', color: COLORS.textSec },
  searchWrap: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 0.5, borderColor: COLORS.border, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.border },
  catChipActive: { backgroundColor: COLORS.surfaceHigh, borderColor: COLORS.borderLight },
  catChipText: { fontSize: 13, color: COLORS.textSec, fontWeight: '500' },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: 14, borderWidth: 0.5, borderColor: COLORS.border, padding: 14, gap: 12 },
  cardIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1, gap: 2 },
  cardName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  cardUser: { fontSize: 12, color: COLORS.textSec },
  catBadge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 },
  catBadgeText: { fontSize: 10, fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 80, gap: 10 },
  emptyText: { fontSize: 14, color: COLORS.textSec },
  emptyLink: { fontSize: 14, color: COLORS.text, textDecorationLine: 'underline' },
});
