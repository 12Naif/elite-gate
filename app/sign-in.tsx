import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Logo from '../src/components/Logo';
import { Button, Card, Chip, ErrorText, Input, Row, T } from '../src/components/ui';
import { useI18n } from '../src/lib/i18n';
import { isConfigured, supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

export default function SignIn() {
  const { c } = useTheme(); const { t, lang, setLang } = useI18n(); const ins = useSafeAreaInsets();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null); const [info, setInfo] = useState<string | null>(null);

  const mail = email.trim().toLowerCase();
  const valid = /^\S+@\S+\.\S+$/.test(mail) && pw.length >= 6 && (mode === 'in' || name.trim().length >= 2);

  const submit = async () => {
    setErr(null); setInfo(null); setBusy(true);
    if (mode === 'up') {
      const { data, error } = await supabase.auth.signUp({ email: mail, password: pw, options: { data: { full_name: name.trim() } } });
      if (error) setErr(error.message);
      else if (!data.session) { setInfo(t('checkInbox')); setMode('in'); }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: mail, password: pw });
      if (error) setErr(/confirm/i.test(error.message) ? t('notConfirmedErr') : /invalid/i.test(error.message) ? t('wrongLogin') : error.message);
    }
    setBusy(false);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.surface }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: ins.top + 32, gap: 16, maxWidth: 480, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        <Row justify="space-between">
          <Logo />
          <Row gap={6}><Chip label="EN" active={lang === 'en'} onPress={() => setLang('en')} /><Chip label="ع" active={lang === 'ar'} onPress={() => setLang('ar')} /></Row>
        </Row>
        <View style={{ height: 20 }} />
        <T size={28} w="bold">{mode === 'in' ? t('welcome') : t('signUp')}</T>
        <T color={c.text2}>{t('welcomeSub')}</T>
        {!isConfigured && <ErrorText text={t('notConfigured')} />}
        {info && <Card style={{ backgroundColor: c.successBg }}><T color={c.success}>{info}</T></Card>}
        {mode === 'up' && <Input label={t('fullName')} value={name} onChangeText={setName} />}
        <Input label={t('email')} value={email} onChangeText={setEmail} placeholder="name@example.com" keyboardType="email-address" />
        <Input label={t('password')} value={pw} onChangeText={setPw} placeholder={t('pwHint')} secure />
        <ErrorText text={err} />
        <Button label={mode === 'in' ? t('signIn') : t('signUp')} onPress={submit} loading={busy} disabled={!valid || !isConfigured} />
        <Button kind="ghost" label={mode === 'in' ? t('noAccount') : t('haveAccount')} onPress={() => { setMode(mode === 'in' ? 'up' : 'in'); setErr(null); }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
