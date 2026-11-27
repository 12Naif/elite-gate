import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import Logo from '../src/components/Logo';
import { Button, ErrorText, Input, Row, T } from '../src/components/ui';
import { useI18n } from '../src/lib/i18n';
import { isConfigured, supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

const AppleLogo = () => <Svg width={20} height={20} viewBox="0 0 24 24"><Path fill="#fff" d="M16.37 12.76c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.9 1.15 9.15.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.38-.91-2.4-3.67ZM14.1 6.01c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.09 1.76-.96 2.8 1.02.08 2.05-.52 2.68-1.28Z" /></Svg>;
const GoogleLogo = () => (
  <Svg width={20} height={20} viewBox="0 0 48 48">
    <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </Svg>
);

export default function SignIn() {
  const { c } = useTheme(); const { t, L, lang, setLang } = useI18n(); const ins = useSafeAreaInsets();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null); const [info, setInfo] = useState<string | null>(null);
  const mail = email.trim().toLowerCase();
  const valid = /^\S+@\S+\.\S+$/.test(mail) && pw.length >= 6 && (mode === 'in' || name.trim().length >= 2);
  const redirect = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin + '/elite-gate/' : undefined;

  const submit = async () => {
    setErr(null); setInfo(null); setBusy(true);
    if (mode === 'up') {
      const { data, error } = await supabase.auth.signUp({ email: mail, password: pw, options: { data: { full_name: name.trim() }, emailRedirectTo: redirect } });
      if (error) setErr(error.message);
      else if (!data.session) { setInfo(t('checkInbox')); setMode('in'); }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: mail, password: pw });
      if (error) setErr(/confirm/i.test(error.message) ? t('notConfirmedErr') : /invalid/i.test(error.message) ? t('wrongLogin') : error.message);
    }
    setBusy(false);
  };
  const forgot = async () => {
    setErr(null); setInfo(null);
    if (!/^\S+@\S+\.\S+$/.test(mail)) { setErr(L('Type your email first, then tap “Forgot password?”.', 'اكتب إيميلك أول، ثم اضغط «نسيت كلمة المرور؟».')); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(mail, { redirectTo: redirect });
    error ? setErr(error.message) : setInfo(L('We sent a password reset link to your email.', 'أرسلنا رابط إعادة تعيين كلمة المرور لإيميلك.'));
  };
  const oauth = async (provider: 'apple' | 'google') => {
    setErr(null);
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: redirect } });
    if (error) setErr(/not enabled|unsupported/i.test(error.message)
      ? L(`${provider === 'apple' ? 'Apple' : 'Google'} sign-in isn’t switched on yet. Use email for now.`, `الدخول بـ ${provider === 'apple' ? 'Apple' : 'Google'} غير مفعّل حاليًا. استخدم الإيميل.`)
      : error.message);
  };
  const Social = ({ dark, label, logo, onPress }: { dark?: boolean; label: string; logo: React.ReactNode; onPress: () => void }) => (
    <Pressable onPress={onPress} style={({ pressed }) => ({ height: 56, borderRadius: 999, backgroundColor: dark ? '#000' : '#fff', borderWidth: dark ? 0 : 1, borderColor: '#747775', opacity: pressed ? 0.85 : 1, justifyContent: 'center' })}>
      <Row gap={10} justify="center">{logo}<T size={15} w="semibold" color={dark ? '#fff' : '#1F1F1F'}>{label}</T></Row>
    </Pressable>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.surface }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: ins.top + 24, paddingBottom: ins.bottom + 32, gap: 16, maxWidth: 480, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        <Row justify="space-between">
          <Logo />
          <Pressable onPress={() => setLang(lang === 'ar' ? 'en' : 'ar')} style={{ paddingHorizontal: 12, height: 36, borderRadius: 999, borderWidth: 1, borderColor: c.border, justifyContent: 'center', backgroundColor: c.card }}>
            <T size={13} w="medium">{lang === 'ar' ? 'English' : 'العربية'}</T></Pressable>
        </Row>
        <View style={{ height: 8 }} />
        <T size={30} w="bold">{mode === 'in' ? L('Welcome back', 'هلا والله') : L('Create account', 'إنشاء حساب')}</T>
        <T size={15} color={c.text2}>{L('Sign in to book events and manage your tickets.', 'سجّل دخولك عشان تحجز الفعاليات وتدير تذاكرك.')}</T>
        {!isConfigured && <ErrorText text={t('notConfigured')} />}
        {info && <View style={{ backgroundColor: c.successBg, borderRadius: 12, padding: 12 }}><T size={13} color={c.success}>{info}</T></View>}
        {mode === 'up' && <Input label={L('Full name', 'الاسم الكامل')} icon="user" value={name} onChangeText={setName} placeholder={L('Your name', 'اسمك')} />}
        <Input label={L('Email', 'الإيميل')} icon="mail" value={email} onChangeText={setEmail} placeholder="name@example.com" keyboardType="email-address" />
        <Input label={L('Password', 'كلمة المرور')} icon="lock" value={pw} onChangeText={setPw} placeholder={t('pwHint')} secure onSubmit={valid ? submit : undefined} />
        {mode === 'in' && <Pressable onPress={forgot} style={{ alignSelf: lang === 'ar' ? 'flex-start' : 'flex-end' }}><T size={13} color={c.link}>{L('Forgot password?', 'نسيت كلمة المرور؟')}</T></Pressable>}
        <ErrorText text={err} />
        <Button label={mode === 'in' ? L('Sign in', 'تسجيل الدخول') : L('Create account', 'إنشاء حساب')} onPress={submit} loading={busy} disabled={!valid || !isConfigured} />
        <Row gap={12}><View style={{ flex: 1, height: 1, backgroundColor: c.border }} /><T size={13} color={c.muted}>{L('or', 'أو')}</T><View style={{ flex: 1, height: 1, backgroundColor: c.border }} /></Row>
        <Social dark label={L('Continue with Apple', 'المتابعة مع Apple')} logo={<AppleLogo />} onPress={() => oauth('apple')} />
        <Social label={L('Continue with Google', 'المتابعة مع Google')} logo={<GoogleLogo />} onPress={() => oauth('google')} />
        <View style={{ height: 24 }} />
        <Row gap={4} justify="center">
          <T size={15} color={c.text2}>{mode === 'in' ? L('New to Elite Gate?', 'جديد في إيليت قيت؟') : L('Already have an account?', 'عندك حساب؟')}</T>
          <Pressable onPress={() => { setMode(mode === 'in' ? 'up' : 'in'); setErr(null); }}><T size={15} color={c.link}>{mode === 'in' ? L('Create account', 'أنشئ حساب') : L('Sign in', 'سجّل دخولك')}</T></Pressable>
        </Row>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
