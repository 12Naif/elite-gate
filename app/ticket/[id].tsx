import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Icon } from '../../src/components/Icon';
import { Button, Chip, ErrorText, HScroll, Loading, Perforation, Poster, Row, Screen, T } from '../../src/components/ui';
import { fetchTicket, rpc, Ticket, unwrap, useQuery } from '../../src/lib/data';
import { fmtDate, fmtTime, TKey, useI18n } from '../../src/lib/i18n';
import { useSession } from '../../src/lib/session';
import { errorKey, supabase } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';

export default function TicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme(); const { t, L, lang } = useI18n(); const { profile } = useSession();
  const [cur, setCur] = useState(id!);
  const { data: tk, reload } = useQuery(() => fetchTicket(cur), [cur]);
  const { data: sibs } = useQuery(async () => {
    const first = await fetchTicket(id!);
    const oid = (first as any).order_id;
    if (!oid) return [first];
    return unwrap<Ticket[]>(supabase.from('tickets').select('*, events(*), ticket_types(*)').eq('order_id', oid).neq('status', 'cancelled').order('created_at'));
  }, [id]);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  const [code, setCode] = useState<string | null>(null); const [left, setLeft] = useState(15); const [err, setErr] = useState<string | null>(null);

  // Live QR: a server-signed code that changes every 15 s — screenshots stop working
  useEffect(() => {
    if (!tk || tk.status !== 'active') return;
    let alive = true; setCode(null);
    const tick = async () => {
      try { const r = await rpc<{ code: string; expires_in: number }>('live_code', { p_ticket: tk.id }); if (!alive) return; setCode(r.code); setLeft(r.expires_in); }
      catch { if (alive) setErr(t('generic_error')); }
    };
    tick();
    const timer = setInterval(() => setLeft(l => { if (l <= 1) { tick(); return 15; } return l - 1; }), 1000);
    return () => { alive = false; clearInterval(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tk?.id, tk?.status]);

  const cancelListing = async () => {
    try {
      const l = await unwrap<any[]>(supabase.from('resale_listings').select('id').eq('ticket_id', tk!.id).eq('status', 'open'));
      if (l[0]) await rpc('cancel_listing', { p_listing: l[0].id }); reload();
    } catch (x) { setErr(t(errorKey(x) as TKey)); }
  };

  if (!tk) return <Screen title={L('My ticket', 'تذكرتي')}><Loading /></Screen>;
  const e = tk.events; const all = sibs ?? [tk]; const idx = Math.max(0, all.findIndex(x => x.id === tk.id));
  const Info = ({ k, v }: { k: string; v: string }) => <View><T size={11} color={c.muted}>{k}</T><T size={17} w="medium">{v}</T></View>;

  return (
    <Screen title={L('My ticket', 'تذكرتي')}>
      {all.length > 1 && <View style={{ marginHorizontal: -24 }}><HScroll>{all.map((x, i) =>
        <Chip key={x.id} label={L(`Ticket ${i + 1}`, `تذكرة ${i + 1}`)} active={x.id === tk.id} onPress={() => setCur(x.id)} />)}</HScroll></View>}
      <View style={{ backgroundColor: c.card, borderRadius: 28, overflow: 'hidden' }}>
        <Poster ev={e} height={150} />
        <View style={{ paddingTop: 18, paddingHorizontal: 20, paddingBottom: 16, gap: 16, alignItems: 'center' }}>
          <View style={{ alignSelf: 'stretch', gap: 2 }}>
            <T size={24} w="bold">{L(e.title_en, e.title_ar)}</T>
            <T size={13} color={c.text2}>{L(tk.ticket_types.name_en, tk.ticket_types.name_ar)} · {L(`Ticket ${idx + 1} of ${all.length}`, `تذكرة ${idx + 1} من ${all.length}`)}</T>
          </View>
          {tk.status === 'active' ? <>
            <View style={{ padding: 10, backgroundColor: '#fff', borderRadius: 12 }}>
              {code ? <QRCode value={code} size={170} /> : <View style={{ width: 170, height: 170, justifyContent: 'center' }}><Loading /></View>}
            </View>
            <Row gap={6} style={{ backgroundColor: c.successBg, borderRadius: 999, paddingHorizontal: 12, height: 30 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.success }} />
              <T size={12} w="semibold" color={c.success}>{L('Live · refreshes in', 'مباشر · يتجدد بعد')} 0:{String(left).padStart(2, '0')}</T>
            </Row>
            <Row gap={6}><Icon name="verified" size={16} color={c.link} /><T size={12} w="medium" color={c.text2}>{profile?.full_name} · {L('name checked at the gate', 'يتم التحقق من الاسم عند البوابة')}</T></Row>
          </> : (
            <View style={{ height: 120, justifyContent: 'center', gap: 6, alignItems: 'center' }}>
              <Icon name={tk.status === 'listed' ? 'resell' : 'check'} size={36} color={c.muted} />
              <T w="semibold" color={c.text2} center>{tk.status === 'listed' ? L('Listed for resale — QR is paused', 'معروضة لإعادة البيع — الـ QR متوقف') : L('Used at the gate', 'تم استخدامها عند البوابة')}</T>
            </View>
          )}
        </View>
        <Perforation notch={28} />
        <Row justify="space-between" style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 }}>
          <Info k={L('Date', 'التاريخ')} v={fmtDate(e.starts_at, lang)} />
          <Info k={L('Time', 'الوقت')} v={fmtTime(e.starts_at, lang)} />
          <Info k={L('Gate', 'البوابة')} v={tk.ticket_types.gate} />
          <Info k={L('Code', 'الرمز')} v={tk.code.replace('EG-', '').slice(0, 5)} />
        </Row>
      </View>
      <ErrorText text={err} />
      {tk.status === 'active' && <>
        <Button label={L('Send to a friend', 'أرسلها لخويك')} icon="send" onPress={() => router.push(`/send/${tk.id}`)} disabled={tk.transfer_count >= 1} />
        <Pressable onPress={() => router.push(`/resell/${tk.id}`)}>
          <Row gap={6} justify="center"><Icon name="resell" size={18} color={c.link} /><T size={15} color={c.link}>{L('Can’t make it? Resell it', 'ما تقدر تحضر؟ أعد بيعها')}</T></Row>
        </Pressable>
        {tk.transfer_count >= 1 && <T size={12} color={c.muted} center>{L('This ticket was already sent once, so it can’t be sent again.', 'هذي التذكرة انرسلت مرة، فما تنرسل مرة ثانية.')}</T>}
      </>}
      {tk.status === 'listed' && <Button kind="outline" label={L('Cancel listing', 'إلغاء العرض')} onPress={cancelListing} />}
    </Screen>
  );
}
