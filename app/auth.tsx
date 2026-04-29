import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../store/theme';
import { saveUser } from '../store/vault';

export default function AuthScreen() {
  const router = useRouter();
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  async function handleAuth() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    const displayName = isSignup ? (name.trim() || email.split('@')[0]) : email.split('@')[0];
    await saveUser(email.trim(), displayName);
    router.replace('/vault');
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          <View style={s.logoWrap}>
            <View style={s.logoBox}>
              <Ionicons name="lock-closed" size={28} color="#fff" />
            </View>
            <Text style={s.appName}>SquareKey</Text>
          </View>
          <Text style={s.title}>{isSignup ? 'Create account' : 'Welcome back'}</Text>
          <Text style={s.sub}>{isSignup ? 'Set up your secure vault' : 'Unlock your vault'}</Text>
          <View style={s.form}>
            {isSignup && (
              <View style={s.inputWrap}>
                <Text style={s.label}>Name</Text>
                <TextInput style={s.input} placeholder="Your name" placeholderTextColor={COLORS.textTer} value={name} onChangeText={setName} autoCapitalize="words" />
              </View>
            )}
            <View style={s.inputWrap}>
              <Text style={s.label}>Email</Text>
              <TextInput style={s.input} placeholder="you@example.com" placeholderTextColor={COLORS.textTer} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            </View>
            <View style={s.inputWrap}>
              <Text style={s.label}>Master password</Text>
              <View>
                <TextInput style={s.input} placeholder="••••••••" placeholderTextColor={COLORS.textTer} value={password} onChangeText={setPassword} secureTextEntry={!showPass} autoCapitalize="none" />
                <TouchableOpacity onPress={() => setShowPass(p => !p)} style={s.eyeBtn}>
                  <Ionicons name={showPass ? 'eye-off' : 'eye'} size={18} color={COLORS.textSec} />
                </TouchableOpacity>
              </View>
            </View>
            <TouchableOpacity style={s.btn} onPress={handleAuth} activeOpacity={0.85}>
              <Text style={s.btnText}>{isSignup ? 'Create vault' : 'Unlock vault'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setIsSignup(p => !p)} style={s.switchRow}>
              <Text style={s.switchText}>
                {isSignup ? 'Already have an account? ' : "Don't have an account? "}
                <Text style={s.switchLink}>{isSignup ? 'Sign in' : 'Create one'}</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 28 },
  logoWrap: { alignItems: 'center', marginBottom: 40 },
  logoBox: { width: 64, height: 64, borderRadius: 18, backgroundColor: COLORS.text, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  appName: { fontSize: 22, fontWeight: '600', color: COLORS.text, letterSpacing: 0.5 },
  title: { fontSize: 26, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  sub: { fontSize: 14, color: COLORS.textSec, marginBottom: 32 },
  form: { gap: 16 },
  inputWrap: { gap: 6 },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.textSec, letterSpacing: 0.08, textTransform: 'uppercase' },
  input: { backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.border, borderRadius: 12, padding: 14, fontSize: 15, color: COLORS.text },
  eyeBtn: { position: 'absolute', right: 14, top: 0, bottom: 0, justifyContent: 'center' },
  btn: { backgroundColor: COLORS.text, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  btnText: { fontSize: 15, fontWeight: '600', color: COLORS.bg },
  switchRow: { alignItems: 'center', marginTop: 4 },
  switchText: { fontSize: 13, color: COLORS.textSec },
  switchLink: { color: COLORS.text, fontWeight: '500' },
});
