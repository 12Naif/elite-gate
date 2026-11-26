import { router } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, StyleProp, Text, TextInput, TextProps, TextStyle, View, ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useI18n } from '../lib/i18n';
import { font, useTheme } from '../lib/theme';
import { Icon, IconName } from './Icon';

type W = 'regular' | 'medium' | 'semibold' | 'bold';

export function T({ children, size = 15, w = 'regular', color, style, center, ...rest }:
  TextProps & { size?: number; w?: W; color?: string; center?: boolean; style?: StyleProp<TextStyle> }) {
  const { c } = useTheme(); const { rtl } = useI18n();
  return (
    <Text {...rest} style={[{ fontFamily: font[w], fontSize: size, lineHeight: Math.round(size * 1.55), color: color ?? c.text,
      textAlign: center ? 'center' : rtl ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' }, style]}>{children}</Text>
  );
}

/** Horizontal row that mirrors automatically in Arabic */
export function Row({ children, gap = 0, style, align = 'center', justify }:
  { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle>; align?: ViewStyle['alignItems']; justify?: ViewStyle['justifyContent'] }) {
  const { rtl } = useI18n();
  return <View style={[{ flexDirection: rtl ? 'row-reverse' : 'row', alignItems: align, gap, justifyContent: justify }, style]}>{children}</View>;
}
/** Column whose children align to the reading start */
export function Col({ children, gap = 0, style }: { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  const { rtl } = useI18n();
  return <View style={[{ gap, alignItems: rtl ? 'flex-end' : 'flex-start' }, style]}>{children}</View>;
}

export function Card({ children, style, onPress, pad = 16 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; pad?: number }) {
  const { c } = useTheme();
  const s: StyleProp<ViewStyle> = [{ backgroundColor: c.card, borderRadius: 14, padding: pad }, style];
  return onPress ? <Pressable onPress={onPress} style={({ pressed }) => [s, pressed && { opacity: 0.85 }]}>{children}</Pressable> : <View style={s}>{children}</View>;
}

export function Button({ label, onPress, kind = 'primary', loading, disabled, icon, style }:
  { label: string; onPress?: () => void; kind?: 'primary' | 'outline' | 'danger' | 'ghost'; loading?: boolean; disabled?: boolean; icon?: IconName; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  const bg = kind === 'primary' ? c.action : kind === 'danger' ? c.danger : 'transparent';
  const fg = kind === 'primary' || kind === 'danger' ? '#fff' : c.link;
  return (
    <Pressable onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [{ height: 54, borderRadius: 14, backgroundColor: bg, alignItems: 'center', justifyContent: 'center',
        borderWidth: kind === 'outline' ? 1.5 : 0, borderColor: c.link, opacity: disabled ? 0.45 : pressed ? 0.85 : 1, paddingHorizontal: 18 }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : (
        <Row gap={8}>{icon && <Icon name={icon} color={fg} size={20} />}<T w="semibold" color={fg} size={16}>{label}</T></Row>
      )}
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} style={{ paddingHorizontal: 16, height: 38, borderRadius: 999, justifyContent: 'center',
      backgroundColor: active ? c.action : c.card, borderWidth: active ? 0 : 1, borderColor: c.border }}>
      <T size={14} w="medium" color={active ? '#fff' : c.text}>{label}</T>
    </Pressable>
  );
}

export function Pill({ label, tone = 'neutral', icon }: { label: string; tone?: 'success' | 'danger' | 'neutral' | 'brand'; icon?: IconName }) {
  const { c } = useTheme();
  const map = { success: [c.successBg, c.success], danger: [c.dangerBg, c.danger], neutral: [c.app, c.text2], brand: [c.secondary, '#fff'] } as const;
  const [bg, fg] = map[tone];
  return (
    <Row gap={4} style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' }}>
      {icon && <Icon name={icon} size={13} color={fg} />}<T size={12} w="semibold" color={fg}>{label}</T>
    </Row>
  );
}

export function IconBox({ name, bg, color, size = 40 }: { name: IconName; bg?: string; color?: string; size?: number }) {
  const { c } = useTheme();
  return <View style={{ width: size, height: size, borderRadius: 12, backgroundColor: bg ?? c.surface, alignItems: 'center', justifyContent: 'center' }}>
    <Icon name={name} size={size * 0.5} color={color ?? c.text} /></View>;
}

export function Divider() { const { c } = useTheme(); return <View style={{ height: 1, backgroundColor: c.border }} />; }

export function ListRow({ icon, title, sub, onPress, right, danger }:
  { icon?: IconName; title: string; sub?: string; onPress?: () => void; right?: React.ReactNode; danger?: boolean }) {
  const { c } = useTheme(); const { rtl } = useI18n();
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, paddingVertical: 12 })}>
      <Row gap={14}>
        {icon && <IconBox name={icon} bg={danger ? c.dangerBg : undefined} color={danger ? c.danger : undefined} />}
        <View style={{ flex: 1 }}>
          <T size={16} w="medium" color={danger ? c.danger : c.text}>{title}</T>
          {!!sub && <T size={13} color={c.text2}>{sub}</T>}
        </View>
        {right ?? (onPress ? <Icon name="next" size={20} color={c.muted} flip={rtl} /> : null)}
      </Row>
    </Pressable>
  );
}

/** Screen with fixed header (back button) and scrolling body; optional fixed bottom bar */
export function Screen({ title, children, back = true, bottom, scroll = true, right, padded = true }:
  { title?: string; children: React.ReactNode; back?: boolean; bottom?: React.ReactNode; scroll?: boolean; right?: React.ReactNode; padded?: boolean }) {
  const { c } = useTheme(); const { rtl } = useI18n(); const ins = useSafeAreaInsets();
  const Body = scroll ? ScrollView : View;
  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      {title !== undefined && (
        <View style={{ paddingTop: ins.top + 8, paddingHorizontal: 20, paddingBottom: 8, backgroundColor: c.surface }}>
          <Row justify="space-between" style={{ height: 44 }}>
            {back ? <RoundBtn icon="back" flip={rtl} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} /> : <View style={{ width: 44 }} />}
            <T size={18} w="semibold" center style={{ flex: 1 }} numberOfLines={1}>{title}</T>
            {right ?? <View style={{ width: 44 }} />}
          </Row>
        </View>
      )}
      <Body style={{ flex: 1 }} contentContainerStyle={scroll ? { padding: padded ? 20 : 0, gap: 16, paddingBottom: 40 } : undefined}
        keyboardShouldPersistTaps="handled">
        {children}
      </Body>
      {bottom && <View style={{ backgroundColor: c.card, padding: 20, paddingBottom: ins.bottom + 16, borderTopWidth: 1, borderColor: c.border, gap: 10 }}>{bottom}</View>}
    </View>
  );
}

export function RoundBtn({ icon, onPress, flip }: { icon: IconName; onPress?: () => void; flip?: boolean }) {
  const { c } = useTheme();
  return <Pressable onPress={onPress} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>
    <Icon name={icon} size={22} color={c.text} flip={flip} /></Pressable>;
}

export function Input({ value, onChangeText, placeholder, keyboardType, autoFocus, label, multiline, secure }:
  { value: string; onChangeText: (s: string) => void; placeholder?: string; keyboardType?: any; autoFocus?: boolean; label?: string; multiline?: boolean; secure?: boolean }) {
  const { c } = useTheme(); const { rtl } = useI18n();
  return (
    <View style={{ gap: 6 }}>
      {label && <T size={13} w="medium" color={c.text2}>{label}</T>}
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={c.muted}
        keyboardType={keyboardType} autoFocus={autoFocus} autoCapitalize="none" multiline={multiline} secureTextEntry={secure}
        style={{ backgroundColor: c.card, borderRadius: 14, borderWidth: 1, borderColor: c.border, paddingHorizontal: 16, paddingVertical: 14,
          minHeight: multiline ? 100 : undefined, fontFamily: font.regular, fontSize: 16, color: c.text, textAlign: rtl ? 'right' : 'left', textAlignVertical: multiline ? 'top' : 'center' }} />
    </View>
  );
}

export function Loading() { const { c } = useTheme(); return <View style={{ padding: 40, alignItems: 'center' }}><ActivityIndicator color={c.action} /></View>; }
export function Empty({ text, icon = 'ticket' }: { text: string; icon?: IconName }) {
  const { c } = useTheme();
  return <View style={{ alignItems: 'center', gap: 10, padding: 32 }}><IconBox name={icon} size={56} /><T center color={c.text2}>{text}</T></View>;
}
export function ErrorText({ text }: { text?: string | null }) {
  const { c } = useTheme(); if (!text) return null;
  return <View style={{ backgroundColor: c.dangerBg, borderRadius: 12, padding: 12 }}><T size={14} color={c.danger}>{text}</T></View>;
}

/** Event visual: uploaded photo if available, otherwise a branded poster */
export function Poster({ ev, height = 180, radius = 14, children }: { ev: { image_url?: string | null; color: string; category: string }; height?: number; radius?: number; children?: React.ReactNode }) {
  const { Image } = require('react-native');
  const glyph: Record<string, IconName> = { music: 'star', sports: 'shield', shows: 'users', gaming: 'scan', camping: 'moon', podcasts: 'chat' };
  return (
    <View style={{ height, borderRadius: radius, overflow: 'hidden', backgroundColor: ev.color }}>
      {ev.image_url ? <Image source={{ uri: ev.image_url }} style={StyleSheet.absoluteFill} /> : (
        <>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs><LinearGradient id="g" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={ev.color} /><Stop offset="1" stopColor="#0F1426" /></LinearGradient></Defs>
            <Rect width="100%" height="100%" fill="url(#g)" />
          </Svg>
          <View style={{ position: 'absolute', right: -20, bottom: -30, opacity: 0.18 }}>
            <Icon name={glyph[ev.category] ?? 'ticket'} size={height * 0.95} color="#fff" />
          </View>
        </>
      )}
      {children}
    </View>
  );
}

export function Stars({ value, size = 16, onChange }: { value: number; size?: number; onChange?: (n: number) => void }) {
  const { c } = useTheme();
  return <Row gap={size > 24 ? 10 : 2}>{[1, 2, 3, 4, 5].map(i => (
    <Pressable key={i} onPress={() => onChange?.(i)} disabled={!onChange}>
      <Icon name="star" size={size} color={i <= value ? c.star : c.muted} fill={i <= value ? c.star : 'none'} />
    </Pressable>))}</Row>;
}
