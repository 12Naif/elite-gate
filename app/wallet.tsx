import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Divider, Empty, ErrorText, IconBox, Row, Screen, T } from '../src/components/ui';
import { rpc, unwrap, useQuery } from '../src/lib/data';
import { sar, useI18n } from '../src/lib/i18n';
import { useSession } from '../src/lib/session';
import { supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

export default function Wallet() {
  const { c } = useTheme(); const { t, lang } = useI18n(); const { profile, refreshProfile } = useSession();
  const { data, reload } = useQuery(() => unwrap<any[]>(supabase.from('wallet_tx').select('*').order('created_at', { ascending: false }).limit(50)));
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const topUp = async () => { setBusy(true); setErr(null); try { await rpc('top_up', { p_amount: 100 }); await refreshProfile(); reload(); } catch { setErr(t('generic_error')); } finally { setBusy(false); } };
  return (
    <Screen title={t('wallet')}>
      <View style={{ backgroundColor: c.brand, borderRadius: 20, overflow: 'hidden' }}>
        <View style={{ padding: 20, gap: 4 }}>
          <T size={13} color="#9aa3b2">{t('available')}</T>
          <T size={34} w="bold" color="#fff">{sar(profile?.wallet_balance ?? 0, lang)}</T>
        </View>
        <View style={{ height: 20, justifyContent: 'center' }}>
          <View style={{ borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.25)', marginHorizontal: 20 }} />
          <View style={{ position: 'absolute', left: -12, width: 24, height: 24, borderRadius: 12, backgroundColor: c.surface }} />
          <View style={{ position: 'absolute', right: -12, width: 24, height: 24, borderRadius: 12, backgroundColor: c.surface }} />
        </View>
        <View style={{ padding: 20, paddingTop: 10 }}><Button icon="plus" label={t('topUpDemo')} onPress={topUp} loading={busy} /></View>
      </View>
      <ErrorText text={err} />
      <T size={18} w="semibold">{t('activity')}</T>
      {!data?.length ? <Empty text={t('noActivity')} icon="wallet" /> : (
        <Card pad={0} style={{ paddingHorizontal: 16 }}>
          {data.map((x, i) => (
            <View key={x.id}>
              {i > 0 && <Divider />}
              <Row gap={12} style={{ paddingVertical: 12 }}>
                <IconBox name={x.kind === 'purchase' ? 'ticket' : x.kind.startsWith('resale') ? 'resell' : 'plus'} bg={Number(x.amount) > 0 ? c.successBg : undefined} color={Number(x.amount) > 0 ? c.success : undefined} />
                <View style={{ flex: 1 }}><T w="medium">{x.note}</T><T size={12} color={c.muted}>{new Date(x.created_at).toLocaleDateString()}</T></View>
                {Number(x.amount) !== 0 && <T w="semibold" color={Number(x.amount) > 0 ? c.success : c.text}>{Number(x.amount) > 0 ? '+' : ''}{sar(x.amount, lang)}</T>}
              </Row>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
