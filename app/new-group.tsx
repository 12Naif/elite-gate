import { router } from 'expo-router';
import React, { useState } from 'react';
import { BottomBar, Button, Chip, ErrorText, Input, Label, Row, Screen } from '../src/components/ui';
import { fetchEvents, rpc, useQuery } from '../src/lib/data';
import { useI18n } from '../src/lib/i18n';

export default function NewGroup() {
  const { L } = useI18n();
  const { data: events } = useQuery(fetchEvents);
  const [name, setName] = useState(''); const [friends, setFriends] = useState(''); const [ev, setEv] = useState<string | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const create = async () => {
    setBusy(true); setErr(null);
    try {
      const users = friends.split(/[,،\s]+/).map(s => s.trim().replace(/^@/, '')).filter(Boolean);
      const g = await rpc<string>('create_group', { p_name: name.trim(), p_event: ev, p_usernames: users });
      router.replace(`/chat/${g}`);
    } catch { setErr(L('Couldn’t create the group. Check the usernames and try again.', 'تعذّر إنشاء القروب. تأكد من أسماء المستخدمين وجرّب مرة ثانية.')); } finally { setBusy(false); }
  };
  return (
    <Screen title={L('New group', 'قروب جديد')} bottom={<BottomBar column><ErrorText text={err} />
      <Button label={L('Create group', 'أنشئ القروب')} onPress={create} loading={busy} disabled={name.trim().length < 2} /></BottomBar>}>
      <Input label={L('Group name', 'اسم القروب')} value={name} onChangeText={setName} placeholder="Riyadh Music crew 🎸" autoFocus />
      <Input label={L('Add friends by @username (comma separated)', 'أضف أخوياك بـ @اسم_المستخدم (افصل بفاصلة)')} value={friends} onChangeText={setFriends} placeholder="saad_1a2b, faisal_9c8d" />
      <Label>{L('Link to an event (optional)', 'اربطه بفعالية (اختياري)')}</Label>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        {(events ?? []).filter(e => new Date(e.starts_at) > new Date()).map(e =>
          <Chip key={e.id} label={L(e.title_en, e.title_ar)} active={ev === e.id} onPress={() => setEv(ev === e.id ? null : e.id)} />)}
      </Row>
    </Screen>
  );
}
