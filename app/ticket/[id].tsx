import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Icon } from '../../src/components/Icon';
import { Button, ErrorText, Loading, Poster, Row, Screen, T } from '../../src/components/ui';
import { fetchTicket, rpc, unwrap, useQuery } from '../../src/lib/data';
import { fmtDate, fmtTime, TKey, useI18n } from '../../src/lib/i18n';
import { useSession } from '../../src/lib/session';
import { errorKey, supabase } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';

export default function TicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme(); const { t, L, lang } = useI18n(); const { profile } = useSession();
  const { data: tk, reload } = useQuery(() => fetchTicket(id!), [id]);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  const [code, setCode] = useState<string | null>(null); const [left, setLeft] = useState(15); const [err, setErr] = useState<string | null>(null);

  // Live QR: fetch a server-signed code; refresh when it expires
  useEffect(() => {
    if (!tk || tk.status !== 'active') return;
    let alive = true; let timer: any;
    const tick = async () => {
      try { const r = await rpc<{ code: string; expires_in: number }>('live_code', { p_ticket: tk.id }); if (!alive) return; setCode(r.code); setLeft(r.expires_in); }
      catch { if (alive) setErr(t('generic_error')); }
    };
    tick();
    timer = setInterval(() => setLeft(l => { if (l <= 1) { tick(); return 15; } return l - 1; }), 1000);
    return () => { alive = false; clearInterval(timer); };
  }, [tk?.id, tk?.status]);

  const cancelListing = async () => {
    try {
      const l = await unwrap<any[]>(supabase.from('resale_listings').select('id').eq('ticket_id', tk!.id).eq('status', 'open'));
      if (l[0]) await rpc('cancel_listing', { p_listing: l[0].id }); reload();
    } catch (x) { setErr(t(errorKey(x) as TKey)); }
  };

  if (!tk) return <Screen title={t('myTickets')}><Loading /></Screen>;
  const e = tk.events;
  return (
    <Screen title={t('myTickets')}>
      <View style={{ backgroundColor: c.card, borderRadius: 24, overflow: 'hidden' }}>
        <Poster ev={e} height={140} radius={0} />
        <View style={{ padding: 20, gap: 4 }}>
          <T size={22} w="bold">{L(e.title_en, e.title_ar)}</T>
          <T size={13} color={c.text2}>{L(tk.ticket_types.name_en, tk.ticket_types.name_ar)} · {tk.code}</T>
        </View>
        <View style={{ alignItems: 'center', paddingBottom: 16, gap: 10 }}>
          {tk.status === 'active' ? (
            <>
              <View style={{ padding: 12, backgroundColor: '#fff', borderRadius: 12 }}>
                {code ? <QRCode value={code} size={190} /> : <View style={{ width: 190, height: 190 }}><Loading /></View>}
              </View>
              <Row gap={6} style={{ backgroundColor: c.successBg, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.success }} />
                <T size={12} w="semibold" color={c.success}>{t('liveCode')} 0:{String(left).padStart(2, '0')}</T>
              </Row>
              <Row gap={6}><Icon name="verified" size={15} color={c.link} /><T size={12} color={c.text2}>{profile?.full_name} · {t('idChecked')}</T></Row>
              <T size={12} color={c.muted}>{t('screenshotsWontWork')}</T>
            </>
          ) : (
            <T w="semibold" color={c.text2}>{tk.status === 'listed' ? t('listed') : t('used')}</T>
          )}
        </View>
        {/* perforation with ticket notches */}
        <View style={{ height: 24, justifyContent: 'center' }}>
          <View style={{ borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: c.border, marginHorizontal: 20 }} />
          <View style={{ position: 'absolute', left: -12, width: 24, height: 24, borderRadius: 12, backgroundColor: c.surface }} />
          <View style={{ position: 'absolute', right: -12, width: 24, height: 24, borderRadius: 12, backgroundColor: c.surface }} />
        </View>
        <Row justify="space-between" style={{ padding: 20, paddingTop: 8 }}>
          {[[fmtDate(e.starts_at, lang), 'calendar'], [fmtTime(e.starts_at, lang), ''], [`${t('gate')} ${tk.ticket_types.gate}`, '']].map(([v], i) => (
            <T key={i} w="semibold">{v}</T>))}
        </Row>
      </View>
      <ErrorText text={err} />
      {tk.status === 'active' && (
        <Row gap={10}>
          <Button style={{ flex: 1 }} kind="outline" icon="resell" label={t('resell')} onPress={() => router.push(`/resell/${tk.id}`)} />
          <Button style={{ flex: 1 }} kind="outline" icon="send" label={t('sendToFriend')} onPress={() => router.push(`/send/${tk.id}`)} disabled={tk.transfer_count >= 1} />
        </Row>
      )}
      {tk.status === 'listed' && <Button kind="outline" label={t('cancelListing')} onPress={cancelListing} />}
    </Screen>
  );
}
