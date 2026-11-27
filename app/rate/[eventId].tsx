import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { BottomBar, Button, Chip, ErrorText, Input, Label, Loading, Poster, Row, Screen, Stars, T } from '../../src/components/ui';
import { fetchEvent, rpc, useQuery } from '../../src/lib/data';
import { fmtDate, TKey, useI18n } from '../../src/lib/i18n';
import { errorKey } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';

const TAGS = ['tag_sound', 'tag_performance', 'tag_entry', 'tag_org', 'tag_venue', 'tag_parking'] as const;
const WORD = [['', ''], ['Poor', 'سيئة'], ['Okay', 'مقبولة'], ['Good', 'حلوة'], ['Great!', 'رهيبة!'], ['Amazing!', 'خرافية!']];

export default function Rate() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const { c } = useTheme(); const { t, L, lang } = useI18n();
  const { data: e } = useQuery(() => fetchEvent(eventId!), [eventId]);
  const [stars, setStars] = useState(0); const [tags, setTags] = useState<string[]>([]); const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const submit = async () => {
    setBusy(true); setErr(null);
    try { await rpc('add_review', { p_event: eventId, p_rating: stars, p_tags: tags, p_body: body.trim() }); router.replace(`/reviews/${eventId}`); }
    catch (x) { setErr(t(errorKey(x) as TKey)); } finally { setBusy(false); }
  };
  if (!e) return <Screen title={L('Rate your night', 'قيّم ليلتك')}><Loading /></Screen>;
  return (
    <Screen title={L('Rate your night', 'قيّم ليلتك')} bottom={<BottomBar column>
      <ErrorText text={err} />
      <Button label={L('Submit review', 'أرسل التقييم')} onPress={submit} loading={busy} disabled={!stars} />
      <Button kind="ghost" label={L('Not now', 'مو الحين')} onPress={() => router.back()} />
    </BottomBar>}>
      <Poster ev={e} height={180} radius={20} />
      <View style={{ gap: 4 }}>
        <T size={22} w="bold">{L(`How was ${e.title_en}?`, `كيف كانت ${e.title_ar}؟`)}</T>
        <T size={13} color={c.text2}>{L('Event on', 'الفعالية بتاريخ')} {fmtDate(e.starts_at, lang)}</T>
      </View>
      <Stars value={stars} size={40} onChange={setStars} />
      {stars > 0 && <T size={15} w="semibold" color={c.link}>{L(WORD[stars][0], WORD[stars][1])}</T>}
      <Label>{L('What stood out?', 'وش اللي عجبك؟')}</Label>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        {TAGS.map(k => <Chip key={k} label={t(k)} active={tags.includes(k)} onPress={() => setTags(x => (x.includes(k) ? x.filter(y => y !== k) : [...x, k]))} />)}
      </Row>
      <Input value={body} onChangeText={setBody} placeholder={L('Tell others about it (optional)', 'اكتب تجربتك (اختياري)')} multiline />
      <T size={12} color={c.muted}>{L('Only people whose ticket was scanned at the gate can review.', 'التقييم فقط لمن انمسحت تذكرته عند البوابة.')}</T>
    </Screen>
  );
}
