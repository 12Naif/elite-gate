import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '../../src/components/Icon';
import { Avatar, BottomBar, Button, Card, Divider, ErrorText, Input, Label, Loading, Note, Poster, Row, Screen, T } from '../../src/components/ui';
import { fetchTicket, rpc, unwrap, useQuery } from '../../src/lib/data';
import { fmtDate, TKey, useI18n } from '../../src/lib/i18n';
import { useSession } from '../../src/lib/session';
import { errorKey, supabase } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';

type Person = { id: string; full_name: string; username: string; group?: string; groupId?: string };

export default function Send() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme(); const { t, L, lang } = useI18n(); const { session } = useSession();
  const me = session?.user.id;
  const { data: tk } = useQuery(() => fetchTicket(id!), [id]);
  // people you share a group with
  const { data: friends } = useQuery(async () => {
    const rows = await unwrap<any[]>(supabase.from('group_members').select('group_id, groups(name), profiles(id, full_name, username)'));
    const m = new Map<string, Person>();
    rows.forEach(r => { const p = r.profiles; if (p && p.id !== me && !m.has(p.id)) m.set(p.id, { ...p, group: r.groups?.name, groupId: r.group_id }); });
    return [...m.values()];
  }, [me]);
  const [q, setQ] = useState(''); const [pick, setPick] = useState<Person | null>(null); const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase().replace(/^@/, '');
    return (friends ?? []).filter(p => !s || p.full_name.toLowerCase().includes(s) || p.username?.toLowerCase().includes(s));
  }, [friends, q]);
  if (!tk) return <Screen title={L('Send to a friend', 'أرسلها لخويك')}><Loading /></Screen>;
  const target = pick?.username ?? q.trim().replace(/^@/, '');
  const name = pick?.full_name.split(' ')[0] ?? (target ? `@${target}` : '');

  const send = async () => {
    setBusy(true); setErr(null);
    try {
      await rpc('send_ticket', { p_ticket: tk.id, p_username: target });
      if (pick?.groupId) {
        const msg = `🎟️ ${L('Sent a ticket', 'أرسل تذكرة')}: ${L(tk.events.title_en, tk.events.title_ar)} → ${pick.full_name}${note.trim() ? ` — ${note.trim()}` : ''}`;
        await supabase.from('messages').insert({ group_id: pick.groupId, sender_id: me, body: msg });
      }
      router.replace('/tickets');
    } catch (x) { setErr(t(errorKey(x) as TKey)); } finally { setBusy(false); }
  };

  return (
    <Screen title={L('Send to a friend', 'أرسلها لخويك')} bottom={<BottomBar column>
      <ErrorText text={err} />
      <Button label={target ? L(`Send ticket to ${name}`, `أرسل التذكرة لـ ${name}`) : L('Send ticket', 'أرسل التذكرة')} onPress={send} loading={busy} disabled={target.length < 3} />
    </BottomBar>}>
      <Card pad={12}><Row gap={12}>
        <Poster ev={tk.events} height={56} width={56} radius={10} />
        <View style={{ flex: 1 }}>
          <T size={17} w="semibold">{L(tk.events.title_en, tk.events.title_ar)}</T>
          <T size={13} color={c.text2}>{fmtDate(tk.events.starts_at, lang)} · {L(tk.ticket_types.name_en, tk.ticket_types.name_ar)}</T>
          <T size={13} w="medium" color={c.price}>{tk.code}</T>
        </View>
      </Row></Card>
      <Label>{L('Send to', 'أرسل إلى')}</Label>
      <Input icon="search" value={q} onChangeText={s => { setQ(s); setPick(null); }} placeholder={L('Name or @username', 'الاسم أو @اسم_المستخدم')} />
      {friends === null ? <Loading /> : shown.length > 0 && (
        <Card pad={0} style={{ paddingHorizontal: 16 }}>
          {shown.map((p, i) => (
            <View key={p.id}>
              {i > 0 && <Divider />}
              <Pressable onPress={() => setPick(pick?.id === p.id ? null : p)}>
                <Row gap={12} style={{ paddingVertical: 12 }}>
                  <Avatar name={p.full_name} />
                  <View style={{ flex: 1 }}><T size={15} w="semibold">{p.full_name}</T><T size={13} color={c.text2}>@{p.username}{p.group ? ` · ${L('In', 'في')} “${p.group}”` : ''}</T></View>
                  <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: pick?.id === p.id ? c.action : 'transparent', borderWidth: pick?.id === p.id ? 0 : 1, borderColor: c.border }}>
                    {pick?.id === p.id && <Icon name="check" size={16} color="#fff" />}</View>
                </Row>
              </Pressable>
            </View>
          ))}
        </Card>
      )}
      {pick?.groupId && <>
        <Label>{L('Add a note (optional)', 'أضف ملاحظة (اختياري)')}</Label>
        <Input value={note} onChangeText={setNote} placeholder={L('Enjoy the show 🎸', 'استمتع بالحفلة 🎸')} />
      </>}
      <Note title={L('Free and secure transfer', 'نقل مجاني وآمن')} text={L('Your friend gets a brand-new QR in their account and yours stops working. Each ticket can be sent once.', 'خويك ياخذ QR جديد في حسابه وحقك يتوقف. كل تذكرة تنرسل مرة وحدة.')} />
    </Screen>
  );
}
