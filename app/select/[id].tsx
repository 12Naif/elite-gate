import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { BottomBar, Button, Chip, EventRowCard, Loading, Row, Screen, Stepper, T } from '../../src/components/ui';
import { fetchEvent, useQuery } from '../../src/lib/data';
import { fmtDate, fmtTime, sar, useI18n } from '../../src/lib/i18n';
import { useTheme } from '../../src/lib/theme';

export default function SelectTickets() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme(); const { L, lang } = useI18n();
  const { data: e } = useQuery(() => fetchEvent(id!), [id]);
  const [sel, setSel] = useState<{ type: string | null; qty: number }>({ type: null, qty: 0 });
  if (!e) return <Screen title={L('Select tickets', 'اختر التذاكر')}><Loading /></Screen>;
  const types = e.ticket_types ?? [];
  const chosen = types.find(t => t.id === sel.type);
  const total = chosen ? Number(chosen.price) * sel.qty : 0;
  // one ticket type per order: picking another type starts a new selection
  const setQty = (tid: string, q: number) => setSel(q === 0 ? { type: null, qty: 0 } : { type: tid, qty: q });

  return (
    <Screen title={L('Select tickets', 'اختر التذاكر')}
      bottom={<BottomBar>
        <View style={{ flex: 1 }}>
          <T size={11} color={c.muted}>{sel.qty} {sel.qty === 1 ? L('ticket', 'تذكرة') : L('tickets', 'تذاكر')}</T>
          <T size={24} w="bold">{sar(total, lang)}</T>
        </View>
        <Button style={{ width: 200 }} label={L('Continue', 'متابعة')} disabled={!chosen || !sel.qty}
          onPress={() => router.push({ pathname: '/pay', params: { type: chosen!.id, qty: String(sel.qty) } })} />
      </BottomBar>}>
      <EventRowCard e={e} meta={`${fmtDate(e.starts_at, lang)} · ${L(e.venue_en, e.venue_ar)}`} accent={fmtTime(e.starts_at, lang)} onPress={() => router.back()} />
      <T size={17} w="medium">{L('Choose a date', 'اختر التاريخ')}</T>
      <Row gap={8}><Chip active label={fmtDate(e.starts_at, lang)} /></Row>
      <T size={17} w="medium">{L('Ticket type', 'نوع التذكرة')}</T>
      {types.map(tt => {
        const left = tt.quantity - tt.sold; const on = sel.type === tt.id;
        const max = Math.min(e.max_per_user, left);
        return (
          <Pressable key={tt.id} disabled={left <= 0} onPress={() => !on && setQty(tt.id, 1)}
            style={{ backgroundColor: c.card, borderRadius: 20, padding: 16, borderWidth: 1.5, borderColor: on ? c.action : c.card, opacity: left <= 0 ? 0.5 : 1 }}>
            <Row gap={12}>
              <View style={{ flex: 1, gap: 2 }}>
                <T size={17} w="medium">{L(tt.name_en, tt.name_ar)}</T>
                <T size={13} color={c.text2}>{L(`Gate ${tt.gate}`, `بوابة ${tt.gate}`)} · {left > 0 ? L(`${left} left`, `${left} متبقية`) : L('Sold out', 'نفدت')}</T>
                <T size={17} w="medium" color={c.price}>{sar(tt.price, lang)}</T>
              </View>
              {left > 0 && <Stepper value={on ? sel.qty : 0} max={max} onChange={q => setQty(tt.id, q)} />}
            </Row>
          </Pressable>
        );
      })}
      <T size={12} color={c.muted}>{L(`Up to ${e.max_per_user} tickets per person.`, `بحد أقصى ${e.max_per_user} تذاكر للشخص.`)}</T>
    </Screen>
  );
}
