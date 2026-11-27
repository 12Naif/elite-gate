import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Badge, Card, Chip, Empty, ErrorText, Loading, Note, Poster, Row, Screen, T } from '../src/components/ui';
import { rpc, unwrap, useQuery } from '../src/lib/data';
import { fmtDate, sar, TKey, useI18n } from '../src/lib/i18n';
import { useSession } from '../src/lib/session';
import { errorKey, supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

const F = [{ k: 'all', en: 'All', ar: 'الكل' }, { k: 'week', en: 'This week', ar: 'هالأسبوع' }, { k: 'music', en: 'Music', ar: 'موسيقى' }, { k: 'sports', en: 'Sports', ar: 'رياضة' }];

export default function Market() {
  const { c } = useTheme(); const { t, L, lang } = useI18n(); const { session, refreshProfile } = useSession();
  const { data, loading, reload } = useQuery(async () => {
    const rows = await unwrap<any[]>(supabase.from('market').select('*').order('created_at', { ascending: false }));
    const ev = rows.length ? await unwrap<any[]>(supabase.from('events').select('id, category').in('id', [...new Set(rows.map(r => r.event_id))])) : [];
    const cat = new Map(ev.map(e => [e.id, e.category]));
    return rows.map(r => ({ ...r, category: cat.get(r.event_id) }));
  });
  const [f, setF] = useState('all');
  const [busy, setBusy] = useState<string | null>(null); const [err, setErr] = useState<string | null>(null);
  const buy = async (l: any) => {
    setBusy(l.listing_id); setErr(null);
    try { const tid = await rpc<string>('buy_listing', { p_listing: l.listing_id, p_method: 'applepay' }); await refreshProfile(); router.replace(`/ticket/${tid}`); }
    catch (x) { setErr(t(errorKey(x) as TKey)); reload(); } finally { setBusy(null); }
  };
  const list = (data ?? []).filter(l => f === 'all' || (f === 'week' ? new Date(l.starts_at).getTime() - Date.now() < 7 * 864e5 : l.category === f));
  return (
    <Screen title={L('Resale market', 'سوق إعادة البيع')}>
      <Note title={L('Official resale only', 'إعادة بيع رسمية فقط')} text={L('Price capped at face value +10%. Every resold ticket gets a new QR in the buyer’s account.', 'السعر بحد أقصى +10% من الأصلي، وكل تذكرة تنتقل بـ QR جديد لحساب المشتري.')} />
      <Row gap={8}>{F.map(x => <Chip key={x.k} label={L(x.en, x.ar)} active={f === x.k} onPress={() => setF(x.k)} />)}</Row>
      <ErrorText text={err} />
      {loading && !data ? <Loading /> : !list.length ? <Empty text={L('No tickets listed right now.', 'ما فيه تذاكر معروضة الحين.')} icon="resell" /> : list.map(l => {
        const mine = l.seller_id === session?.user.id;
        const cap = Math.floor(Number(l.face_value) * (1 + l.resale_cap_pct / 100));
        return (
          <Card key={l.listing_id} pad={12} style={{ gap: 12 }}>
            <Row gap={12} align="flex-start">
              <Poster ev={l} height={64} width={64} radius={10} />
              <View style={{ flex: 1 }}>
                <T size={17} w="semibold" numberOfLines={1}>{L(l.title_en, l.title_ar)}</T>
                <T size={13} color={c.text2} numberOfLines={1}>{fmtDate(l.starts_at, lang)} · {L(l.venue_en, l.venue_ar)}</T>
                <T size={13} w="medium">{L(l.type_en, l.type_ar)} · 1 {L('ticket', 'تذكرة')}</T>
              </View>
            </Row>
            <Row gap={8}>
              <View style={{ flex: 1 }}>
                <T size={20} w="bold" color={c.price}>{sar(l.price, lang)}</T>
                <T size={12} color={c.muted}>{L('Face value', 'السعر الأصلي')} {sar(l.face_value, lang)} · {L('cap', 'الحد')} {cap}</T>
              </View>
              <Badge label={L('Verified seller', 'بائع موثّق')} tone="success" icon="verified" />
              {mine ? <Badge label={L('Yours', 'عرضك')} tone="blue" /> : (
                <Pressable onPress={() => buy(l)} disabled={!!busy} style={{ backgroundColor: c.action, borderRadius: 12, paddingHorizontal: 18, height: 48, justifyContent: 'center', opacity: busy === l.listing_id ? 0.5 : 1 }}>
                  <T size={15} w="semibold" color="#fff">{L('Buy', 'اشترِ')}</T></Pressable>
              )}
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
