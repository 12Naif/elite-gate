import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../src/components/Icon';
import { Rating } from '../../src/components/Rating';
import { Card, Chip, Empty, ErrorText, Loading, Pill, Poster, Row, T } from '../../src/components/ui';
import { EventRow, fetchEvents, minPrice, useQuery } from '../../src/lib/data';
import { fmtDate, fmtTime, sar, TKey, useI18n } from '../../src/lib/i18n';
import { useSession } from '../../src/lib/session';
import { useTheme } from '../../src/lib/theme';

const cats = ['all', 'music', 'sports', 'shows', 'gaming', 'camping', 'podcasts'] as const;

export default function Home() {
  const { c } = useTheme(); const { t, L, lang } = useI18n(); const { profile } = useSession(); const ins = useSafeAreaInsets();
  const { data, loading, error, reload } = useQuery(fetchEvents);
  const [cat, setCat] = useState<(typeof cats)[number]>('all');
  const upcoming = useMemo(() => (data ?? []).filter(e => new Date(e.starts_at) > new Date()), [data]);
  const list = cat === 'all' ? upcoming : upcoming.filter(e => e.category === cat);
  const featured = upcoming.slice(0, 4);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.surface }} contentContainerStyle={{ paddingTop: ins.top + 12, paddingBottom: 30, gap: 18 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}>
      <View style={{ paddingHorizontal: 20, gap: 2 }}>
        <Row justify="space-between">
          <Row gap={4}><Icon name="pin" size={16} color={c.secondary} /><T size={14} w="semibold">{L('Riyadh', 'الرياض')}</T></Row>
          <Pressable onPress={() => router.push('/market')}><Row gap={6}><Icon name="resell" size={18} color={c.link} /><T size={13} w="semibold" color={c.link}>{t('resaleMarket')}</T></Row></Pressable>
        </Row>
        <T size={14} color={c.text2} style={{ marginTop: 8 }}>{t('hi')} {profile?.full_name?.split(' ')[0] ?? ''}</T>
        <T size={24} w="bold">{t('whatThisWeekend')}</T>
      </View>

      <FlatList horizontal data={cats as unknown as string[]} keyExtractor={x => x} showsHorizontalScrollIndicator={false} inverted={lang === 'ar'}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        renderItem={({ item }) => <Chip label={t(item as TKey)} active={cat === item} onPress={() => setCat(item as any)} />} />

      {loading && !data ? <Loading /> : error ? <View style={{ padding: 20 }}><ErrorText text={t('generic_error')} /></View> : (
        <>
          {cat === 'all' && featured.length > 0 && (
            <FlatList horizontal data={featured} keyExtractor={e => e.id} showsHorizontalScrollIndicator={false} inverted={lang === 'ar'}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
              renderItem={({ item: e }) => (
                <Card pad={0} onPress={() => router.push(`/event/${e.id}`)} style={{ width: 300, overflow: 'hidden' }}>
                  <Poster ev={e} height={170} radius={0}>
                    <View style={{ position: 'absolute', top: 12, left: 12 }}><Pill tone="brand" label={`${t('from')} ${sar(minPrice(e), lang)}`} /></View>
                  </Poster>
                  <View style={{ padding: 14, gap: 4 }}>
                    <Row justify="space-between" gap={8}><T size={18} w="semibold" style={{ flex: 1 }} numberOfLines={1}>{L(e.title_en, e.title_ar)}</T><Rating ev={e} /></Row>
                    <Row gap={6}><Icon name="calendar" size={15} color={c.text2} /><T size={13} color={c.text2}>{fmtDate(e.starts_at, lang)} · {fmtTime(e.starts_at, lang)}</T></Row>
                    <Row gap={6}><Icon name="pin" size={15} color={c.text2} /><T size={13} color={c.text2}>{L(e.venue_en, e.venue_ar)}</T></Row>
                  </View>
                </Card>
              )} />
          )}
          <View style={{ paddingHorizontal: 20, gap: 12 }}>
            <T size={18} w="semibold">{t('upcoming')}</T>
            {list.length === 0 && <Empty text={t('noListings')} icon="calendar" />}
            {list.map(e => (
              <Card key={e.id} pad={12} onPress={() => router.push(`/event/${e.id}`)}>
                <Row gap={14}>
                  <View style={{ width: 72 }}><Poster ev={e} height={72} radius={10} /></View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Row justify="space-between" gap={6}><T size={16} w="semibold" style={{ flex: 1 }} numberOfLines={1}>{L(e.title_en, e.title_ar)}</T><Rating ev={e} /></Row>
                    <T size={13} color={c.text2}>{fmtDate(e.starts_at, lang)} · {L(e.venue_en, e.venue_ar)}</T>
                    <T size={14} w="semibold" color={c.price}>{t('from')} {sar(minPrice(e), lang)}</T>
                  </View>
                </Row>
              </Card>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}
