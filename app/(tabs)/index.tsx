import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../src/components/Icon';
import {
  Chip, Empty, ErrorText, EventCardCompact, EventCardLarge, EventRowCard, HScroll, Loading, RoundBtn, Row, SectionHeader, T,
} from '../../src/components/ui';
import { EventRow, fetchEvents, useQuery } from '../../src/lib/data';
import { useI18n } from '../../src/lib/i18n';
import { useSaved } from '../../src/lib/saved';
import { useSession } from '../../src/lib/session';
import { useTheme } from '../../src/lib/theme';
import { CATS } from '../../src/lib/cats';


const SECTION: Record<string, [string, string]> = {
  music: ['Music near you', 'موسيقى قريبة منك'], sports: ['Sports', 'رياضة'], shows: ['Shows', 'عروض'], gaming: ['Gaming', 'ألعاب'],
  camping: ['Camping', 'تخييم'], podcasts: ['Podcasts', 'بودكاست'], kids: ['Kids', 'أطفال'], events: ['Events', 'فعاليات'],
};

export default function Home() {
  const { c } = useTheme(); const { L } = useI18n(); const { profile } = useSession(); const ins = useSafeAreaInsets();
  const { isSaved, toggle } = useSaved();
  const { data, loading, error, reload } = useQuery(fetchEvents);
  const [cat, setCat] = useState('all');
  const upcoming = useMemo(() => (data ?? []).filter(e => new Date(e.starts_at) > new Date()), [data]);
  const featured = upcoming.slice(0, 4);
  const trending = [...upcoming].sort((a, b) => (b.stats?.review_count ?? 0) - (a.stats?.review_count ?? 0)).slice(0, 3);
  const byCat = (k: string) => upcoming.filter(e => e.category === k);
  const first = profile?.full_name?.split(' ')[0];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.surface }} contentContainerStyle={{ paddingTop: ins.top + 12, paddingBottom: 40, gap: 28 }}
      refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={reload} />}>
      {/* Header */}
      <Row justify="space-between" style={{ paddingHorizontal: 24, height: 44 }}>
        <View style={{ gap: 2 }}>
          <T size={11} color={c.muted}>{L('Your location', 'موقعك')}</T>
          <Row gap={4}><Icon name="pin" size={18} color={c.iconActive} /><T size={17} w="medium">{L('Riyadh', 'الرياض')}</T><Icon name="down" size={18} color={c.text} /></Row>
        </View>
        <Row gap={10}>
          <RoundBtn icon="search" onPress={() => router.push('/explore')} />
          <RoundBtn icon="bell" onPress={() => router.push('/notifications')} />
        </Row>
      </Row>

      {/* Greeting */}
      <View style={{ paddingHorizontal: 24, gap: 4 }}>
        <T size={15} color={c.text2}>{L('Hi', 'هلا')} {first ? `${first},` : ''}</T>
        <T size={24} w="bold">{L('What are we doing this weekend?', 'وش نسوي هالويكند؟')}</T>
      </View>

      <HScroll>{CATS.map(x => <Chip key={x.k} label={L(x.en, x.ar)} active={cat === x.k} onPress={() => setCat(x.k)} />)}</HScroll>

      {loading && !data ? <Loading /> : error ? <View style={{ paddingHorizontal: 24 }}><ErrorText text={L('Couldn’t load events. Pull to retry.', 'تعذّر تحميل الفعاليات. اسحب للتحديث.')} /></View> : cat !== 'all' ? (
        <View style={{ paddingHorizontal: 24, gap: 10 }}>
          {byCat(cat).length === 0 ? <Empty icon="calendar" text={L('No upcoming events in this category yet.', 'ما فيه فعاليات قادمة في هذا التصنيف حاليًا.')} />
            : byCat(cat).map(e => <EventRowCard key={e.id} e={e} />)}
        </View>
      ) : (
        <>
          {featured.length > 0 && <View style={{ gap: 28 }}>
            <SectionHeader title={L('Featured for you', 'مختارة لك')} onAll={() => router.push('/explore')} />
            <HScroll gap={12}>{featured.map(e => <EventCardLarge key={e.id} e={e} saved={isSaved(e.id)} onSave={() => toggle(e.id)} />)}</HScroll>
          </View>}

          {trending.length > 0 && <View style={{ gap: 28 }}>
            <SectionHeader title={L('Trending this week', 'الأكثر رواجًا هالأسبوع')} onAll={() => router.push('/explore')} />
            <View style={{ paddingHorizontal: 24, gap: 10 }}>{trending.map(e => <EventRowCard key={e.id} e={e} />)}</View>
          </View>}

          {Object.keys(SECTION).filter(k => byCat(k).length > 0).map(k => (
            <View key={k} style={{ gap: 28 }}>
              <SectionHeader title={L(SECTION[k][0], SECTION[k][1])} onAll={() => setCat(k)} />
              <HScroll gap={12}>{byCat(k).map((e: EventRow) => <EventCardCompact key={e.id} e={e} />)}</HScroll>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}
