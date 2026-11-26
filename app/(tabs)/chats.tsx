import { router, useFocusEffect } from 'expo-router';
import React, { useCallback } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Divider, Empty, IconBox, ListRow, Loading, Row, T } from '../../src/components/ui';
import { unwrap, useQuery } from '../../src/lib/data';
import { useI18n } from '../../src/lib/i18n';
import { supabase } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';

export default function Chats() {
  const { c } = useTheme(); const { t, L } = useI18n(); const ins = useSafeAreaInsets();
  const { data, loading, reload } = useQuery(() => unwrap<any[]>(supabase.from('groups').select('*, events(title_en,title_ar), group_members(user_id)').order('created_at', { ascending: false })));
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.surface }} contentContainerStyle={{ paddingTop: ins.top + 12, padding: 20, gap: 14 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}>
      <T size={24} w="bold">{t('chats')}</T>
      <Button icon="users" label={t('newGroup')} onPress={() => router.push('/new-group')} />
      {loading && !data ? <Loading /> : !data?.length ? <Empty text={t('noChats')} icon="chat" /> : (
        <Card pad={0} style={{ paddingHorizontal: 16 }}>
          {data.map((g, i) => (
            <View key={g.id}>
              {i > 0 && <Divider />}
              <ListRow icon="users" title={g.name}
                sub={[g.events ? L(g.events.title_en, g.events.title_ar) : null, `${g.group_members?.length ?? 1} ${t('members')}`].filter(Boolean).join(' · ')}
                onPress={() => router.push(`/chat/${g.id}`)} />
            </View>
          ))}
        </Card>
      )}
    </ScrollView>
  );
}
