import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Avatar, Badge, Button, Card, Chip, Empty, Note, Row, Screen, Stars, T } from '../../src/components/ui';
import { unwrap, useQuery } from '../../src/lib/data';
import { TKey, useI18n } from '../../src/lib/i18n';
import { supabase } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';

export default function Reviews() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const { c } = useTheme(); const { t, L, lang } = useI18n();
  const { data: reviews } = useQuery(() => unwrap<any[]>(supabase.from('reviews').select('*, profiles(full_name)').eq('event_id', eventId!).order('created_at', { ascending: false })), [eventId]);
  const [f, setF] = useState<'recent' | '5'>('recent');
  const all = reviews ?? []; const n = all.length;
  const avg = n ? all.reduce((a, r) => a + r.rating, 0) / n : 0;
  const dist = [5, 4, 3, 2, 1].map(s => [s, n ? all.filter(r => r.rating === s).length / n : 0] as const);
  const list = f === '5' ? all.filter(r => r.rating === 5) : all;
  const ago = (iso: string) => {
    const d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
    return d <= 0 ? L('Today', 'اليوم') : d === 1 ? L('Yesterday', 'أمس') : L(`${d} days ago`, `قبل ${d} أيام`);
  };
  return (
    <Screen title={L('Reviews', 'التقييمات')}>
      <Card><Row gap={20}>
        <View style={{ gap: 2 }}>
          <T size={40} w="bold">{n ? avg.toFixed(1) : '–'}</T>
          <Stars value={Math.round(avg)} size={14} />
          <T size={12} color={c.text2}>{n} {L('reviews', 'تقييم')}</T>
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          {dist.map(([s, p]) => (
            <Row key={s} gap={8}>
              <T size={12} w="medium" color={c.text2}>{s}</T>
              <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: c.surface, overflow: 'hidden' }}>
                <View style={{ width: `${Math.round(p * 100)}%`, height: 6, borderRadius: 3, backgroundColor: c.star, alignSelf: lang === 'ar' ? 'flex-end' : 'flex-start' }} />
              </View>
            </Row>
          ))}
        </View>
      </Row></Card>
      <Note icon="verified" text={L('Only people whose ticket was scanned at the gate can leave a review.', 'التقييم فقط للي انمسحت تذكرتهم عند البوابة.')} />
      <Row gap={8}>
        <Chip label={L('Most recent', 'الأحدث')} active={f === 'recent'} onPress={() => setF('recent')} />
        <Chip label="5 ★" active={f === '5'} onPress={() => setF('5')} />
      </Row>
      {!list.length ? <Empty text={L('No reviews yet.', 'ما فيه تقييمات بعد.')} icon="star" /> : list.map(r => (
        <Card key={r.id} style={{ gap: 10 }}>
          <Row gap={10}>
            <Avatar name={r.profiles?.full_name} size={36} />
            <View style={{ flex: 1 }}><T size={15} w="semibold">{r.profiles?.full_name}</T><T size={12} color={c.muted}>{ago(r.created_at)}</T></View>
            <Badge label={L('Attended', 'حضر')} tone="success" icon="check" />
          </Row>
          <Stars value={r.rating} size={16} />
          {!!r.body && <T size={15}>{r.body}</T>}
          {r.tags?.length > 0 && <Row gap={6} style={{ flexWrap: 'wrap' }}>{r.tags.map((k: string) => <Badge key={k} label={t(k as TKey)} />)}</Row>}
        </Card>
      ))}
      <Button kind="outline" label={L('Rate this event', 'قيّم الفعالية')} onPress={() => router.push(`/rate/${eventId}`)} />
    </Screen>
  );
}
