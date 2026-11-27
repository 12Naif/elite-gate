import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../src/components/Icon';
import { Avatar, Poster, Row, T, TopBar } from '../../src/components/ui';
import { unwrap, useQuery } from '../../src/lib/data';
import { fmtDate, useI18n } from '../../src/lib/i18n';
import { useSession } from '../../src/lib/session';
import { supabase } from '../../src/lib/supabase';
import { font, useTheme } from '../../src/lib/theme';

type Msg = { id: string; body: string; sender_id: string; created_at: string };

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme(); const { L, lang, rtl } = useI18n(); const { session } = useSession(); const ins = useSafeAreaInsets();
  const me = session?.user.id;
  const { data: group } = useQuery(() => unwrap<any>(supabase.from('groups').select('*, events(*), group_members(user_id, profiles(full_name))').eq('id', id!).single()), [id]);
  const [msgs, setMsgs] = useState<Msg[]>([]); const [text, setText] = useState('');
  const list = useRef<FlatList>(null);
  const names = new Map<string, string>((group?.group_members ?? []).map((m: any) => [m.user_id, m.profiles?.full_name ?? '']));

  useEffect(() => {
    supabase.from('messages').select('*').eq('group_id', id!).order('created_at').limit(200).then(({ data }) => setMsgs(data ?? []));
    const ch = supabase.channel('g-' + id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `group_id=eq.${id}` },
        p => setMsgs(m => (m.some(x => x.id === (p.new as Msg).id) ? m : [...m, p.new as Msg])))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [id]);
  useEffect(() => { setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50); }, [msgs.length]);

  const send = async () => {
    const body = text.trim(); if (!body) return; setText('');
    const { data } = await supabase.from('messages').insert({ group_id: id, sender_id: me, body }).select().single();
    if (data) setMsgs(m => (m.some(x => x.id === data.id) ? m : [...m, data]));
  };
  const dayLabel = (iso: string) => {
    const d = new Date(iso); const today = new Date();
    if (d.toDateString() === today.toDateString()) return L('Today', 'اليوم');
    return fmtDate(iso, lang);
  };
  const ev = group?.events;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.surface }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TopBar title={group?.name ?? ''} />
      <FlatList ref={list} data={msgs} keyExtractor={m => m.id} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16, gap: 12 }}
        ListHeaderComponent={ev ? (
          <Row gap={12} style={{ backgroundColor: c.card, borderRadius: 14, padding: 12, marginBottom: 4 }}>
            <Poster ev={ev} height={48} width={48} radius={10} />
            <View style={{ flex: 1 }}>
              <T size={15} w="semibold" numberOfLines={1}>{L(ev.title_en, ev.title_ar)} · {fmtDate(ev.starts_at, lang)}</T>
              <T size={13} color={c.text2} numberOfLines={1}>{group.group_members?.length ?? 1} {L('members', 'أعضاء')} · {L(ev.venue_en, ev.venue_ar)}</T>
            </View>
            <Pressable onPress={() => router.push(`/event/${ev.id}`)} style={{ backgroundColor: c.action, borderRadius: 10, paddingHorizontal: 12, height: 40, justifyContent: 'center' }}>
              <T size={13} w="semibold" color="#fff">{L('Get ticket', 'احجز')}</T></Pressable>
          </Row>
        ) : undefined}
        renderItem={({ item: m, index }) => {
          const mine = m.sender_id === me; const start = mine ? rtl : !rtl;
          const prev = msgs[index - 1];
          const newDay = !prev || new Date(prev.created_at).toDateString() !== new Date(m.created_at).toDateString();
          return (
            <View style={{ gap: 12 }}>
              {newDay && <T size={12} w="medium" color={c.muted} center>{dayLabel(m.created_at)}</T>}
              <View style={{ flexDirection: start ? 'row' : 'row-reverse', alignItems: 'flex-end', gap: 8 }}>
                {!mine && <Avatar name={names.get(m.sender_id)} size={28} />}
                <View style={{ maxWidth: '75%', backgroundColor: mine ? c.action : c.card, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8, gap: 2 }}>
                  {!mine && <T size={12} w="semibold" color={c.link}>{names.get(m.sender_id)?.split(' ')[0] ?? ''}</T>}
                  <T size={15} color={mine ? '#fff' : c.text}>{m.body}</T>
                </View>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={<T size={13} color={c.muted} center style={{ marginTop: 24 }}>{L('Say hi 👋', 'قل هلا 👋')}</T>} />
      <View style={{ backgroundColor: c.card, paddingHorizontal: 16, paddingTop: 12, paddingBottom: Math.max(ins.bottom, 18) + 8 }}>
        <Row gap={10}>
          <TextInput value={text} onChangeText={setText} placeholder={L('Message', 'رسالة')} placeholderTextColor={c.muted} onSubmitEditing={send}
            style={[{ flex: 1, height: 48, backgroundColor: c.surface, borderRadius: 999, paddingHorizontal: 16, fontFamily: font.regular, fontSize: 15, color: c.text, textAlign: rtl ? 'right' : 'left' }, { outlineStyle: 'none' } as any]} />
          <Pressable onPress={send} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.action, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="send" color="#fff" size={20} flip={rtl} /></Pressable>
        </Row>
      </View>
    </KeyboardAvoidingView>
  );
}
