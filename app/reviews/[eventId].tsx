import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Chip, Empty, ErrorText, Input, Pill, Row, Screen, Stars, T } from '../../src/components/ui';
import { fetchEvent, rpc, unwrap, useQuery } from '../../src/lib/data';
import { TKey, useI18n } from '../../src/lib/i18n';
import { errorKey, supabase } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';

const TAGS = ['tag_sound', 'tag_performance', 'tag_entry', 'tag_org', 'tag_venue', 'tag_parking'] as const;

export default function Reviews() {
  const { eventId, rate } = useLocalSearchParams<{ eventId: string; rate?: string }>();
  const { c } = useTheme(); const { t, L } = useI18n();
  const { data: e } = useQuery(() => fetchEvent(eventId!), [eventId]);
  const { data: reviews, reload } = useQuery(() => unwrap<any[]>(supabase.from('reviews').select('*, profiles(full_name)').eq('event_id', eventId!).order('created_at', { ascending: false })), [eventId]);
  const [stars, setStars] = useState(0); const [tags, setTags] = useState<string[]>([]); const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null); const [form, setForm] = useState(rate === '1');

  const submit = async () => {
    setBusy(true); setErr(null);
    try { await rpc('add_review', { p_event: eventId, p_rating: stars, p_tags: tags, p_body: body.trim() }); setForm(false); reload(); }
    catch (x) { setErr(t(errorKey(x) as TKey)); } finally { setBusy(false); }
  };
  const avg = reviews?.length ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1) : '–';

  return (
    <Screen title={t('reviews')}>
      {e && (form ? (
        <Card style={{ gap: 14, alignItems: 'center' }}>
          <T size={20} w="bold" center>{t('howWas')} {L(e.title_en, e.title_ar)}?</T>
          <Stars value={stars} size={40} onChange={setStars} />
          <Row gap={8} style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
            {TAGS.map(k => <Chip key={k} label={t(k)} active={tags.includes(k)} onPress={() => setTags(x => (x.includes(k) ? x.filter(y => y !== k) : [...x, k]))} />)}
          </Row>
          <View style={{ alignSelf: 'stretch' }}><Input value={body} onChangeText={setBody} placeholder={t('tellOthers')} multiline /></View>
          <View style={{ alignSelf: 'stretch', gap: 8 }}><ErrorText text={err} /><Button label={t('submit')} onPress={submit} loading={busy} disabled={!stars} /></View>
          <T size={12} color={c.muted}>{t('onlyAttendees')}</T>
        </Card>
      ) : (
        <Card><Row gap={16}>
          <T size={40} w="bold">{avg}</T>
          <View style={{ flex: 1, gap: 4 }}><Stars value={Math.round(Number(avg) || 0)} /><T size={13} color={c.text2}>{reviews?.length ?? 0} {t('reviewsCount')}</T></View>
          <Button kind="outline" label={t('rateEvent')} onPress={() => setForm(true)} style={{ height: 42 }} />
        </Row></Card>
      ))}
      {!reviews?.length ? <Empty text={t('noReviews')} icon="star" /> : reviews.map(r => (
        <Card key={r.id} style={{ gap: 8 }}>
          <Row justify="space-between"><T w="semibold">{r.profiles?.full_name}</T><Pill label={L('Attended', 'حضر')} tone="success" icon="check" /></Row>
          <Stars value={r.rating} size={15} />
          {!!r.body && <T>{r.body}</T>}
          {r.tags?.length > 0 && <Row gap={6} style={{ flexWrap: 'wrap' }}>{r.tags.map((k: string) => <Pill key={k} label={t(k as TKey)} />)}</Row>}
        </Card>
      ))}
    </Screen>
  );
}
