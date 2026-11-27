import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { BottomBar, Button, Card, Chip, Divider, ErrorText, EventRowCard, Loading, Row, Screen, T } from '../../src/components/ui';
import { fetchEvent, fetchTicket, rpc, Ticket, unwrap, useQuery } from '../../src/lib/data';
import { fmtDate, sar, TKey, useI18n } from '../../src/lib/i18n';
import { errorKey, supabase } from '../../src/lib/supabase';
import { font, useTheme } from '../../src/lib/theme';

export default function SetPrice() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme(); const { t, L, lang, rtl } = useI18n();
  const { data } = useQuery(async () => {
    const tk = await fetchTicket(id!);
    const oid = (tk as any).order_id;
    const sibs = oid ? await unwrap<Ticket[]>(supabase.from('tickets').select('*, events(*), ticket_types(*)').eq('order_id', oid).eq('status', 'active')) : [tk];
    const ev = await fetchEvent(tk.event_id);
    return { tk, sibs: sibs.length ? sibs : [tk], ev };
  }, [id]);
  const [n, setN] = useState(1); const [price, setPrice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  if (!data) return <Screen title={L('Set your price', 'حدد سعرك')}><Loading /></Screen>;
  const { tk, sibs, ev } = data;
  const face = Number(tk.face_value); const cap = Math.floor(face * (1 + ev.resale_cap_pct / 100) * 100) / 100;
  const pStr = price ?? String(face); const p = Number(pStr); const valid = p > 0 && p <= cap;
  const qty = Math.min(n, sibs.length);
  const list = async () => {
    setBusy(true); setErr(null);
    try { for (const s of sibs.slice(0, qty)) await rpc('list_ticket', { p_ticket: s.id, p_price: p }); router.replace('/tickets'); }
    catch (x) { setErr(t(errorKey(x) as TKey)); } finally { setBusy(false); }
  };
  return (
    <Screen title={L('Set your price', 'حدد سعرك')} bottom={<BottomBar column>
      <ErrorText text={err} />
      <Button label={L(`List ${qty} ${qty === 1 ? 'ticket' : 'tickets'}`, `اعرض ${qty} ${qty === 1 ? 'تذكرة' : 'تذاكر'}`)} onPress={list} loading={busy} disabled={!valid} />
    </BottomBar>}>
      <EventRowCard e={ev} meta={`${fmtDate(ev.starts_at, lang)} · ${L(ev.venue_en, ev.venue_ar)}`} accent={L(tk.ticket_types.name_en, tk.ticket_types.name_ar)} onPress={() => router.push(`/event/${ev.id}`)} />
      {sibs.length > 1 && <>
        <T size={17} w="medium">{L('How many tickets?', 'كم تذكرة؟')}</T>
        <Row gap={8}>{sibs.map((_, i) => <Chip key={i} label={L(`${i + 1} ${i ? 'tickets' : 'ticket'}`, `${i + 1} ${i ? 'تذاكر' : 'تذكرة'}`)} active={qty === i + 1} onPress={() => setN(i + 1)} />)}</Row>
      </>}
      <T size={17} w="medium">{L('Price per ticket', 'سعر التذكرة')}</T>
      <Row gap={8} style={{ backgroundColor: c.card, borderRadius: 14, borderWidth: 1.5, borderColor: valid ? c.action : c.danger, height: 60, paddingHorizontal: 16 }}>
        <TextInput value={pStr} onChangeText={s => setPrice(s.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad"
          style={[{ flex: 1, fontFamily: font.bold, fontSize: 24, color: c.text, textAlign: rtl ? 'right' : 'left', height: 56 }, { outlineStyle: 'none' } as any]} />
        <T size={15} color={c.text2}>{L('SAR', 'ر.س')}</T>
      </Row>
      <T size={13} color={p > cap ? c.danger : c.text2}>{L(`Maximum allowed is ${sar(cap, lang)} (original price +${ev.resale_cap_pct}%)`, `الحد الأعلى ${sar(cap, lang)} (السعر الأصلي +${ev.resale_cap_pct}%)`)}</T>
      <Card radius={20} style={{ gap: 8 }}>
        <Row justify="space-between"><T color={c.text2}>{L(`Sale price (${qty} × ${sar(p || 0, lang)})`, `سعر البيع (${qty} × ${sar(p || 0, lang)})`)}</T><T>{sar((p || 0) * qty, lang)}</T></Row>
        <Row justify="space-between"><T color={c.text2}>{L('Resale fee', 'رسوم إعادة البيع')}</T><T>{sar(0, lang)}</T></Row>
        <Divider />
        <Row justify="space-between"><T size={17} w="medium">{L('You receive', 'يوصلك')}</T><T size={20} w="semibold">{sar((p || 0) * qty, lang)}</T></Row>
      </Card>
      <T size={12} color={c.muted}>{L('Paid to your wallet once the buyer’s ticket is scanned at the gate.', 'ينضاف لمحفظتك لما تنمسح تذكرة المشتري عند البوابة.')}</T>
      <View />
    </Screen>
  );
}
