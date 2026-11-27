import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon, IconName } from '../src/components/Icon';
import { Card, Divider, Empty, ErrorText, IconBox, Perforation, Row, Screen, T } from '../src/components/ui';
import { rpc, unwrap, useQuery } from '../src/lib/data';
import { sar, useI18n } from '../src/lib/i18n';
import { useSession } from '../src/lib/session';
import { supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

export default function Wallet() {
  const { c } = useTheme(); const { L, lang } = useI18n(); const { profile, refreshProfile } = useSession();
  const { data, reload } = useQuery(() => unwrap<any[]>(supabase.from('wallet_tx').select('*').order('created_at', { ascending: false }).limit(50)));
  useFocusEffect(useCallback(() => { reload(); refreshProfile(); }, [reload, refreshProfile]));
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState<string | null>(null); const [err, setErr] = useState<string | null>(null);
  const topUp = async () => {
    setBusy(true); setErr(null); setMsg(null);
    try { await rpc('top_up', { p_amount: 100 }); await refreshProfile(); reload(); setMsg(L('Added 100 SAR (demo top-up).', 'تمت إضافة 100 ر.س (شحن تجريبي).')); }
    catch { setErr(L('Top up failed. Try again.', 'فشل الشحن. جرّب مرة ثانية.')); } finally { setBusy(false); }
  };
  const pending = (data ?? []).filter(x => x.kind === 'resale_pending');
  const ActionBtn = ({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) => (
    <Pressable onPress={onPress} disabled={busy} style={({ pressed }) => ({ flex: 1, backgroundColor: c.action, borderRadius: 12, height: 48, opacity: pressed || busy ? 0.8 : 1, justifyContent: 'center' })}>
      <Row gap={8} justify="center"><Icon name={icon} color="#fff" size={22} /><T size={15} w="semibold" color="#fff">{label}</T></Row>
    </Pressable>
  );
  const row = (x: any) => {
    const amt = Number(x.amount);
    const icon: IconName = x.kind === 'purchase' ? 'ticket' : x.kind.startsWith('resale') ? 'resell' : x.kind === 'refund' ? 'arrow-down' : x.kind === 'withdraw' ? 'arrow-up' : 'plus';
    const title = { purchase: L('Ticket purchase', 'شراء تذاكر'), resale_payout: L('Resale payout', 'مبلغ إعادة بيع'), resale_pending: L('Resale sold · pending', 'بيعت · بانتظار المسح'), refund: L('Refund', 'استرجاع'), withdraw: L('Withdrawal', 'سحب'), topup: L('Top up', 'شحن') }[x.kind as string] ?? x.kind;
    const green = amt > 0 || x.kind.startsWith('resale');
    return { icon, title, green, amt };
  };

  return (
    <Screen title={L('Wallet', 'المحفظة')}>
      <View style={{ backgroundColor: c.ticketDark, borderRadius: 20, padding: 20, gap: 6 }}>
        <T size={13} color="#919191">{L('Available balance', 'الرصيد المتاح')}</T>
        <T size={34} w="bold" color="#fff">{sar(profile?.wallet_balance ?? 0, lang)}</T>
        <T size={13} color="#919191">{L('Resale payouts land here', 'مبالغ إعادة البيع توصل هنا')}</T>
        <View style={{ height: 8 }} />
        <Perforation notch={28} inset={20} color="rgba(255,255,255,0.5)" />
        <View style={{ height: 8 }} />
        <Row gap={12}>
          <ActionBtn icon="plus" label={L('Top up', 'شحن')} onPress={topUp} />
          <ActionBtn icon="arrow-up" label={L('Withdraw', 'سحب')} onPress={() => setMsg(L('Bank withdrawals are not available in this demo yet.', 'السحب للبنك غير متاح في النسخة التجريبية حاليًا.'))} />
        </Row>
      </View>
      <ErrorText text={err} />
      {msg && <T size={13} color={c.text2}>{msg}</T>}
      {pending.length > 0 && (
        <Card><Row gap={12}>
          <IconBox name="resell" bg={c.successBg} color={c.success} />
          <View style={{ flex: 1 }}>
            <T size={15} w="semibold">{L(`Pending resale · ${pending.length}`, `إعادة بيع معلّقة · ${pending.length}`)}</T>
            <T size={13} color={c.text2}>{L('Released when the buyer’s ticket is scanned at the gate', 'ينصرف لما تنمسح تذكرة المشتري عند البوابة')}</T>
          </View>
        </Row></Card>
      )}
      <T size={17} w="semibold">{L('Activity', 'العمليات')}</T>
      {!data?.length ? <Empty text={L('No activity yet.', 'ما فيه عمليات بعد.')} icon="wallet" /> : (
        <Card pad={0} style={{ paddingHorizontal: 16 }}>
          {data.map((x, i) => { const r = row(x); return (
            <View key={x.id}>
              {i > 0 && <Divider />}
              <Row gap={14} style={{ paddingVertical: 12 }}>
                <IconBox name={r.icon} bg={r.green ? c.successBg : c.surface} color={r.green ? c.success : c.text} />
                <View style={{ flex: 1 }}>
                  <T size={15} w="medium">{r.title}</T>
                  <T size={13} color={c.text2} numberOfLines={1}>{[x.note, new Date(x.created_at).toLocaleDateString(lang === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', { day: 'numeric', month: 'short' })].filter(Boolean).join(' · ')}</T>
                </View>
                {r.amt !== 0 && <T size={15} w="semibold" color={r.amt > 0 ? c.success : c.text}>{r.amt > 0 ? '+' : '−'}{Math.abs(r.amt).toFixed(2)}</T>}
              </Row>
            </View>); })}
        </Card>
      )}
    </Screen>
  );
}
