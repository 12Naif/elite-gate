import { router } from 'expo-router';
import React, { useState } from 'react';
import { Icon } from '../src/components/Icon';
import { Button, Card, ErrorText, Input, Row, Screen, T } from '../src/components/ui';
import { rpc } from '../src/lib/data';
import { TKey, useI18n } from '../src/lib/i18n';
import { errorKey, supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

export default function DeleteAccount() {
  const { c } = useTheme(); const { t } = useI18n();
  const [txt, setTxt] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const del = async () => {
    setBusy(true); setErr(null);
    try { await rpc('delete_account'); await supabase.auth.signOut(); }
    catch (x) { setErr(t(errorKey(x) as TKey)); } finally { setBusy(false); }
  };
  return (
    <Screen title={t('deleteAccount')} bottom={<>
      <ErrorText text={err} />
      <Button kind="danger" label={t('deleteMyAccount')} onPress={del} loading={busy} disabled={txt.trim() !== 'DELETE'} />
      <Button kind="ghost" label={t('keep')} onPress={() => router.back()} />
    </>}>
      <Card style={{ backgroundColor: c.dangerBg }}><Row gap={12} align="flex-start"><Icon name="alert" color={c.danger} />
        <T color={c.danger} style={{ flex: 1 }}>{t('deleteWarn')}</T></Row></Card>
      <Card><Row gap={12} align="flex-start"><Icon name="ticket" color={c.text2} /><T color={c.text2} style={{ flex: 1 }}>{t('deleteNeedsNoTickets')}</T></Row></Card>
      <Input label={t('typeDelete')} value={txt} onChangeText={setTxt} placeholder="DELETE" />
    </Screen>
  );
}
