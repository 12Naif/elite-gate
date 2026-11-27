import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../src/components/Icon';
import { Badge, Button, Card, Chip, Empty, Loading, PageTitle, Perforation, Poster, Row, T } from '../../src/components/ui';
import { Booking, fetchMyTickets, groupBookings, useQuery } from '../../src/lib/data';
import { fmtDate, fmtTime, useI18n } from '../../src/lib/i18n';
import { useTheme } from '../../src/lib/theme';

export default function Tickets() {
  const { c } = useTheme(); const { L, lang } = useI18n(); const ins = useSafeAreaInsets();
  const { data, loading, reload } = useQuery(fetchMyTickets);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  const [tab, setTab] = useState<'up' | 'past' | 'resale'>('up');
  const now = new Date();
  const all = data ?? [];
  const up = groupBookings(all.filter(t => t.status === 'active' && new Date(t.events.starts_at) >= now));
  const past = groupBookings(all.filter(t => t.status === 'used' || new Date(t.events.starts_at) < now));
  const resale = groupBookings(all.filter(t => t.status === 'listed'));
  const list = tab === 'up' ? up : tab === 'past' ? past : resale;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.surface }} contentContainerStyle={{ paddingTop: ins.top + 12, paddingHorizontal: 24, paddingBottom: 40, gap: 16 }}
      refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={reload} />}>
      <PageTitle title={L('My tickets', 'تذاكري')} />
      <Row gap={8}>
        <Chip label={`${L('Upcoming', 'القادمة')}${up.length ? ` · ${up.length}` : ''}`} active={tab === 'up'} onPress={() => setTab('up')} />
        <Chip label={L('Past', 'السابقة')} active={tab === 'past'} onPress={() => setTab('past')} />
        <Chip label={L('Resale', 'إعادة البيع')} active={tab === 'resale'} onPress={() => setTab('resale')} />
      </Row>
      {loading && !data ? <Loading /> : list.length === 0 ? (
        <Empty icon="ticket" text={tab === 'up' ? L('No upcoming tickets yet. Find an event you like.', 'ما عندك تذاكر قادمة. دوّر فعالية تعجبك.') : tab === 'past' ? L('Your past events will show here.', 'فعالياتك السابقة بتظهر هنا.') : L('Tickets you list for resale show here.', 'التذاكر اللي تعرضها لإعادة البيع تظهر هنا.')}
          action={tab === 'up' ? <Button label={L('Browse events', 'تصفّح الفعاليات')} onPress={() => router.push('/')} style={{ height: 44 }} /> : undefined} />
      ) : list.map(b => <BookingCard key={b.key} b={b} past={tab === 'past'} />)}
    </ScrollView>
  );

  function BookingCard({ b, past: isPast }: { b: Booking; past: boolean }) {
    const e = b.event; const n = b.tickets.length; const first = b.tickets[0];
    const status = first.status === 'listed' ? [L('Listed', 'معروضة'), 'blue'] : isPast ? [L('Attended', 'حضرت'), 'neutral'] : [L('Confirmed', 'مؤكدة'), 'success'];
    return (
      <Card radius={20} pad={14} style={{ gap: 12 }} onPress={() => router.push(`/ticket/${first.id}`)}>
        <Row gap={14} align="flex-start">
          <Poster ev={e} height={72} width={72} radius={10} />
          <View style={{ flex: 1, gap: 2 }}>
            <T size={17} w="medium" numberOfLines={1}>{L(e.title_en, e.title_ar)}</T>
            <T size={13} color={c.text2}>{fmtDate(e.starts_at, lang)} · {fmtTime(e.starts_at, lang)}</T>
            <T size={13} color={c.text2} numberOfLines={1}>{L(e.venue_en, e.venue_ar)}</T>
          </View>
          <Badge small label={status[0]} tone={status[1] as any} />
        </Row>
        <Perforation />
        <Row justify="space-between">
          <Row gap={6}><Icon name="ticket" size={18} color={c.muted} />
            <T size={13} color={c.text2}>{n} {n === 1 ? L('ticket', 'تذكرة') : L('tickets', 'تذاكر')} · {first.code}</T></Row>
          {isPast ? (
            <Pressable onPress={() => router.push(`/rate/${e.id}`)}><T size={13} color={c.link}>{L('Rate event', 'قيّم الفعالية')}</T></Pressable>
          ) : <T size={13} color={c.link}>{L('Show QR', 'اعرض QR')}</T>}
        </Row>
      </Card>
    );
  }
}
