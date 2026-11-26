import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { Icon } from '../src/components/Icon';
import { Button, T } from '../src/components/ui';
import { useI18n } from '../src/lib/i18n';
import { useTheme } from '../src/lib/theme';

export default function Confirmed() {
  const { c } = useTheme(); const { t } = useI18n();
  return (
    <View style={{ flex: 1, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 18 }}>
      <View style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: c.successBg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="check" size={56} color={c.success} /></View>
      <T size={26} w="bold" center>{t('bookingConfirmed')}</T>
      <Button style={{ alignSelf: 'stretch' }} label={t('viewTickets')} onPress={() => router.replace('/tickets')} />
    </View>
  );
}
