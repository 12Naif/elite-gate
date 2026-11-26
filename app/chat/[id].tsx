import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../src/components/Icon';
import { Screen, T, Row } from '../../src/components/ui';
import { unwrap, useQuery } from '../../src/lib/data';
import { useI18n } from '../../src/lib/i18n';
import { useSession } from '../../src/lib/session';
import { supabase } from '../../src/lib/supabase';
import { font, useTheme } from '../../src/lib/theme';

type Msg = { id: string; body: string; sender_id: string; created_at: string };

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme(); const { t, rtl } = useI18n(); const { session } = useSession(); const ins = useSafeAreaInsets();
  const me = session?.user.id;
  const { data: group } = useQuery(() => unwrap<any>(supabase.from('groups').select('*, group_members(user_id, profiles(full_name))').eq('id', id!).single()), [id]);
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

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen title={group?.name ?? ''} scroll={false}>
        <FlatList ref={list} data={msgs} keyExtractor={m => m.id} contentContainerStyle={{ padding: 16, gap: 8 }}
          renderItem={({ item: m }) => {
            const mine = m.sender_id === me; const start = mine ? rtl : !rtl;
            return (
              <View style={{ alignItems: start ? 'flex-start' : 'flex-end' }}>
                <View style={{ maxWidth: '78%', backgroundColor: mine ? c.action : c.card, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 }}>
                  {!mine && <T size={12} w="semibold" color={c.link}>{names.get(m.sender_id) ?? ''}</T>}
                  <T color={mine ? '#fff' : c.text}>{m.body}</T>
                </View>
              </View>
            );
          }} />
        <View style={{ backgroundColor: c.card, padding: 12, paddingBottom: ins.bottom + 12, borderTopWidth: 1, borderColor: c.border }}>
          <Row gap={10}>
            <TextInput value={text} onChangeText={setText} placeholder={t('message')} placeholderTextColor={c.muted} onSubmitEditing={send}
              style={{ flex: 1, backgroundColor: c.surface, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10, fontFamily: font.regular, fontSize: 15, color: c.text, textAlign: rtl ? 'right' : 'left' }} />
            <Pressable onPress={send} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.action, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="send" color="#fff" size={20} flip={rtl} /></Pressable>
          </Row>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
