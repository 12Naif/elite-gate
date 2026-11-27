import { Tabs } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../../src/components/Icon';
import { T } from '../../src/components/ui';
import { useI18n } from '../../src/lib/i18n';
import { useTheme } from '../../src/lib/theme';

// Figma "Tab Bar": Home · Explore · Tickets · Saved · Profile — active icon pink, label dark
const items: { name: string; icon: IconName; en: string; ar: string }[] = [
  { name: 'index', icon: 'home', en: 'Home', ar: 'الرئيسية' },
  { name: 'explore', icon: 'explore', en: 'Explore', ar: 'استكشف' },
  { name: 'tickets', icon: 'ticket', en: 'Tickets', ar: 'تذاكري' },
  { name: 'saved', icon: 'heart', en: 'Saved', ar: 'المحفوظة' },
  { name: 'profile', icon: 'user', en: 'Profile', ar: 'حسابي' },
];

export default function TabsLayout() {
  const { c } = useTheme(); const { L, rtl } = useI18n(); const ins = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.surface } }}
      tabBar={({ state, navigateToTab }) => (
        <View style={{ flexDirection: rtl ? 'row-reverse' : 'row', justifyContent: 'space-between', backgroundColor: c.card, borderTopWidth: 1, borderColor: c.border,
          paddingTop: 10, paddingHorizontal: 28, paddingBottom: Math.max(ins.bottom, 14) + 6 }}>
          {items.map((it) => {
            const idx = state.routes.findIndex(r => r.name === it.name);
            const on = state.index === idx;
            return (
              <Pressable key={it.name} onPress={() => idx >= 0 && navigateToTab(state.routes[idx].key)} style={{ alignItems: 'center', gap: 4, minWidth: 44 }}>
                <Icon name={it.icon} color={on ? c.iconActive : c.tabIcon} size={24} />
                <T size={10} w="semibold" color={on ? c.text : c.muted} center>{L(it.en, it.ar)}</T>
              </Pressable>
            );
          })}
        </View>
      )}>
      {items.map(it => <Tabs.Screen key={it.name} name={it.name} />)}
    </Tabs>
  );
}
