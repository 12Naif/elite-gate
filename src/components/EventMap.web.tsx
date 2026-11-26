// Web: real OpenStreetMap via Leaflet inside an iframe (no API key needed)
import { router } from 'expo-router';
import React, { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { EventRow } from '../lib/data';
import { useI18n } from '../lib/i18n';

export default function EventMap({ events, height }: { events: EventRow[]; height?: number }) {
  const { L } = useI18n();
  const html = useMemo(() => {
    const pts = events.map(e => ({ id: e.id, lat: e.lat, lng: e.lng, c: e.color, t: L(e.title_en, e.title_ar), v: L(e.venue_en, e.venue_ar) }));
    return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#m{height:100%;margin:0;font-family:system-ui}.p{font:600 13px system-ui;cursor:pointer}</style></head>
<body><div id="m"></div><script>
var pts=${JSON.stringify(pts)};
var m=L.map('m',{zoomControl:true}).setView([24.80,46.68],11);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(m);
var b=[];pts.forEach(function(p){var mk=L.circleMarker([p.lat,p.lng],{radius:10,color:'#fff',weight:3,fillColor:p.c,fillOpacity:1}).addTo(m);
mk.bindPopup('<div class="p" onclick="parent.postMessage({eg:\\''+p.id+'\\'},\\'*\\')">'+p.t+'<br><span style="font-weight:400;color:#666">'+p.v+'</span><br><u>→</u></div>');b.push([p.lat,p.lng]);});
if(b.length>1)m.fitBounds(b,{padding:[40,40]});
</script></body></html>`;
  }, [events, L]);
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.data?.eg) router.push(`/event/${e.data.eg}`); };
    window.addEventListener('message', on); return () => window.removeEventListener('message', on);
  }, []);
  return (
    <View style={{ flex: height ? undefined : 1, height }}>
      {/* @ts-ignore web-only element */}
      <iframe srcDoc={html} style={{ border: 0, width: '100%', height: '100%' }} title="map" />
    </View>
  );
}
