import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { Ionicons, MaterialIcons, Entypo, AntDesign } from '@expo/vector-icons';
import { COLORS, CATEGORIES, CAT_COLORS } from '../../store/theme';
import { Entry, loadEntries, saveEntries, generatePassword, passwordStrength } from '../../store/vault';

function CatIcon({ category, size = 22, color = '#111' }: { category: string; size?: number; color?: string }) {
  if (category === 'Work')     return <MaterialIcons name="work"        size={size} color={color} />;
  if (category === 'Social')   return <AntDesign     name="message1"     size={size} color={color} />;
  if (category === 'Finance')  return <Entypo        name="credit-card" size={size} color={color} />;
  if (category === 'Personal') return <Ionicons      name="person"      size={size} color={color} />;
  return                              <Entypo        name="key"         size={size} color={color} />;
}

export default function EntryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === 'new';

  const [entries, setEntries] = useState<Entry[]>([]);
  const [entry, setEntry] = useState<Entry | null>(null);
  const [editing, setEditing] = useState(isNew);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [category, setCategory] = useState('Work');
  const [showPass, setShowPass] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    loadEntries().then(all => {
      setEntries(all);
      if (!isNew) {
        const found = all.find(e => e.id === id);
        if (found) {
          setEntry(found); setName(found.name); setUrl(found.url);
          setUsername(found.username); setPassword(found.password); setCategory(found.category);
        }
      }
    });
  }, [id]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  }

  async function handleSave() {
    if (!name.trim() || !username.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Name, username, and password are required.');
      return;
    }
    const updated = isNew
      ? [...entries, { id: String(Date.now()), name: name.trim(), url: url.trim(), username: username.trim(), password, category, createdAt: Date.now() }]
      : entries.map(e => e.id === id ? { ...e, name: name.trim(), url: url.trim(), username: username.trim(), password, category } : e);
    await saveEntries(updated);
    router.back();
  }

  async function copy(val: string, label: string) {
    await Clipboard.setStringAsync(val);
    showToast(`${label} copied`);
  }

  const strength = passwordStrength(password);
  const cc = CAT_COLORS[category] || CAT_COLORS.Other;

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={s.nav}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
            <Ionicons name="chevron-back" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={s.navTitle}>{isNew ? 'New entry' : editing ? 'Edit entry' : entry?.name || ''}</Text>
          {!isNew && !editing && (
            <TouchableOpacity onPress={() => setEditing(true)} style={s.editBtn}>
              <Text style={s.editBtnText}>Edit</Text>
            </TouchableOpacity>
          )}
          {editing && (
            <TouchableOpacity onPress={handleSave} style={s.saveBtn}>
              <Text style={s.saveBtnText}>Save</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
          <View style={[s.banner, { backgroundColor: cc.bg }]}>
            <View style={s.bannerIcon}>
              <CatIcon category={category} size={28} color={cc.text} />
            </View>
            <View>
              <Text style={[s.bannerName, { color: cc.text }]}>{name || 'New entry'}</Text>
              <Text style={[s.bannerUrl, { color: cc.text }]}>{url || 'No URL'}</Text>
            </View>
          </View>

          <Field label="Site name" value={name} onChange={setName} editing={editing} placeholder="e.g. GitHub" />
          <Field label="URL" value={url} onChange={setUrl} editing={editing} placeholder="github.com" autoCapitalize="none" keyboardType="url" />
          <Field label="Username / Email" value={username} onChange={setUsername} editing={editing} placeholder="you@example.com" autoCapitalize="none"
            trailing={!editing && <TouchableOpacity onPress={() => copy(username, 'Username')}><Ionicons name="copy-outline" size={16} color={COLORS.textSec} /></TouchableOpacity>}
          />

          <View style={s.fieldWrap}>
            <Text style={s.fieldLabel}>Password</Text>
            <View style={s.row}>
              <TextInput style={[s.input, { flex: 1, fontFamily: 'Courier' }]} value={password} onChangeText={setPassword}
                editable={editing} secureTextEntry={!showPass} autoCapitalize="none"
                placeholder={editing ? 'Enter password' : ''} placeholderTextColor={COLORS.textTer} />
              <TouchableOpacity onPress={() => setShowPass(p => !p)} style={s.iconBtn}>
                <Ionicons name={showPass ? 'eye-off' : 'eye'} size={16} color={COLORS.textSec} />
              </TouchableOpacity>
              {!editing && (
                <TouchableOpacity onPress={() => copy(password, 'Password')} style={s.iconBtn}>
                  <Ionicons name="copy-outline" size={16} color={COLORS.textSec} />
                </TouchableOpacity>
              )}
            </View>
            {editing && (
              <View style={{ marginTop: 8, gap: 6 }}>
                <View style={s.row}>
                  <View style={s.strengthTrack}>
                    <View style={[s.strengthFill, { width: `${(strength.score / 5) * 100}%` as any, backgroundColor: strength.color }]} />
                  </View>
                  <Text style={[s.strengthLabel, { color: strength.color }]}>{strength.label || '—'}</Text>
                </View>
                <TouchableOpacity style={s.genBtn} onPress={() => setPassword(generatePassword())}>
                  <Ionicons name="refresh" size={13} color={COLORS.textSec} />
                  <Text style={s.genBtnText}>Generate password</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={s.fieldWrap}>
            <Text style={s.fieldLabel}>Category</Text>
            {editing ? (
              <View style={s.catGrid}>
                {CATEGORIES.map(cat => {
                  const c2 = CAT_COLORS[cat];
                  const active = category === cat;
                  return (
                    <TouchableOpacity key={cat} style={[s.catOption, active && { backgroundColor: c2.bg, borderColor: c2.bg }]} onPress={() => setCategory(cat)}>
                      <CatIcon category={cat} size={16} color={active ? c2.text : COLORS.textSec} />
                      <Text style={[s.catOptionText, active && { color: c2.text }]}>{cat}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              <View style={[s.catBadgeLg, { backgroundColor: cc.bg }]}>
                <CatIcon category={category} size={18} color={cc.text} />
                <Text style={[s.catBadgeLgText, { color: cc.text }]}>{category}</Text>
              </View>
            )}
          </View>
        </ScrollView>

        {toast.length > 0 && (
          <View style={s.toast}><Text style={s.toastText}>{toast}</Text></View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, value, onChange, editing, placeholder, autoCapitalize, keyboardType, trailing }: any) {
  return (
    <View style={s.fieldWrap}>
      <Text style={s.fieldLabel}>{label}</Text>
      <View style={s.row}>
        <TextInput style={[s.input, { flex: 1 }]} value={value} onChangeText={onChange} editable={editing}
          placeholder={editing ? placeholder : ''} placeholderTextColor={COLORS.textTer}
          autoCapitalize={autoCapitalize || 'sentences'} keyboardType={keyboardType || 'default'} />
        {trailing && <View style={s.iconBtn}>{trailing}</View>}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  nav: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderColor: COLORS.border },
  backBtn: { padding: 4, marginRight: 8 },
  navTitle: { flex: 1, fontSize: 16, fontWeight: '600', color: COLORS.text },
  editBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, borderWidth: 0.5, borderColor: COLORS.border },
  editBtnText: { fontSize: 13, color: COLORS.textSec },
  saveBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, backgroundColor: COLORS.text },
  saveBtnText: { fontSize: 13, color: COLORS.bg, fontWeight: '600' },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20, borderRadius: 16 },
  bannerIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(0,0,0,0.08)', alignItems: 'center', justifyContent: 'center' },
  bannerName: { fontSize: 18, fontWeight: '600' },
  bannerUrl: { fontSize: 12, marginTop: 2, opacity: 0.6 },
  fieldWrap: { gap: 8 },
  fieldLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textSec, letterSpacing: 0.08, textTransform: 'uppercase' },
  input: { backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: COLORS.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconBtn: { padding: 13, backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.border, borderRadius: 12 },
  strengthTrack: { flex: 1, height: 3, borderRadius: 2, backgroundColor: COLORS.surfaceHigh, overflow: 'hidden' },
  strengthFill: { height: 3, borderRadius: 2 },
  strengthLabel: { fontSize: 11, minWidth: 72, fontWeight: '500' },
  genBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 10, backgroundColor: COLORS.surface, borderRadius: 8, borderWidth: 0.5, borderColor: COLORS.border },
  genBtnText: { fontSize: 12, color: COLORS.textSec },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catOption: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.border },
  catOptionText: { fontSize: 13, color: COLORS.textSec, fontWeight: '500' },
  catBadgeLg: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  catBadgeLgText: { fontSize: 14, fontWeight: '600' },
  toast: { position: 'absolute', bottom: 32, alignSelf: 'center', backgroundColor: '#111', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 9, elevation: 6 },
  toastText: { fontSize: 13, fontWeight: '500', color: '#fff' },
});
