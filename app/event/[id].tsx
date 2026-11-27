import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Linking, Platform, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import EventMap from '../../src/components/EventMap';
import { Icon } from '../../src/components/Icon';
import { BottomBar, Button, Card, Chip, Divider, ErrorText, goBack, IconBox, Loading, Poster, RoundBtn, Row, T } from '../../src/components/ui';
import { CATS } from '../../src/lib/cats';
import { fetchEvent, minPrice, useQuery } from '../../src/lib/data';
import { fmtDate, fmtTime, sar, useI18n } from '../../src/lib/i18n';
import { useSaved } from '../../src/lib/saved';
import { useTheme } from '../../src/lib/theme';

export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme(); const { L, lang, rtl } = useI18n(); const ins = useSafeAreaInsets();
  const { isSaved, toggle } = useSaved();
  const { data: e, loading, error } = useQuery(() => fetchEvent(id!), [id]);
  if (loading) return <View style={{ flex: 1, backgroundColor: c.surface }}><Loading /></View>;
  if (error || !e) return <View style={{ flex: 1, padding: 40, backgroundColor: c.surface }}><ErrorText text={L('Couldn’t load this event.', 'تعذّر تحميل الفعالية.')} /></View>;
  const past = new Date(e.starts_at) < new Date();
  const cat = CATS.find(x => x.k === e.category);
  const n = e.stats?.review_count ?? 0;
  const saved = isSaved(e.id);
  const openDirections = () => {
    const q = `${e.lat},${e.lng}`;
    Linking.openURL(Platform.OS === 'ios' ? `http://maps.apple.com/?daddr=${q}` : `https://www.google.com/maps/dir/?api=1&destination=${q}`);
  };
  const share = async () => {
    const url = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.href : `elitegate://event/${e.id}`;
    const title = L(e.title_en, e.title_ar);
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && !(navigator as any).share) { await (navigator as any).clipboard?.writeText(url); return; }
      await Share.share({ message: `${title} — ${url}`, url, title });
    } catch {}
  };
  const tags = [L('Mobile ticket', 'تذكرة على الجوال'), L('Live QR entry', 'دخول بـ QR مباشر'),
    L(`Max ${e.max_per_user} per person`, `بحد أقصى ${e.max_per_user} للشخص`), L(`Resale capped +${e.resale_cap_pct}%`, `إعادة البيع بحد +${e.resale_cap_pct}%`)];

  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <Poster ev={e} height={360}>
          <Svg style={[StyleSheet.absoluteFill, { height: 140 }]} width="100%" height={140}>
            <Defs><LinearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#000" stopOpacity={0.35} /><Stop offset="1" stopColor="#000" stopOpacity={0} /></LinearGradient></Defs>
            <Rect width="100%" height="140" fill="url(#sh)" />
          </Svg>
        </Poster>
        <View style={{ marginTop: -30, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: c.surface, paddingHorizontal: 24, paddingTop: 24, gap: 20 }}>
          <View style={{ gap: 8 }}>
            <View style={{ alignSelf: rtl ? 'flex-end' : 'flex-start' }}><Chip active label={cat ? L(cat.en, cat.ar) : e.category} /></View>
            <T size={30} w="bold">{L(e.title_en, e.title_ar)}</T>
            <Pressable onPress={() => router.push(`/reviews/${e.id}`)}>
              <Row gap={6}>
                <Icon name="star" size={18} color={c.star} fill={c.star} />
                {n > 0 ? <>
                  <T size={15} w="bold">{Number(e.stats?.avg_rating).toFixed(1)}</T>
                  <T size={13} color={c.text2}>({n} {L('reviews', 'تقييم')})</T>
                </> : <T size={13} color={c.text2}>{L('No reviews yet', 'ما فيه تقييمات بعد')}</T>}
                <T size={13} w="medium" color={c.link}>· {L('See all', 'عرض الكل')}</T>
              </Row>
            </Pressable>
          </View>

          <Card radius={20} pad={0} style={{ paddingHorizontal: 16 }}>
            <Row gap={14} style={{ paddingVertical: 14 }}>
              <IconBox name="calendar" bg={c.tintBlue} color={c.link} radius={10} />
              <View style={{ flex: 1 }}><T size={17} w="medium">{fmtDate(e.starts_at, lang)}</T><T size={13} color={c.text2}>{fmtTime(e.starts_at, lang)}</T></View>
            </Row>
            <Divider />
            <Row gap={14} style={{ paddingVertical: 14 }}>
              <IconBox name="pin" bg={c.tintBlue} color={c.link} radius={10} />
              <View style={{ flex: 1 }}><T size={17} w="medium" numberOfLines={1}>{L(e.venue_en, e.venue_ar)}</T><T size={13} color={c.text2}>{L('Riyadh', 'الرياض')}</T></View>
              <Pressable onPress={openDirections}><T size={13} color={c.link}>{L('Directions', 'الاتجاهات')}</T></Pressable>
            </Row>
          </Card>

          <View style={{ gap: 8 }}>
            <T size={20} w="semibold">{L('About this event', 'عن الفعالية')}</T>
            <T size={15} color={c.text2}>{L(e.description_en, e.description_ar)}</T>
          </View>

          <View style={{ gap: 10 }}>
            <T size={20} w="semibold">{L('Good to know', 'معلومات مهمة')}</T>
            <Row gap={8} style={{ flexWrap: 'wrap' }}>{tags.map(x => <Chip key={x} label={x} />)}</Row>
          </View>

          <View style={{ borderRadius: 20, overflow: 'hidden', height: 160 }}><EventMap events={[e]} height={160} interactive={false} /></View>
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', top: ins.top + 12, left: 24, right: 24 }} pointerEvents="box-none">
        <Row justify="space-between">
          <RoundBtn icon="back" flip={rtl} onPress={goBack} />
          <Row gap={10}>
            <RoundBtn icon="share" onPress={share} />
            <RoundBtn icon="heart" onPress={() => toggle(e.id)} color={saved ? c.iconActive : c.text} fill={saved ? c.iconActive : 'none'} />
          </Row>
        </Row>
      </View>

      <BottomBar>
        {past ? (
          <Button style={{ flex: 1 }} label={L('Rate this event', 'قيّم الفعالية')} onPress={() => router.push(`/rate/${e.id}`)} />
        ) : <>
          <View style={{ flex: 1 }}>
            <T size={11} color={c.muted}>{L('Tickets from', 'التذاكر من')}</T>
            <T size={24} w="bold">{sar(minPrice(e), lang)}</T>
          </View>
          <Button style={{ width: 200 }} label={L('Get tickets', 'احجز تذكرتك')} onPress={() => router.push(`/select/${e.id}`)} />
        </>}
      </BottomBar>
    </View>
  );
}
