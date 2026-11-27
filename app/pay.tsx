import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon, IconName } from '../src/components/Icon';
import { BottomBar, Button, Card, Divider, ErrorText, EventRowCard, IconBox, Loading, Radio, Row, Screen, T } from '../src/components/ui';
import { EventRow, rpc, TicketType, unwrap, useQuery } from '../src/lib/data';
import { fmtDate, fmtTime, sar, TKey, useI18n } from '../src/lib/i18n';
import { useSession } from '../src/lib/session';
import { errorKey, supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

type Method = 'applepay' | 'wallet' | 'card' | 'tabby' | 'tamara';

export default function Pay() {
  const { type, qty: q } = useLocalSearchParams<{ type: string; qty: string }>();
  const qty = Math.max(1, Number(q) || 1);
  const { c } = useTheme(); const { t, L, lang, rtl } = useI18n(); const { profile, refreshProfile } = useSession();
  const { data } = useQuery(() => unwrap<TicketType & { events: EventRow }>(supabase.from('ticket_types').select('*, events(*, ticket_types(*))').eq('id', type!).single()), [type]);
  const [method, setMethod] = useState<Method>('applepay'); const [split, setSplit] = useState(false);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  if (!data) return <Screen title={L('Payment', 'الدفع')}><Loading /></Screen>;
  const e = data.events;
  const sub = Number(data.price) * qty; const fee = Math.round(sub * 0.15 * 100) / 100; const total = Math.round((sub + fee) * 100) / 100;
  const balance = Number(profile?.wallet_balance ?? 0);

  const pay = async () => {
    setErr(null); setBusy(true);
    try { await rpc('purchase_tickets', { p_type: data.id, p_qty: qty, p_method: method }); await refreshProfile(); router.replace({ pathname: '/confirmed', params: { event: e.id, label: `${qty} × ${L(data.name_en, data.name_ar)}` } }); }
    catch (x) { setErr(t(errorKey(x) as TKey)); } finally { setBusy(false); }
  };
  const Opt = ({ m, icon, title, sub: s, logo }: { m: Method; icon?: IconName; title: string; sub: string; logo?: React.ReactNode }) => (
    <Pressable onPress={() => setMethod(m)} style={{ backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, borderWidth: 1.5, borderColor: method === m ? c.action : c.card }}>
      <Row gap={14}>
        {logo ?? <Icon name={icon ?? 'card'} size={22} color={c.text} />}
        <View style={{ flex: 1 }}><T size={17} w="medium">{title}</T><T size={13} color={c.text2}>{s}</T></View>
        <Radio on={method === m} />
      </Row>
    </Pressable>
  );
  const Logo = ({ txt, bg }: { txt: string; bg: string }) => <View style={{ width: 40, height: 26, borderRadius: 6, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><T size={10} w="bold" color="#1f1f1f">{txt}</T></View>;

  return (
    <Screen title={L('Payment', 'الدفع')} bottom={<BottomBar column>
      <ErrorText text={err} />
      <Button label={`${L('Pay', 'ادفع')} ${sar(total, lang)}`} onPress={pay} loading={busy} />
    </BottomBar>}>
      <EventRowCard e={e} meta={`${fmtDate(e.starts_at, lang)} · ${fmtTime(e.starts_at, lang)}`} accent={`${qty} × ${L(data.name_en, data.name_ar)}`} onPress={() => router.back()} />
      <T size={17} w="medium">{L('Pay with', 'الدفع عبر')}</T>
      <Opt m="applepay" icon="card" title="Apple Pay" sub={L('Fastest checkout', 'أسرع طريقة دفع')} />
      <Opt m="card" icon="card" title={L('mada / Visa card', 'بطاقة مدى / فيزا')} sub={L('Debit or credit card', 'بطاقة مدى أو ائتمانية')} />
      <Opt m="wallet" icon="wallet" title={L('Elite Gate wallet', 'محفظة إيليت قيت')} sub={`${L('Balance', 'الرصيد')} ${sar(balance, lang)}`} />

      <Pressable onPress={() => { setSplit(!split); if (!split) setMethod('tabby'); }} style={{ backgroundColor: c.tintPink, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14 }}>
        <Row gap={12}>
          <Icon name="tag" size={22} color={c.iconActive} />
          <View style={{ flex: 1 }}><T size={17} w="medium">{L('Split it into 4 payments', 'قسّمها على 4 دفعات')}</T><T size={13} color={c.text2}>{L('With tabby or tamara · no interest', 'مع تابي أو تمارا · بدون فوائد')}</T></View>
          <Icon name={split ? 'down' : 'next'} size={20} color={c.muted} flip={rtl && !split} />
        </Row>
      </Pressable>
      {split && <>
        <Opt m="tabby" title="tabby" sub={`4 × ${sar(Math.round(total / 4 * 100) / 100, lang)} · ${L('today, then monthly', 'اليوم ثم شهريًا')}`} logo={<Logo txt="tabby" bg="#3BFFA8" />} />
        <Opt m="tamara" title="tamara" sub={`4 × ${sar(Math.round(total / 4 * 100) / 100, lang)} · ${L('no fees', 'بدون رسوم')}`} logo={<Logo txt="tamara" bg="#FFD6B8" />} />
      </>}

      <Card radius={20} style={{ gap: 8 }}>
        <Row justify="space-between"><T color={c.text2}>{L('Subtotal', 'المجموع')}</T><T>{sar(sub, lang)}</T></Row>
        <Row justify="space-between"><T color={c.text2}>{L('Service fee', 'رسوم الخدمة')}</T><T>{sar(fee, lang)}</T></Row>
        <Divider />
        <Row justify="space-between"><T size={17} w="medium">{L('Total', 'الإجمالي')}</T><T size={20} w="semibold">{sar(total, lang)}</T></Row>
      </Card>
      <Row gap={8} align="flex-start"><IconBox name="alert" size={20} icon={16} bg="transparent" color={c.muted} />
        <T size={12} color={c.muted} style={{ flex: 1 }}>{L('Demo build: Apple Pay, cards, tabby and tamara are simulated — no money is charged. Wallet payments use your real wallet balance.', 'نسخة تجريبية: Apple Pay والبطاقات وتابي وتمارا محاكاة — ما فيه خصم فلوس. الدفع بالمحفظة يخصم من رصيدك الفعلي.')}</T></Row>
    </Screen>
  );
}
