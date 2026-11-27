import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

// Tokens mirror the Figma "Color" collection (Light / Dark modes)
const light = {
  surface: '#EFF1F2', app: '#E7E9EB', card: '#FFFFFF', nav: '#F6F6F7',
  text: '#303030', text2: '#5E5E5E', muted: '#919191', onAction: '#FFFFFF',
  link: '#2181B0', action: '#2181B0', secondary: '#FF71C8', price: '#DB0086', border: '#E2E2E2',
  successBg: '#D1FAE5', success: '#065F46', dangerBg: '#FEF2F2', danger: '#DC2626', warning: '#FBBF24',
  brand: '#0F1426', star: '#FBBF24',
  tintBlue: '#EBF5FE', tintPink: '#FFF0F9', iconActive: '#FF29AC', onHighlight: '#000000', tabIcon: '#303030', ticketDark: '#0F1426',
};
const dark: typeof light = {
  surface: '#0F1426', app: '#242D4C', card: '#1A213A', nav: '#1A213A',
  text: '#F9F9FA', text2: '#B0B7BE', muted: '#7E848A', onAction: '#FFFFFF',
  link: '#33B9F9', action: '#2181B0', secondary: '#FF71C8', price: '#FF8FD4', border: '#303A5C',
  successBg: '#022C22', success: '#6EE7B7', dangerBg: '#450A0A', danger: '#FCA5A5', warning: '#FBBF24',
  brand: '#242D4C', star: '#FBBF24',
  tintBlue: '#1C2E4D', tintPink: '#3A1F36', iconActive: '#FF71C8', onHighlight: '#000000', tabIcon: '#B0B7BE', ticketDark: '#242D4C',
};
export type Colors = typeof light;
type Mode = 'system' | 'light' | 'dark';

const Ctx = createContext<{ c: Colors; isDark: boolean; mode: Mode; setMode: (m: Mode) => void }>({
  c: light, isDark: false, mode: 'light', setMode: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const sys = useColorScheme();
  const [mode, setModeState] = useState<Mode>('light');
  // Light by default (as in Figma). Old 'system' values from earlier builds become light.
  useEffect(() => { AsyncStorage.getItem('theme').then(v => v === 'dark' && setModeState('dark')); }, []);
  const setMode = (m: Mode) => { setModeState(m); AsyncStorage.setItem('theme', m); };
  const isDark = mode === 'dark' || (mode === 'system' && sys === 'dark');
  const value = useMemo(() => ({ c: isDark ? dark : light, isDark, mode, setMode }), [isDark, mode]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);

export const font = {
  regular: 'Cairo_400Regular', medium: 'Cairo_500Medium', semibold: 'Cairo_600SemiBold', bold: 'Cairo_700Bold',
};
