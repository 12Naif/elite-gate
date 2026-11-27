import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Icon } from '../src/components/Icon';
import { BottomBar, Button, Card, Chip, ErrorText, Input, Label, ListRow, Perforation, Row, Screen, T } from '../src/components/ui';
import { fetchMyTickets, rpc, useQuery } from '../src/lib/data';
import { sar, TKey, useI18n } from '../src/lib/i18n';
import { useSession } from '../src/lib/session';
import { errorKey, supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

const REASONS = [['Don’t attend events anymore', 'ما عاد أحضر فعاليات'], ['Too many notifications', 'إشعارات كثيرة'], ['Have another account', 'عندي حساب ثاني'], ['Other', 'سبب آخر']];

export default function DeleteAccount() {
  const { c } = useTheme(); const { t, L, lang } = useI18n(); const { profile } = useSession();
  const { data: tickets } = useQuery(fetchMyTickets);
  const [txt, setTxt] = useState(''); const [reason, setReason] = useState<number | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const active = (tickets ?? []).filter(t => t.status === 'active' || t.status === 'listed').length;
  const bal = Number(profile?.wallet_balance ?? 0);
  const del = async () => {
    setBusy(true); setErr(null);
    try { await rpc('delete_account'); await supabase.auth.signOut(); }
    catch (x) { setErr(t(errorKey(x) as TKey)); } finally { setBusy(false); }
  };
  return (
    <Screen title={L('Delete account', 'حذف الحساب')} bottom={<BottomBar column>
      <ErrorText text={err} />
      <Button kind="danger" label={L('Delete my account', 'احذف حسابي')} onPress={del} loading={busy} disabled={txt.trim() !== 'DELETE'} />
      <Button kind="ghost" label={L('Keep my account', 'خلّ حسابي')} onPress={() => router.back()} />
    </BottomBar>}>
      <View style={{ backgroundColor: c.dangerBg, borderRadius: 14, padding: 16 }}>
        <Row gap={12} align="flex-start"><Icon name="alert" color={c.danger} />
          <View style={{ flex: 1, gap: 4 }}>
            <T size={17} w="semibold" color={c.danger}>{L('This can’t be undone', 'ما ينفع التراجع')}</T>
            <T size={13} color={c.text2}>{L('Your account, saved events, chats and wallet history will be permanently deleted.', 'بينحذف حسابك ومحفوظاتك ومحادثاتك وسجل محفظتك نهائيًا.')}</T>
          </View>
        </Row>
      </View>
      <Card style={{ gap: 4, overflow: 'hidden' }}>
        <T size={17} w="semibold">{L('Before you go', 'قبل لا تمشي')}</T>
        <ListRow icon="ticket" title={L(`${active} active ${active === 1 ? 'ticket' : 'tickets'}`, `${active} تذاكر فعّالة`)}
          sub={active ? L('Resell or send them to a friend first', 'أعد بيعها أو أرسلها لخويك أول') : L('Nothing to move', 'ما فيه شيء تنقله')} onPress={active ? () => router.push('/resale') : undefined} />
        <Perforation notch={24} inset={16} />
        <ListRow icon="wallet" title={`${L('Wallet', 'المحفظة')} · ${sar(bal, lang)}`}
          sub={bal > 0 ? L('This balance will be lost', 'هذا الرصيد بيضيع') : L('No balance', 'ما فيه رصيد')} onPress={() => router.push('/wallet')} />
      </Card>
      <Label>{L('Why are you leaving? (optional)', 'ليش تبي تحذف؟ (اختياري)')}</Label>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>{REASONS.map((r, i) => <Chip key={i} label={L(r[0], r[1])} active={reason === i} onPress={() => setReason(reason === i ? null : i)} />)}</Row>
      <Input label={L('Type DELETE to confirm', 'اكتب DELETE للتأكيد')} value={txt} onChangeText={setTxt} placeholder="DELETE" big />
    </Screen>
  );
}
