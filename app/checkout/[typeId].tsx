import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Button, Card, Divider, ErrorText, IconBox, Loading, Poster, Row, Screen, T } from '../../src/components/ui';
import { rpc, TicketType, unwrap, useQuery, EventRow } from '../../src/lib/data';
import { fmtDate, sar, TKey, useI18n } from '../../src/lib/i18n';
import { useSession } from '../../src/lib/session';
import { errorKey, supabase } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';

type Method = 'wallet' | 'applepay' | 'card' | 'tabby' | 'tamara';

export default function Checkout() {
  const { typeId } = useLocalSearchParams<{ typeId: string }>();
  const { c } = useTheme(); const { t, L, lang } = useI18n(); const { profile, refreshProfile } = useSession();
  const { data } = useQuery(() => unwrap<TicketType & { events: EventRow }>(supabase.from('ticket_types').select('*, events(*)').eq('id', typeId!).single()), [typeId]);
  const [qty, setQty] = useState(1); const [method, setMethod] = useState<Method>('applepay');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  if (!data) return <Screen title={t('checkout')}><Loading /></Screen>;
  const e = data.events;
  const sub = Number(data.price) * qty; const fee = Math.round(sub * 0.15 * 100) / 100; const total = sub + fee;
  const balance = Number(profile?.wallet_balance ?? 0);

  const pay = async () => {
    setErr(null); setBusy(true);
    try { await rpc('purchase_tickets', { p_type: data.id, p_qty: qty, p_method: method }); await refreshProfile(); router.replace('/confirmed'); }
    catch (x) { setErr(t(errorKey(x) as TKey)); } finally { setBusy(false); }
  };
  const Opt = ({ m, title, sub: s, logo }: { m: Method; title: string; sub: string; logo?: React.ReactNode }) => (
    <Pressable onPress={() => setMethod(m)}>
      <Card style={{ borderWidth: method === m ? 2 : 0, borderColor: c.action }}>
        <Row gap={12}>
          {logo ?? <IconBox name={m === 'wallet' ? 'wallet' : 'ticket'} />}
          <View style={{ flex: 1 }}><T w="semibold">{title}</T><T size={13} color={c.text2}>{s}</T></View>
          <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: method === m ? c.action : c.border, alignItems: 'center', justifyContent: 'center' }}>
            {method === m && <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c.action }} />}</View>
        </Row>
      </Card>
    </Pressable>
  );
  const Logo = ({ txt, bg }: { txt: string; bg: string }) => <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><T size={11} w="bold" color="#1f1f1f">{txt}</T></View>;

  return (
    <Screen title={t('checkout')} bottom={<>
      <ErrorText text={err} />
      <Button label={`${t('pay')} ${sar(total, lang)}`} onPress={pay} loading={busy} />
    </>}>
      <Card pad={12}><Row gap={12}>
        <View style={{ width: 56 }}><Poster ev={e} height={56} radius={10} /></View>
        <View style={{ flex: 1 }}><T w="semibold">{L(e.title_en, e.title_ar)}</T><T size={13} color={c.text2}>{fmtDate(e.starts_at, lang)}</T><T size={13} w="medium" color={c.price}>{L(data.name_en, data.name_ar)}</T></View>
      </Row></Card>
      <Card><Row justify="space-between">
        <View><T w="semibold">{t('quantity')}</T><T size={12} color={c.muted}>{t('maxPerUser')}</T></View>
        <Row gap={14}>
          <Pressable onPress={() => setQty(Math.max(1, qty - 1))} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}><T size={20} w="bold">−</T></Pressable>
          <T size={20} w="bold">{qty}</T>
          <Pressable onPress={() => setQty(Math.min(4, qty + 1))} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}><T size={20} w="bold">+</T></Pressable>
        </Row>
      </Row></Card>
      <T size={13} w="semibold" color={c.muted}>{t('payNow')}</T>
      <Opt m="wallet" title={t('wallet')} sub={`${t('balance')} ${sar(balance, lang)}`} />
      <Opt m="applepay" title={t('applePay')} sub="Demo" logo={<Logo txt="Pay" bg="#e6e6e6" />} />
      <Opt m="card" title={t('card')} sub="Demo" />
      <T size={13} w="semibold" color={c.muted}>{t('payLater')}</T>
      <Opt m="tabby" title={t('tabby')} sub={`4 × ${sar(Math.round(total / 4 * 100) / 100, lang)}`} logo={<Logo txt="tabby" bg="#3BFFA8" />} />
      <Opt m="tamara" title={t('tamara')} sub={`3 × ${sar(Math.round(total / 3 * 100) / 100, lang)}`} logo={<Logo txt="tamara" bg="#FFD6B8" />} />
      <Card style={{ gap: 8 }}>
        <Row justify="space-between"><T color={c.text2}>{t('subtotal')}</T><T color={c.text2}>{sar(sub, lang)}</T></Row>
        <Row justify="space-between"><T color={c.text2}>{t('serviceFee')}</T><T color={c.text2}>{sar(fee, lang)}</T></Row>
        <Divider />
        <Row justify="space-between"><T size={17} w="semibold">{t('total')}</T><T size={20} w="bold">{sar(total, lang)}</T></Row>
      </Card>
      <T size={12} color={c.muted}>{t('demoPayNote')}</T>
    </Screen>
  );
}
