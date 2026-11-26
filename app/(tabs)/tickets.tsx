import { router, useFocusEffect } from 'expo-router';
import React, { useCallback } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Empty, Loading, Pill, Poster, Row, T, Button } from '../../src/components/ui';
import { fetchMyTickets, useQuery } from '../../src/lib/data';
import { fmtDate, useI18n } from '../../src/lib/i18n';
import { useTheme } from '../../src/lib/theme';

export default function Tickets() {
  const { c } = useTheme(); const { t, L, lang } = useI18n(); const ins = useSafeAreaInsets();
  const { data, loading, reload } = useQuery(fetchMyTickets);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.surface }} contentContainerStyle={{ paddingTop: ins.top + 12, padding: 20, gap: 12 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}>
      <T size={24} w="bold">{t('myTickets')}</T>
      <Button kind="outline" icon="resell" label={t('resaleMarket')} onPress={() => router.push('/market')} />
      {loading && !data ? <Loading /> : !data?.length ? <Empty text={t('noTickets')} /> : data.map(tk => (
        <Card key={tk.id} pad={12} onPress={() => router.push(`/ticket/${tk.id}`)}>
          <Row gap={14}>
            <View style={{ width: 64 }}><Poster ev={tk.events} height={64} radius={10} /></View>
            <View style={{ flex: 1, gap: 2 }}>
              <T size={16} w="semibold" numberOfLines={1}>{L(tk.events.title_en, tk.events.title_ar)}</T>
              <T size={13} color={c.text2}>{fmtDate(tk.events.starts_at, lang)} · {L(tk.ticket_types.name_en, tk.ticket_types.name_ar)}</T>
              <Pill label={tk.status === 'active' ? t('active') : tk.status === 'listed' ? t('listed') : t('used')}
                tone={tk.status === 'active' ? 'success' : tk.status === 'listed' ? 'brand' : 'neutral'} />
            </View>
          </Row>
        </Card>
      ))}
    </ScrollView>
  );
}
