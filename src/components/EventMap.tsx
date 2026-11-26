// Native (iOS/Android): real map via react-native-maps (Apple Maps on iOS, Google Maps on Android)
import { router } from 'expo-router';
import React from 'react';
import MapView, { Marker } from 'react-native-maps';
import { EventRow } from '../lib/data';
import { useI18n } from '../lib/i18n';

export default function EventMap({ events, height }: { events: EventRow[]; height?: number }) {
  const { L } = useI18n();
  return (
    <MapView style={{ flex: height ? undefined : 1, height }}
      initialRegion={{ latitude: 24.80, longitude: 46.68, latitudeDelta: 0.35, longitudeDelta: 0.35 }}>
      {events.map(e => (
        <Marker key={e.id} coordinate={{ latitude: e.lat, longitude: e.lng }} pinColor={e.color}
          title={L(e.title_en, e.title_ar)} description={L(e.venue_en, e.venue_ar)}
          onCalloutPress={() => router.push(`/event/${e.id}`)} />
      ))}
    </MapView>
  );
}
