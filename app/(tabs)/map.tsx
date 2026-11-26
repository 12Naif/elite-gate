import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EventMap from '../../src/components/EventMap';
import { Loading, T } from '../../src/components/ui';
import { fetchEvents, useQuery } from '../../src/lib/data';
import { useI18n } from '../../src/lib/i18n';
import { useTheme } from '../../src/lib/theme';

export default function MapTab() {
  const { c } = useTheme(); const { t } = useI18n(); const ins = useSafeAreaInsets();
  const { data } = useQuery(fetchEvents);
  const upcoming = (data ?? []).filter(e => new Date(e.starts_at) > new Date());
  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <View style={{ paddingTop: ins.top + 12, paddingHorizontal: 20, paddingBottom: 12 }}><T size={24} w="bold">{t('map')}</T></View>
      {data ? <EventMap events={upcoming} /> : <Loading />}
    </View>
  );
}
