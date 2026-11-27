import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../src/components/Icon';
import { Button, EventRowCard, T } from '../src/components/ui';
import { fetchEvent, useQuery } from '../src/lib/data';
import { fmtDate, fmtTime, useI18n } from '../src/lib/i18n';
import { useTheme } from '../src/lib/theme';

export default function Confirmed() {
  const { event, label } = useLocalSearchParams<{ event?: string; label?: string }>();
  const { c } = useTheme(); const { L, lang } = useI18n(); const ins = useSafeAreaInsets();
  const { data: e } = useQuery(() => (event ? fetchEvent(event) : Promise.resolve(null)), [event]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.surface }} contentContainerStyle={{ flexGrow: 1, paddingTop: ins.top + 100, paddingHorizontal: 24, paddingBottom: ins.bottom + 32, gap: 20 }}>
      <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: c.successBg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="check" size={44} color={c.success} /></View>
      <T size={30} w="bold">{L('You’re going!', 'حجزك تم!')}</T>
      <T size={15} color={c.text2}>{L('Your tickets are ready in the Tickets tab. Show the live QR at the gate — screenshots won’t work.', 'تذاكرك جاهزة في تبويب التذاكر. اعرض الـ QR المباشر عند البوابة — لقطات الشاشة ما تنفع.')}</T>
      {e && <EventRowCard e={e} meta={`${fmtDate(e.starts_at, lang)} · ${fmtTime(e.starts_at, lang)}`} accent={label} />}
      <View style={{ flex: 1, minHeight: 40 }} />
      <Button label={L('View my tickets', 'عرض تذاكري')} onPress={() => router.replace('/tickets')} />
      <Button kind="ghost" label={L('Back to home', 'رجوع للرئيسية')} onPress={() => router.replace('/')} />
    </ScrollView>
  );
}
