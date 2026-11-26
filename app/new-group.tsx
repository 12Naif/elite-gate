import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Button, Chip, ErrorText, Input, Row, Screen, T } from '../src/components/ui';
import { fetchEvents, rpc, useQuery } from '../src/lib/data';
import { useI18n } from '../src/lib/i18n';
import { useTheme } from '../src/lib/theme';

export default function NewGroup() {
  const { c } = useTheme(); const { t, L } = useI18n();
  const { data: events } = useQuery(fetchEvents);
  const [name, setName] = useState(''); const [friends, setFriends] = useState(''); const [ev, setEv] = useState<string | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const create = async () => {
    setBusy(true); setErr(null);
    try {
      const users = friends.split(/[,،\s]+/).map(s => s.trim().replace(/^@/, '')).filter(Boolean);
      const g = await rpc<string>('create_group', { p_name: name.trim(), p_event: ev, p_usernames: users });
      router.replace(`/chat/${g}`);
    } catch { setErr(t('generic_error')); } finally { setBusy(false); }
  };
  return (
    <Screen title={t('newGroup')} bottom={<><ErrorText text={err} /><Button label={t('create')} onPress={create} loading={busy} disabled={name.trim().length < 2} /></>}>
      <Input label={t('groupName')} value={name} onChangeText={setName} placeholder="Riyadh Music crew 🎸" autoFocus />
      <Input label={t('addFriends')} value={friends} onChangeText={setFriends} placeholder="saad_1a2b, faisal_9c8d" />
      <T size={13} w="medium" color={c.text2}>{t('linkEvent')}</T>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        {(events ?? []).filter(e => new Date(e.starts_at) > new Date()).map(e =>
          <Chip key={e.id} label={L(e.title_en, e.title_ar)} active={ev === e.id} onPress={() => setEv(ev === e.id ? null : e.id)} />)}
      </Row>
    </Screen>
  );
}
