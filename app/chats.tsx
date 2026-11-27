import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '../src/components/Icon';
import { Badge, Card, Chip, Divider, Empty, IconBox, Input, Loading, Poster, Row, Screen, T } from '../src/components/ui';
import { unwrap, useQuery } from '../src/lib/data';
import { fmtDate, fmtTime, useI18n } from '../src/lib/i18n';
import { useSession } from '../src/lib/session';
import { supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

export default function Chats() {
  const { c } = useTheme(); const { L, lang, rtl } = useI18n(); const { session } = useSession();
  const me = session?.user.id;
  const { data, loading, reload } = useQuery(async () => {
    const groups = await unwrap<any[]>(supabase.from('groups').select('*, events(id,title_en,title_ar,starts_at,image_url,color), group_members(user_id, profiles(full_name))').order('created_at', { ascending: false }));
    const ids = groups.map(g => g.id);
    const msgs = ids.length ? await unwrap<any[]>(supabase.from('messages').select('group_id, body, sender_id, created_at').in('group_id', ids).order('created_at', { ascending: false }).limit(300)) : [];
    const last = new Map<string, any>(); msgs.forEach(m => { if (!last.has(m.group_id)) last.set(m.group_id, m); });
    return groups.map(g => ({ ...g, last: last.get(g.id) })).sort((a, b) => (b.last?.created_at ?? b.created_at).localeCompare(a.last?.created_at ?? a.created_at));
  });
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  const [q, setQ] = useState(''); const [f, setF] = useState<'all' | 'groups' | 'friends'>('all');
  const list = useMemo(() => (data ?? []).filter(g => {
    const n = g.group_members?.length ?? 0;
    if (f === 'groups' && n <= 2) return false; if (f === 'friends' && n > 2) return false;
    return !q.trim() || g.name.toLowerCase().includes(q.trim().toLowerCase());
  }), [data, f, q]);

  const when = (iso: string) => new Date(iso).toDateString() === new Date().toDateString() ? fmtTime(iso, lang) : fmtDate(iso, lang);
  return (
    <Screen title={L('Chats', 'المحادثات')}>
      <Input icon="search" value={q} onChangeText={setQ} placeholder={L('Search chats', 'دوّر في المحادثات')} />
      <Card onPress={() => router.push('/new-group')} style={{ backgroundColor: c.app }}>
        <Row gap={12}>
          <IconBox name="users" bg={c.action} color="#fff" />
          <View style={{ flex: 1 }}><T size={17} w="semibold">{L('New group', 'قروب جديد')}</T><T size={13} color={c.text2}>{L('Plan an event with your friends', 'خطط لفعالية مع أخوياك')}</T></View>
          <Icon name="next" size={24} color={c.muted} flip={rtl} />
        </Row>
      </Card>
      <Row gap={8}>
        <Chip label={L('All', 'الكل')} active={f === 'all'} onPress={() => setF('all')} />
        <Chip label={L('Groups', 'القروبات')} active={f === 'groups'} onPress={() => setF('groups')} />
        <Chip label={L('Friends', 'الأخوياء')} active={f === 'friends'} onPress={() => setF('friends')} />
      </Row>
      {loading && !data ? <Loading /> : !list.length ? <Empty text={L('No chats yet. Create a group with your friends.', 'ما عندك محادثات. سوّ قروب مع أخوياك.')} icon="chat" /> : (
        <Card pad={0} style={{ paddingHorizontal: 16 }}>
          {list.map((g, i) => {
            const sender = g.last ? (g.last.sender_id === me ? L('You', 'أنت') : g.group_members?.find((m: any) => m.user_id === g.last.sender_id)?.profiles?.full_name?.split(' ')[0]) : null;
            return (
              <View key={g.id}>
                {i > 0 && <Divider />}
                <Pressable onPress={() => router.push(`/chat/${g.id}`)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
                  <Row gap={12} align="flex-start" style={{ paddingVertical: 12 }}>
                    {g.events ? <Poster ev={g.events} height={48} width={48} radius={14} /> : <IconBox name="users" size={48} radius={14} bg={c.tintBlue} color={c.link} />}
                    <View style={{ flex: 1, gap: 1 }}>
                      <Row gap={6}><T size={15} w="semibold" style={{ flex: 1 }} numberOfLines={1}>{g.name}</T>
                        <T size={12} color={g.last ? c.link : c.muted}>{when(g.last?.created_at ?? g.created_at)}</T></Row>
                      <T size={13} color={c.text2} numberOfLines={1}>{g.last ? `${sender}: ${g.last.body}` : L(`${g.group_members?.length ?? 1} members`, `${g.group_members?.length ?? 1} أعضاء`)}</T>
                      {g.events && <View style={{ marginTop: 4 }}><Badge tone="blue" icon="ticket" label={`${L(g.events.title_en, g.events.title_ar)} · ${fmtDate(g.events.starts_at, lang)}`} /></View>}
                    </View>
                  </Row>
                </Pressable>
              </View>
            );
          })}
        </Card>
      )}
    </Screen>
  );
}
