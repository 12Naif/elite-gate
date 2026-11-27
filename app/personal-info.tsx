import React, { useEffect, useState } from 'react';
import { BottomBar, Button, ErrorText, Input, Screen, T } from '../src/components/ui';
import { useI18n } from '../src/lib/i18n';
import { useSession } from '../src/lib/session';
import { supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

export default function PersonalInfo() {
  const { c } = useTheme(); const { L } = useI18n(); const { profile, session, refreshProfile } = useSession();
  const [name, setName] = useState(profile?.full_name ?? ''); const [user, setUser] = useState(profile?.username ?? '');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState<string | null>(null); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  useEffect(() => { setName(profile?.full_name ?? ''); setUser(profile?.username ?? ''); }, [profile?.id]);
  const save = async () => {
    setErr(null); setMsg(null); setBusy(true);
    const { error } = await supabase.from('profiles').update({ full_name: name.trim(), username: user.trim().toLowerCase().replace(/[^a-z0-9_]/g, '') }).eq('id', profile!.id);
    setBusy(false);
    if (error) setErr(error.code === '23505' ? L('That username is taken.', 'اسم المستخدم مأخوذ.') : L('Couldn’t save. Try again.', 'تعذّر الحفظ. جرّب مرة ثانية.'));
    else {
      if (pw) { const r = await supabase.auth.updateUser({ password: pw }); if (r.error) { setErr(r.error.message); return; } setPw(''); }
      setMsg(L('Saved', 'تم الحفظ')); refreshProfile();
    }
  };
  return (
    <Screen title={L('Personal info', 'المعلومات الشخصية')} bottom={<BottomBar column><ErrorText text={err} />
      <Button label={L('Save changes', 'احفظ التغييرات')} onPress={save} loading={busy} disabled={name.trim().length < 2 || user.trim().length < 3 || (pw.length > 0 && pw.length < 6)} /></BottomBar>}>
      <Input label={L('Full name', 'الاسم الكامل')} value={name} onChangeText={setName} />
      <Input label={L('Username (friends use it to send you tickets)', 'اسم المستخدم (أخوياك يرسلون لك التذاكر فيه)')} value={user} onChangeText={setUser} />
      <Input label={L('Email', 'الإيميل')} value={session?.user.email ?? ''} onChangeText={() => {}} editable={false} />
      <Input label={L('New password (leave empty to keep)', 'كلمة مرور جديدة (اتركها فاضية لو ما تبي تغيّر)')} value={pw} onChangeText={setPw} secure placeholder="••••••" />
      {msg && <T size={13} color={c.success}>{msg}</T>}
    </Screen>
  );
}
