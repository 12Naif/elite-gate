import { router, useFocusEffect } from 'expo-router';
import React, { useCallback } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../src/components/Icon';
import { Avatar, Card, Divider, ListRow, Row, T } from '../../src/components/ui';
import { fetchMyTickets, groupBookings, unwrap, useQuery } from '../../src/lib/data';
import { sar, useI18n } from '../../src/lib/i18n';
import { useSaved } from '../../src/lib/saved';
import { useSession } from '../../src/lib/session';
import { supabase } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';

export default function Profile() {
  const { c } = useTheme(); const { L, lang } = useI18n(); const { profile, session, refreshProfile } = useSession(); const ins = useSafeAreaInsets();
  const { ids } = useSaved();
  const { data: tickets, reload } = useQuery(fetchMyTickets);
  const { data: sold, reload: reloadSold } = useQuery(() => unwrap<any[]>(supabase.from('resale_listings').select('id').eq('seller_id', session!.user.id).eq('status', 'sold')), [session?.user.id]);
  useFocusEffect(useCallback(() => { reload(); reloadSold(); refreshProfile(); }, [reload, reloadSold, refreshProfile]));
  const upcoming = groupBookings((tickets ?? []).filter(t => t.status === 'active' && new Date(t.events.starts_at) > new Date())).length;
  const listed = (tickets ?? []).filter(t => t.status === 'listed').length;

  const Stat = ({ n, label }: { n: number; label: string }) => (
    <Card style={{ flex: 1, paddingVertical: 14 }}><T size={24} w="bold">{n}</T><T size={13} color={c.text2}>{label}</T></Card>
  );
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.surface }} contentContainerStyle={{ paddingTop: ins.top + 12, paddingHorizontal: 24, paddingBottom: 40, gap: 16 }}>
      <T size={30} w="bold">{L('Profile', 'حسابي')}</T>
      <Card radius={20}>
        <Row gap={16}>
          <Avatar name={profile?.full_name} size={64} color={c.action} />
          <View style={{ flex: 1, gap: 2 }}>
            <T size={20} w="semibold" numberOfLines={1}>{profile?.full_name ?? ''}</T>
            <T size={13} color={c.text2} numberOfLines={1}>{session?.user.email}</T>
          </View>
          <Pressable onPress={() => router.push('/personal-info')}><T size={13} color={c.link}>{L('Edit', 'تعديل')}</T></Pressable>
        </Row>
      </Card>
      <Row gap={12}>
        <Stat n={upcoming} label={L('Upcoming', 'قادمة')} />
        <Stat n={ids.size} label={L('Saved', 'محفوظة')} />
        <Stat n={sold?.length ?? 0} label={L('Resold', 'مُعاد بيعها')} />
      </Row>
      <Card radius={20} pad={0} style={{ paddingHorizontal: 16 }}>
        <ListRow tint="blue" icon="ticket" title={L('My tickets', 'تذاكري')} sub={L('Bookings and passes', 'الحجوزات والتذاكر')} onPress={() => router.push('/tickets')} />
        <Divider />
        <ListRow tint="blue" icon="resell" title={L('Resale', 'إعادة البيع')} sub={listed ? L(`${listed} listed now`, `${listed} معروضة الحين`) : L('Resell tickets or buy from fans', 'أعد بيع تذاكرك أو اشترِ من غيرك')} onPress={() => router.push('/resale')} />
        <Divider />
        <ListRow tint="blue" icon="wallet" title={L('Wallet & payments', 'المحفظة والدفع')} sub={`${sar(profile?.wallet_balance ?? 0, lang)} · Apple Pay, mada, tabby`} onPress={() => router.push('/wallet')} />
        <Divider />
        <ListRow tint="blue" icon="chat" title={L('Chats', 'المحادثات')} sub={L('Groups and friends', 'القروبات والأخوياء')} onPress={() => router.push('/chats')} />
        <Divider />
        <ListRow tint="blue" icon="settings" title={L('Settings', 'الإعدادات')} sub={L('Language · العربية / English', 'اللغة · العربية / English')} onPress={() => router.push('/settings')} />
        <Divider />
        <ListRow tint="blue" icon="help" title={L('Help & support', 'المساعدة والدعم')} sub={L('FAQs and contact us', 'الأسئلة الشائعة وتواصل معنا')} onPress={() => router.push('/help')} />
      </Card>
      <Pressable onPress={() => supabase.auth.signOut()}>
        <Row gap={8}><Icon name="logout" size={20} color={c.link} /><T size={15} color={c.link}>{L('Log out', 'تسجيل الخروج')}</T></Row>
      </Pressable>
    </ScrollView>
  );
}
