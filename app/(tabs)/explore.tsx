import React, { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EventMap from '../../src/components/EventMap';
import { Icon } from '../../src/components/Icon';
import { Chip, EventRowCard, HScroll, Loading, Row } from '../../src/components/ui';
import { fetchEvents, useQuery } from '../../src/lib/data';
import { fmtDate, useI18n } from '../../src/lib/i18n';
import { font, useTheme } from '../../src/lib/theme';

const FILTERS = [
  { k: 'near', en: 'Near me', ar: 'قريب مني' }, { k: 'tonight', en: 'Tonight', ar: 'الليلة' },
  { k: 'week', en: 'This week', ar: 'هالأسبوع' }, { k: 'music', en: 'Music', ar: 'موسيقى' }, { k: 'sports', en: 'Sports', ar: 'رياضة' },
  { k: 'shows', en: 'Shows', ar: 'عروض' }, { k: 'gaming', en: 'Gaming', ar: 'ألعاب' }, { k: 'camping', en: 'Camping', ar: 'تخييم' },
];

export default function Explore() {
  const { c } = useTheme(); const { L, lang, rtl } = useI18n(); const ins = useSafeAreaInsets();
  const { data } = useQuery(fetchEvents);
  const [q, setQ] = useState(''); const [f, setF] = useState('near'); const [sel, setSel] = useState<string | null>(null);
  const list = useMemo(() => {
    const now = Date.now(); const day = 864e5;
    return (data ?? []).filter(e => {
      const t = new Date(e.starts_at).getTime(); if (t < now) return false;
      if (f === 'tonight' && new Date(e.starts_at).toDateString() !== new Date().toDateString()) return false;
      if (f === 'week' && t - now > 7 * day) return false;
      if (!['near', 'tonight', 'week'].includes(f) && e.category !== f) return false;
      const s = q.trim().toLowerCase();
      return !s || [e.title_en, e.title_ar, e.venue_en, e.venue_ar].some(x => x?.toLowerCase().includes(s));
    });
  }, [data, f, q]);
  const current = list.find(e => e.id === sel) ?? list[0];

  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      {data ? <EventMap events={list} selected={current?.id} onSelect={setSel} /> : <Loading />}
      <View style={{ position: 'absolute', top: ins.top + 12, left: 0, right: 0, gap: 12 }} pointerEvents="box-none">
        <Row gap={10} style={{ marginHorizontal: 24, height: 52, borderRadius: 999, backgroundColor: c.card, paddingHorizontal: 16 }}>
          <Icon name="search" size={20} color={c.muted} />
          <TextInput value={q} onChangeText={setQ} placeholder={L('Search events near you', 'دوّر فعاليات قريبة منك')} placeholderTextColor={c.muted}
            style={[{ flex: 1, fontFamily: font.regular, fontSize: 15, color: c.text, textAlign: rtl ? 'right' : 'left', height: 50 }, { outlineStyle: 'none' } as any]} />
          <Icon name="filter" size={20} color={c.text} />
        </Row>
        <HScroll>{FILTERS.map(x => <Chip key={x.k} label={L(x.en, x.ar)} active={f === x.k} onPress={() => { setF(x.k); setSel(null); }} />)}</HScroll>
      </View>
      {current && (
        <View style={{ position: 'absolute', bottom: 20, left: 24, right: 24 }}>
          <EventRowCard e={current} meta={`${fmtDate(current.starts_at, lang)} · ${L(current.venue_en, current.venue_ar)}`} />
        </View>
      )}
    </View>
  );
}
