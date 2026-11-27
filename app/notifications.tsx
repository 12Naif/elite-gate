import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { Card, Divider, Empty, IconBox, Loading, Row, Screen, T } from '../src/components/ui';
import { fetchMyTickets, groupBookings, unwrap, useQuery } from '../src/lib/data';
import { fmtDate, fmtTime, sar, useI18n } from '../src/lib/i18n';
import { supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';
import { IconName } from '../src/components/Icon';

// Built from your real data: upcoming bookings + latest wallet activity
export default function Notifications() {
  const { c } = useTheme(); const { L, lang } = useI18n();
  const { data } = useQuery(async () => {
    const [tk, tx] = await Promise.all([fetchMyTickets(), unwrap<any[]>(supabase.from('wallet_tx').select('*').order('created_at', { ascending: false }).limit(10))]);
    const items: { key: string; icon: IconName; tone: 'blue' | 'green' | 'pink'; title: string; sub: string; at: string; go?: string }[] = [];
    groupBookings(tk.filter(t => t.status === 'active' && new Date(t.events.starts_at) > new Date())).forEach(b => items.push({
      key: 'b' + b.key, icon: 'calendar', tone: 'blue', title: L(`${b.event.title_en} is coming up`, `${b.event.title_ar} قرّبت`),
      sub: `${fmtDate(b.event.starts_at, lang)} · ${fmtTime(b.event.starts_at, lang)} · ${L('Gate', 'بوابة')} ${b.tickets[0].ticket_types.gate}`, at: (b.tickets[0] as any).created_at ?? b.event.starts_at, go: `/ticket/${b.tickets[0].id}` }));
    tx.forEach(x => items.push({ key: x.id, icon: x.kind.startsWith('resale') ? 'resell' : 'wallet', tone: Number(x.amount) > 0 || x.kind.startsWith('resale') ? 'green' : 'pink',
      title: x.kind === 'resale_pending' ? L('Your ticket sold', 'انباعت تذكرتك') : x.kind === 'topup' ? L('Wallet topped up', 'تم شحن المحفظة') : x.kind === 'purchase' ? L('Booking paid', 'تم الدفع') : x.note,
      sub: [x.note, Number(x.amount) ? sar(Math.abs(Number(x.amount)), lang) : ''].filter(Boolean).join(' · '), at: x.created_at, go: '/wallet' }));
    return items.sort((a, b) => b.at.localeCompare(a.at));
  });
  const bg = { blue: [c.tintBlue, c.link], green: [c.successBg, c.success], pink: [c.tintPink, c.iconActive] } as const;
  return (
    <Screen title={L('Notifications', 'الإشعارات')}>
      {!data ? <Loading /> : !data.length ? <Empty icon="bell" text={L('You’re all caught up.', 'ما عندك إشعارات جديدة.')} /> : (
        <Card pad={0} style={{ paddingHorizontal: 16 }}>
          {data.map((n, i) => (
            <View key={n.key}>
              {i > 0 && <Divider />}
              <Card pad={0} style={{ paddingVertical: 12, backgroundColor: 'transparent' }} onPress={n.go ? () => router.push(n.go as any) : undefined}>
                <Row gap={14} align="flex-start">
                  <IconBox name={n.icon} bg={bg[n.tone][0]} color={bg[n.tone][1]} radius={10} />
                  <View style={{ flex: 1 }}><T size={15} w="medium">{n.title}</T><T size={13} color={c.text2}>{n.sub}</T></View>
                </Row>
              </Card>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
