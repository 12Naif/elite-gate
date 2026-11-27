import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Badge, Card, Divider, Label, ListRow, Screen, Toggle } from '../src/components/ui';
import { useI18n } from '../src/lib/i18n';
import { useSession } from '../src/lib/session';
import { useTheme } from '../src/lib/theme';

export default function Settings() {
  const { isDark, setMode } = useTheme(); const { L, lang } = useI18n(); const { session } = useSession();
  const [notif, setNotif] = useState(true);
  useEffect(() => { AsyncStorage.getItem('notif').then(v => v && setNotif(v === '1')); }, []);
  const setN = (v: boolean) => { setNotif(v); AsyncStorage.setItem('notif', v ? '1' : '0'); };
  const verified = !!session?.user.email_confirmed_at;
  return (
    <Screen title={L('Settings', 'الإعدادات')}>
      <Label>{L('Preferences', 'التفضيلات')}</Label>
      <Card pad={0} style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
        <ListRow icon="globe" title={L('Language', 'اللغة')} sub={lang === 'ar' ? 'العربية' : 'English'} onPress={() => router.push('/language')} />
        <Divider />
        <ListRow icon="moon" title={L('Dark mode', 'الوضع الليلي')} sub={L('Easier on the eyes at night', 'أريح للعين في الليل')} right={<Toggle value={isDark} onChange={v => setMode(v ? 'dark' : 'light')} />} />
        <Divider />
        <ListRow icon="bell" title={L('Notifications', 'الإشعارات')} sub={L('Event alerts and reminders', 'تنبيهات وتذكيرات الفعاليات')} right={<Toggle value={notif} onChange={setN} />} />
      </Card>
      <Label>{L('Account', 'الحساب')}</Label>
      <Card pad={0} style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
        <ListRow icon="user" title={L('Personal info', 'المعلومات الشخصية')} sub={L('Name and username', 'الاسم واسم المستخدم')} onPress={() => router.push('/personal-info')} />
        <Divider />
        <ListRow icon="verified" title={L('Email', 'الإيميل')} sub={session?.user.email ?? ''}
          right={<Badge tone={verified ? 'success' : 'neutral'} label={verified ? L('Verified', 'موثّق') : L('Unverified', 'غير موثّق')} />} />
      </Card>
      <Label>{L('Danger zone', 'منطقة الخطر')}</Label>
      <Card pad={0} style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
        <ListRow icon="trash" danger title={L('Delete account', 'حذف الحساب')} sub={L('Permanently remove your data', 'حذف بياناتك نهائيًا')} onPress={() => router.push('/delete-account')} />
      </Card>
      <View style={{ height: 8 }} />
    </Screen>
  );
}
