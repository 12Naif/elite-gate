import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Linking, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EventMap from '../../src/components/EventMap';
import { Icon } from '../../src/components/Icon';
import { Rating } from '../../src/components/Rating';
import { Button, Card, Divider, ErrorText, IconBox, Loading, Pill, Poster, RoundBtn, Row, T } from '../../src/components/ui';
import { fetchEvent, minPrice, useQuery } from '../../src/lib/data';
import { fmtDate, fmtTime, sar, TKey, useI18n } from '../../src/lib/i18n';
import { useTheme } from '../../src/lib/theme';

export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme(); const { t, L, lang, rtl } = useI18n(); const ins = useSafeAreaInsets();
  const { data: e, loading, error } = useQuery(() => fetchEvent(id!), [id]);
  if (loading) return <View style={{ flex: 1, backgroundColor: c.surface }}><Loading /></View>;
  if (error || !e) return <View style={{ flex: 1, padding: 40, backgroundColor: c.surface }}><ErrorText text={t('generic_error')} /></View>;
  const past = new Date(e.starts_at) < new Date();
  const openDirections = () => {
    const q = `${e.lat},${e.lng}`;
    Linking.openURL(Platform.OS === 'ios' ? `http://maps.apple.com/?daddr=${q}` : `https://www.google.com/maps/dir/?api=1&destination=${q}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }}>
        <Poster ev={e} height={320} radius={0} />
        <View style={{ marginTop: -28, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: c.surface, padding: 20, gap: 16 }}>
          <View style={{ gap: 6 }}>
            <Pill label={t(e.category as TKey)} tone="neutral" />
            <T size={28} w="bold">{L(e.title_en, e.title_ar)}</T>
            <Pressable onPress={() => router.push(`/reviews/${e.id}`)}><Row gap={6}><Rating ev={e} /><T size={13} w="medium" color={c.link}>{t('reviews')}</T></Row></Pressable>
          </View>
          <Card>
            <Row gap={14}><IconBox name="calendar" color={c.link} />
              <View style={{ flex: 1 }}><T w="semibold">{fmtDate(e.starts_at, lang)}</T><T size={13} color={c.text2}>{fmtTime(e.starts_at, lang)}</T></View></Row>
            <View style={{ height: 12 }} /><Divider /><View style={{ height: 12 }} />
            <Row gap={14}><IconBox name="pin" color={c.link} />
              <View style={{ flex: 1 }}><T w="semibold">{L(e.venue_en, e.venue_ar)}</T><T size={13} color={c.text2}>{L('Riyadh', 'الرياض')}</T></View>
              <Pressable onPress={openDirections}><T size={13} w="semibold" color={c.link}>{t('directions')}</T></Pressable></Row>
          </Card>
          <View style={{ borderRadius: 14, overflow: 'hidden' }}><EventMap events={[e]} height={160} /></View>
          <View style={{ gap: 6 }}><T size={20} w="semibold">{t('aboutEvent')}</T><T color={c.text2}>{L(e.description_en, e.description_ar)}</T></View>
          <View style={{ gap: 10 }}>
            <T size={20} w="semibold">{t('chooseTicket')}</T>
            {e.ticket_types?.map(tt => {
              const left = tt.quantity - tt.sold;
              return (
                <Card key={tt.id} onPress={left > 0 && !past ? () => router.push(`/checkout/${tt.id}`) : undefined}>
                  <Row gap={12}>
                    <View style={{ flex: 1 }}>
                      <T w="semibold">{L(tt.name_en, tt.name_ar)}</T>
                      <T size={13} color={c.text2}>{t('gate')} {tt.gate} · {left > 0 ? `${left} ${t('left')}` : t('soldOut')}</T>
                    </View>
                    <T size={17} w="bold" color={c.price}>{sar(tt.price, lang)}</T>
                    {left > 0 && !past && <Icon name="next" size={20} color={c.muted} flip={rtl} />}
                  </Row>
                </Card>
              );
            })}
            {past && <Button kind="outline" label={t('rateEvent')} onPress={() => router.push(`/reviews/${e.id}?rate=1`)} />}
          </View>
        </View>
      </ScrollView>
      <View style={{ position: 'absolute', top: ins.top + 8, left: 20, right: 20 }}>
        <Row justify="space-between"><RoundBtn icon="back" flip={rtl} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} /></Row>
      </View>
      {!past && (
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: c.card, borderTopWidth: 1, borderColor: c.border, padding: 20, paddingBottom: ins.bottom + 16 }}>
          <Row gap={16}>
            <View><T size={11} color={c.muted}>{t('ticketsFrom')}</T><T size={22} w="bold">{sar(minPrice(e), lang)}</T></View>
            <Button style={{ flex: 1 }} label={t('getTickets')} onPress={() => e.ticket_types?.[0] && router.push(`/checkout/${e.ticket_types[0].id}`)} />
          </Row>
        </View>
      )}
    </View>
  );
}
