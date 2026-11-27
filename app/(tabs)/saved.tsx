import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Chip, Empty, EventCardCompact, HScroll, IconBox, Loading, Row, T } from '../../src/components/ui';
import { fetchEvents, useQuery } from '../../src/lib/data';
import { useI18n } from '../../src/lib/i18n';
import { useSaved } from '../../src/lib/saved';
import { useTheme } from '../../src/lib/theme';
import { CATS } from '../../src/lib/cats';

export default function Saved() {
  const { c } = useTheme(); const { L } = useI18n(); const ins = useSafeAreaInsets();
  const { ids } = useSaved();
  const { data, loading } = useQuery(fetchEvents);
  const [cat, setCat] = useState('all');
  const saved = (data ?? []).filter(e => ids.has(e.id));
  const cats = CATS.filter(x => x.k === 'all' || saved.some(e => e.category === x.k));
  const list = cat === 'all' ? saved : saved.filter(e => e.category === cat);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.surface }} contentContainerStyle={{ paddingTop: ins.top + 12, paddingBottom: 40, gap: 16 }}>
      <Row justify="space-between" align="center" style={{ paddingHorizontal: 24 }}>
        <T size={30} w="bold">{L('Saved', 'المحفوظة')}</T>
        <T size={15} color={c.text2}>{saved.length} {L(saved.length === 1 ? 'event' : 'events', 'فعالية')}</T>
      </Row>
      {saved.length > 0 && <HScroll>{cats.map(x => <Chip key={x.k} label={L(x.en, x.ar)} active={cat === x.k} onPress={() => setCat(x.k)} />)}</HScroll>}
      <View style={{ paddingHorizontal: 24, gap: 16 }}>
        {loading && !data ? <Loading /> : saved.length === 0 ? (
          <Empty icon="heart" text={L('Tap the heart on any event to save it here.', 'اضغط القلب على أي فعالية عشان تنحفظ هنا.')}
            action={<Button label={L('Browse events', 'تصفّح الفعاليات')} onPress={() => router.push('/')} style={{ height: 44 }} />} />
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 20 }}>
            {list.map(e => <View key={e.id} style={{ width: '48%' }}><EventCardCompact e={e} width="100%" /></View>)}
          </View>
        )}
        <Card radius={20}>
          <Row gap={14} align="flex-start">
            <IconBox name="bell" bg={c.tintPink} color={c.iconActive} radius={10} />
            <View style={{ flex: 1, gap: 2 }}>
              <T size={17} w="medium">{L('Never miss a drop', 'لا تفوّتك أي فعالية')}</T>
              <T size={13} color={c.text2}>{L('Saved events stay here so you can book before they sell out.', 'الفعاليات المحفوظة تبقى هنا عشان تحجز قبل ما تخلص التذاكر.')}</T>
            </View>
          </Row>
        </Card>
      </View>
    </ScrollView>
  );
}
