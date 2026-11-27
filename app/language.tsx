import React from 'react';
import { View } from 'react-native';
import { Icon } from '../src/components/Icon';
import { Card, Divider, ListRow, Screen } from '../src/components/ui';
import { useI18n } from '../src/lib/i18n';
import { useSession } from '../src/lib/session';
import { supabase } from '../src/lib/supabase';
import { useTheme } from '../src/lib/theme';

export default function Language() {
  const { c } = useTheme(); const { L, lang, setLang } = useI18n(); const { profile } = useSession();
  const choose = (l: 'en' | 'ar') => { setLang(l); if (profile) supabase.from('profiles').update({ lang: l }).eq('id', profile.id); };
  const Opt = ({ l, title, sub }: { l: 'en' | 'ar'; title: string; sub: string }) => (
    <ListRow icon="globe" title={title} sub={sub} onPress={() => choose(l)}
      right={<View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: lang === l ? c.action : 'transparent', borderWidth: lang === l ? 0 : 1.5, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
        {lang === l && <Icon name="check" size={16} color="#fff" />}</View>} />
  );
  return (
    <Screen title={L('Language', 'اللغة')}>
      <Card pad={0} style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
        <Opt l="ar" title="العربية" sub="Arabic" />
        <Divider />
        <Opt l="en" title="English" sub="الإنجليزية" />
      </Card>
    </Screen>
  );
}
