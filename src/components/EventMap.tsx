// Native (iOS/Android): real map via react-native-maps (Apple Maps on iOS, Google Maps on Android)
import React from 'react';
import { Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { EventRow } from '../lib/data';
import { useI18n } from '../lib/i18n';

type Props = { events: EventRow[]; height?: number; selected?: string | null; onSelect?: (id: string) => void; interactive?: boolean };

export default function EventMap({ events, height, selected, onSelect, interactive = true }: Props) {
  const { lang } = useI18n();
  const one = events.length === 1 ? events[0] : null;
  return (
    <MapView style={{ flex: height ? undefined : 1, height }} scrollEnabled={interactive} zoomEnabled={interactive}
      initialRegion={one ? { latitude: one.lat, longitude: one.lng, latitudeDelta: 0.03, longitudeDelta: 0.03 }
        : { latitude: 24.75, longitude: 46.68, latitudeDelta: 0.35, longitudeDelta: 0.35 }}>
      {events.map(e => {
        const p = Math.min(...(e.ticket_types ?? []).map(t => Number(t.price))) || 0;
        const on = e.id === selected;
        return (
          <Marker key={e.id} coordinate={{ latitude: e.lat, longitude: e.lng }} onPress={() => onSelect?.(e.id)}>
            <View style={{ backgroundColor: on ? '#FF71C8' : '#fff', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 }}>
              <Text style={{ fontFamily: 'Cairo_600SemiBold', fontSize: 10, color: '#000' }}>{p} {lang === 'ar' ? 'ر.س' : 'SAR'}</Text>
            </View>
          </Marker>
        );
      })}
    </MapView>
  );
}
