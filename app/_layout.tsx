import { Cairo_400Regular, Cairo_500Medium, Cairo_600SemiBold, Cairo_700Bold, useFonts } from '@expo-google-fonts/cairo';
import { Redirect, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Loading } from '../src/components/ui';
import { I18nProvider } from '../src/lib/i18n';
import { SessionProvider, useSession } from '../src/lib/session';
import { ThemeProvider, useTheme } from '../src/lib/theme';
import { SavedProvider } from '../src/lib/saved';

function Gate() {
  const { session, loading } = useSession();
  const { c, isDark } = useTheme();
  const seg = useSegments();
  if (loading) return <View style={{ flex: 1, backgroundColor: c.surface }}><Loading /></View>;
  const inAuth = seg[0] === 'sign-in';
  if (!session && !inAuth) return <Redirect href="/sign-in" />;
  if (session && inAuth) return <Redirect href="/" />;
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.surface } }} />
    </>
  );
}

export default function Root() {
  const [loaded] = useFonts({ Cairo_400Regular, Cairo_500Medium, Cairo_600SemiBold, Cairo_700Bold });
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider><I18nProvider><SessionProvider><SavedProvider><Gate /></SavedProvider></SessionProvider></I18nProvider></ThemeProvider>
    </SafeAreaProvider>
  );
}
