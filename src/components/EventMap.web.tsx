// Web: real OpenStreetMap (CARTO light tiles) via Leaflet inside an iframe — no API key needed
import React, { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { EventRow } from '../lib/data';
import { useI18n } from '../lib/i18n';

type Props = { events: EventRow[]; height?: number; selected?: string | null; onSelect?: (id: string) => void; interactive?: boolean };

export default function EventMap({ events, height, selected, onSelect, interactive = true }: Props) {
  const { lang } = useI18n();
  const ref = useRef<HTMLIFrameElement>(null);
  const html = useMemo(() => {
    const pts = events.map(e => ({ id: e.id, lat: e.lat, lng: e.lng,
      p: (Math.min(...(e.ticket_types ?? []).map(t => Number(t.price))) || 0) + (lang === 'ar' ? ' ر.س' : ' SAR') }));
    return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#m{height:100%;margin:0;background:#EFF1F2}
.pin{background:#fff;color:#000;font:600 11px/14px system-ui,sans-serif;padding:6px 10px;border-radius:999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translate(-50%,-50%);display:inline-block;cursor:pointer}
.pin.on{background:#FF71C8}.leaflet-div-icon{background:none;border:0}</style></head>
<body><div id="m"></div><script>
var pts=${JSON.stringify(pts)},sel=${JSON.stringify(selected ?? null)},mk={};
var m=L.map('m',{zoomControl:false,attributionControl:true,dragging:${interactive},scrollWheelZoom:${interactive},doubleClickZoom:${interactive},touchZoom:${interactive}}).setView([24.75,46.68],11);
L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap &copy; CARTO'}).addTo(m);
function icon(p,on){return L.divIcon({className:'',html:'<span class="pin'+(on?' on':'')+'">'+p.p+'</span>'})}
var b=[];pts.forEach(function(p){var x=L.marker([p.lat,p.lng],{icon:icon(p,p.id===sel)}).addTo(m);x.on('click',function(){parent.postMessage({egSel:p.id},'*')});mk[p.id]={x:x,p:p};b.push([p.lat,p.lng]);});
if(b.length>1)m.fitBounds(b,{padding:[60,60]});else if(b.length)m.setView(b[0],14);
window.addEventListener('message',function(e){if(e.data&&e.data.setSel!==undefined){for(var k in mk)mk[k].x.setIcon(icon(mk[k].p,k===e.data.setSel));}});
</script></body></html>`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, lang, interactive]);
  useEffect(() => { ref.current?.contentWindow?.postMessage({ setSel: selected ?? null }, '*'); }, [selected]);
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.data?.egSel) onSelect?.(e.data.egSel); };
    window.addEventListener('message', on); return () => window.removeEventListener('message', on);
  }, [onSelect]);
  return (
    <View style={{ flex: height ? undefined : 1, height }}>
      {/* @ts-ignore web-only element */}
      <iframe ref={ref} srcDoc={html} style={{ border: 0, width: '100%', height: '100%', display: 'block' }} title="map" />
    </View>
  );
}
