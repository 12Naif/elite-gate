import { router, useFocusEffect } from 'expo-router';
import React, { useCallback } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Divider, ListRow, Row, T } from '../../src/components/ui';
import { sar, useI18n } from '../../src/lib/i18n';
import { useSession } from '../../src/lib/session';
import { supabase } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';

export default function Profile() {
  const { c } = useTheme(); const { t, lang } = useI18n(); const { profile, refreshProfile } = useSession(); const ins = useSafeAreaInsets();
  useFocusEffect(useCallback(() => { refreshProfile(); }, [refreshProfile]));
  const staff = profile?.role === 'staff' || profile?.role === 'organizer';
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.surface }} contentContainerStyle={{ paddingTop: ins.top + 12, padding: 20, gap: 16 }}>
      <T size={28} w="bold">{t('profile')}</T>
      <Card><Row gap={16}>
        <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: c.action, alignItems: 'center', justifyContent: 'center' }}>
          <T size={24} w="bold" color="#fff">{(profile?.full_name?.[0] ?? '?').toUpperCase()}</T></View>
        <View style={{ flex: 1 }}><T size={19} w="semibold">{profile?.full_name}</T><T size={13} color={c.text2}>@{profile?.username}</T></View>
      </Row></Card>
      <Card pad={0} style={{ paddingHorizontal: 16 }}>
        <ListRow icon="wallet" title={t('wallet')} sub={sar(profile?.wallet_balance ?? 0, lang)} onPress={() => router.push('/wallet')} />
        <Divider /><ListRow icon="resell" title={t('resaleMarket')} onPress={() => router.push('/market')} />
        <Divider /><ListRow icon="settings" title={t('settings')} sub={`${t('language')} · ${t('darkMode')}`} onPress={() => router.push('/settings')} />
        {staff && <><Divider /><ListRow icon="scan" title={t('scanner')} onPress={() => router.push('/scanner')} /></>}
      </Card>
      <Card pad={0} style={{ paddingHorizontal: 16 }}>
        <ListRow icon="logout" title={t('signOut')} onPress={() => supabase.auth.signOut()} />
      </Card>
    </ScrollView>
  );
}
