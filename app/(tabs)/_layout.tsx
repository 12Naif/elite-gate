import { Tabs } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../../src/components/Icon';
import { T } from '../../src/components/ui';
import { TKey, useI18n } from '../../src/lib/i18n';
import { useTheme } from '../../src/lib/theme';

const items: { name: string; icon: IconName; label: TKey }[] = [
  { name: 'index', icon: 'home', label: 'home' },
  { name: 'map', icon: 'map', label: 'map' },
  { name: 'tickets', icon: 'ticket', label: 'tickets' },
  { name: 'chats', icon: 'chat', label: 'chats' },
  { name: 'profile', icon: 'user', label: 'profile' },
];

export default function TabsLayout() {
  const { c } = useTheme(); const { t, rtl } = useI18n(); const ins = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.surface } }}
      tabBar={({ state, navigateToTab }) => (
        <View style={{ flexDirection: rtl ? 'row-reverse' : 'row', backgroundColor: c.nav, borderTopWidth: 1, borderColor: c.border,
          paddingTop: 8, paddingBottom: Math.max(ins.bottom, 10) }}>
          {items.map((it) => {
            const idx = state.routes.findIndex(r => r.name === it.name);
            const on = state.index === idx;
            const col = on ? c.secondary : c.muted;
            return (
              <Pressable key={it.name} onPress={() => idx >= 0 && navigateToTab(state.routes[idx].key)} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
                <Icon name={it.icon} color={col} size={24} />
                <T size={11} w={on ? 'semibold' : 'medium'} color={col} center>{t(it.label)}</T>
              </Pressable>
            );
          })}
        </View>
      )}>
      {items.map(it => <Tabs.Screen key={it.name} name={it.name} />)}
    </Tabs>
  );
}
