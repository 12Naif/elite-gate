import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Switch, View } from 'react-native';
import { Button, Card, Chip, Divider, ErrorText, Input, ListRow, Row, Screen, T } from '../src/components/ui';
import { rpc } from '../src/lib/data';
import { useI18n } from '../src/lib/i18n';
import { useSession } from '../src/lib/session';
import { supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

export default function Settings() {
  const { c, mode, setMode } = useTheme(); const { t, lang, setLang } = useI18n(); const { profile, refreshProfile } = useSession();
  const [name, setName] = useState(profile?.full_name ?? ''); const [user, setUser] = useState(profile?.username ?? '');
  const [msg, setMsg] = useState<string | null>(null); const [err, setErr] = useState<string | null>(null);
  useEffect(() => { setName(profile?.full_name ?? ''); setUser(profile?.username ?? ''); }, [profile?.id]);

  const save = async () => {
    setErr(null); setMsg(null);
    const { error } = await supabase.from('profiles').update({ full_name: name.trim(), username: user.trim().toLowerCase().replace(/[^a-z0-9_]/g, '') }).eq('id', profile!.id);
    if (error) setErr(error.code === '23505' ? (lang === 'ar' ? 'اسم المستخدم مأخوذ.' : 'Username is taken.') : t('generic_error')); else { setMsg(t('saved')); refreshProfile(); }
  };
  const chooseLang = (l: 'en' | 'ar') => { setLang(l); if (profile) supabase.from('profiles').update({ lang: l }).eq('id', profile.id); };

  return (
    <Screen title={t('settings')}>
      <Card style={{ gap: 12 }}>
        <Input label={t('fullName')} value={name} onChangeText={setName} />
        <Input label={t('username')} value={user} onChangeText={setUser} />
        <ErrorText text={err} />{msg && <T size={13} color={c.success}>{msg}</T>}
        <Button label={t('save')} onPress={save} />
      </Card>
      <Card style={{ gap: 12 }}>
        <T w="semibold">{t('language')}</T>
        <Row gap={8}><Chip label="العربية" active={lang === 'ar'} onPress={() => chooseLang('ar')} /><Chip label="English" active={lang === 'en'} onPress={() => chooseLang('en')} /></Row>
        <Divider />
        <T w="semibold">{t('darkMode')}</T>
        <Row gap={8}>{(['system', 'light', 'dark'] as const).map(m => <Chip key={m} label={t(m)} active={mode === m} onPress={() => setMode(m)} />)}</Row>
      </Card>
      <Card pad={0} style={{ paddingHorizontal: 16 }}>
        <ListRow icon="scan" title={t('staffMode')} right={<Switch value={profile?.role === 'staff'} onValueChange={async () => { await rpc('demo_toggle_staff'); refreshProfile(); }} />} />
      </Card>
      <Card pad={0} style={{ paddingHorizontal: 16 }}>
        <ListRow icon="trash" danger title={t('deleteAccount')} onPress={() => router.push('/delete-account')} />
      </Card>
      <View style={{ height: 20 }} />
    </Screen>
  );
}
