import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Icon } from '../../src/components/Icon';
import { Button, Card, ErrorText, Input, Loading, Row, Screen, T } from '../../src/components/ui';
import { fetchTicket, rpc, useQuery } from '../../src/lib/data';
import { TKey, useI18n } from '../../src/lib/i18n';
import { errorKey } from '../../src/lib/supabase';
import { useTheme } from '../../src/lib/theme';

export default function Send() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme(); const { t, L } = useI18n();
  const { data: tk } = useQuery(() => fetchTicket(id!), [id]);
  const [u, setU] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  if (!tk) return <Screen title={t('sendTicket')}><Loading /></Screen>;
  const send = async () => {
    setBusy(true); setErr(null);
    try { await rpc('send_ticket', { p_ticket: tk.id, p_username: u.trim().replace(/^@/, '') }); router.replace('/tickets'); }
    catch (x) { setErr(t(errorKey(x) as TKey)); } finally { setBusy(false); }
  };
  return (
    <Screen title={t('sendTicket')} bottom={<><ErrorText text={err} /><Button label={t('sendTicket')} icon="send" onPress={send} loading={busy} disabled={u.trim().length < 3} /></>}>
      <Card style={{ gap: 4 }}><T size={18} w="semibold">{L(tk.events.title_en, tk.events.title_ar)}</T><T size={13} color={c.text2}>{L(tk.ticket_types.name_en, tk.ticket_types.name_ar)} · {tk.code}</T></Card>
      <Input label={t('friendUsername')} value={u} onChangeText={setU} placeholder="@username" autoFocus />
      <Card style={{ backgroundColor: c.app }}><Row gap={10} align="flex-start"><Icon name="shield" color={c.link} /><T size={13} color={c.text2} style={{ flex: 1 }}>{t('sendNote')}</T></Row></Card>
    </Screen>
  );
}
