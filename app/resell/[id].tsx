import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Button, Card, Divider, ErrorText, Input, Loading, Row, Screen, T } from '../../src/components/ui';
import { fetchTicket, rpc, useQuery } from '../../src/lib/data';
import { sar, TKey, useI18n } from '../../src/lib/i18n';
import { errorKey } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';
import { Icon } from '../../src/components/Icon';

export default function Resell() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme(); const { t, L, lang } = useI18n();
  const { data: tk } = useQuery(() => fetchTicket(id!), [id]);
  const [price, setPrice] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  if (!tk) return <Screen title={t('sellTicket')}><Loading /></Screen>;
  const face = Number(tk.face_value); const cap = Math.floor(face * (1 + tk.events.resale_cap_pct / 100));
  const p = Number(price); const valid = p > 0 && p <= cap;
  const list = async () => {
    setBusy(true); setErr(null);
    try { await rpc('list_ticket', { p_ticket: tk.id, p_price: p }); router.back(); } catch (x) { setErr(t(errorKey(x) as TKey)); } finally { setBusy(false); }
  };
  return (
    <Screen title={t('sellTicket')} bottom={<><ErrorText text={err} /><Button label={t('listTicket')} onPress={list} loading={busy} disabled={!valid} /></>}>
      <Card style={{ gap: 4 }}><T size={18} w="semibold">{L(tk.events.title_en, tk.events.title_ar)}</T><T size={13} color={c.text2}>{L(tk.ticket_types.name_en, tk.ticket_types.name_ar)}</T></Card>
      <Card style={{ gap: 10 }}>
        <Row justify="space-between"><T color={c.text2}>{t('faceValue')}</T><T w="semibold">{sar(face, lang)}</T></Row>
        <Divider />
        <Row justify="space-between"><T color={c.text2}>{t('cap')} (+{tk.events.resale_cap_pct}%)</T><T w="semibold">{sar(cap, lang)}</T></Row>
      </Card>
      <Input label={t('yourPrice')} value={price} onChangeText={s => setPrice(s.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" placeholder={String(face)} />
      {p > cap && <ErrorText text={t('above_cap')} />}
      <Card style={{ backgroundColor: c.app }}><Row gap={10} align="flex-start"><Icon name="shield" color={c.link} /><T size={13} color={c.text2} style={{ flex: 1 }}>{t('sellerPaidNote')}</T></Row></Card>
    </Screen>
  );
}
