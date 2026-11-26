import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '../src/components/Icon';
import { Card, Empty, ErrorText, Loading, Pill, Poster, Row, Screen, T } from '../src/components/ui';
import { rpc, unwrap, useQuery } from '../src/lib/data';
import { fmtDate, sar, TKey, useI18n } from '../src/lib/i18n';
import { useSession } from '../src/lib/session';
import { errorKey, supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

export default function Market() {
  const { c } = useTheme(); const { t, L, lang } = useI18n(); const { session, refreshProfile } = useSession();
  const { data, loading, reload } = useQuery(() => unwrap<any[]>(supabase.from('market').select('*').order('created_at', { ascending: false })));
  const [busy, setBusy] = useState<string | null>(null); const [err, setErr] = useState<string | null>(null);
  const buy = async (l: any) => {
    setBusy(l.listing_id); setErr(null);
    try { const tid = await rpc<string>('buy_listing', { p_listing: l.listing_id, p_method: 'applepay' }); await refreshProfile(); router.replace(`/ticket/${tid}`); }
    catch (x) { setErr(t(errorKey(x) as TKey)); reload(); } finally { setBusy(null); }
  };
  return (
    <Screen title={t('resaleMarket')}>
      <Card style={{ backgroundColor: c.app }}><Row gap={10} align="flex-start"><Icon name="shield" color={c.link} /><T size={13} color={c.text2} style={{ flex: 1 }}>{t('resaleNote')}</T></Row></Card>
      <ErrorText text={err} />
      {loading && !data ? <Loading /> : !data?.length ? <Empty text={t('noListings')} icon="resell" /> : data.map(l => {
        const mine = l.seller_id === session?.user.id;
        return (
          <Card key={l.listing_id} style={{ gap: 12 }} pad={12}>
            <Row gap={12}>
              <View style={{ width: 64 }}><Poster ev={l} height={64} radius={10} /></View>
              <View style={{ flex: 1 }}>
                <T size={16} w="semibold" numberOfLines={1}>{L(l.title_en, l.title_ar)}</T>
                <T size={13} color={c.text2}>{fmtDate(l.starts_at, lang)} · {L(l.venue_en, l.venue_ar)}</T>
                <T size={13} w="medium">{L(l.type_en, l.type_ar)}</T>
              </View>
            </Row>
            <Row gap={8}>
              <View style={{ flex: 1 }}><T size={20} w="bold" color={c.price}>{sar(l.price, lang)}</T><T size={12} color={c.muted}>{t('faceValue')} {sar(l.face_value, lang)}</T></View>
              <Pill label={t('verifiedSeller')} tone="success" icon="verified" />
              {!mine && <Pressable onPress={() => buy(l)} disabled={!!busy} style={{ backgroundColor: c.action, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 10, opacity: busy === l.listing_id ? 0.5 : 1 }}>
                <T w="semibold" color="#fff">{t('buy')}</T></Pressable>}
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
