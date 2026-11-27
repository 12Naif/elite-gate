// Shared building blocks — each one mirrors a component in the Figma file "00 · Components"
import { router } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator, Image, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextProps, TextStyle, View, ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { EventRow } from '../lib/data';
import { fmtDate, fmtTime, sar, useI18n } from '../lib/i18n';
import { eventImage } from '../lib/images';
import { font, useTheme } from '../lib/theme';
import { Icon, IconName } from './Icon';

type W = 'regular' | 'medium' | 'semibold' | 'bold';
// line heights taken from the Figma text boxes (Cairo)
const LH: Record<number, number> = { 10: 14, 11: 16, 12: 20, 13: 20, 14: 22, 15: 23, 16: 24, 17: 24, 18: 26, 20: 27, 22: 32, 24: 31, 30: 38, 34: 44, 40: 52 };

export function T({ children, size = 15, w = 'regular', color, style, center, ...rest }:
  TextProps & { size?: number; w?: W; color?: string; center?: boolean; style?: StyleProp<TextStyle> }) {
  const { c } = useTheme(); const { rtl } = useI18n();
  const lh = rtl ? Math.round(size * 1.6) : LH[size] ?? Math.round(size * 1.45);
  return (
    <Text {...rest} style={[{ fontFamily: font[w], fontSize: size, lineHeight: lh, color: color ?? c.text,
      textAlign: center ? 'center' : rtl ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' }, style]}>{children}</Text>
  );
}

/** Horizontal row that mirrors automatically in Arabic */
export function Row({ children, gap = 0, style, align = 'center', justify }:
  { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle>; align?: ViewStyle['alignItems']; justify?: ViewStyle['justifyContent'] }) {
  const { rtl } = useI18n();
  return <View style={[{ flexDirection: rtl ? 'row-reverse' : 'row', alignItems: align, gap, justifyContent: justify }, style]}>{children}</View>;
}
export function Col({ children, gap = 0, style }: { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  const { rtl } = useI18n();
  return <View style={[{ gap, alignItems: rtl ? 'flex-end' : 'flex-start' }, style]}>{children}</View>;
}
/** Horizontal scroller that starts from the right in Arabic */
export function HScroll({ children, gap = 8, pad = 24 }: { children: React.ReactNode; gap?: number; pad?: number }) {
  const { rtl } = useI18n();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={rtl ? { transform: [{ scaleX: -1 }] } : undefined}
      contentContainerStyle={{ paddingHorizontal: pad, gap }}>
      {React.Children.map(children, ch => ch && <View style={rtl ? { transform: [{ scaleX: -1 }] } : undefined}>{ch}</View>)}
    </ScrollView>
  );
}

export function Card({ children, style, onPress, pad = 16, radius = 14 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; pad?: number; radius?: number }) {
  const { c } = useTheme();
  const s: StyleProp<ViewStyle> = [{ backgroundColor: c.card, borderRadius: radius, padding: pad }, style];
  return onPress ? <Pressable onPress={onPress} style={({ pressed }) => [s, pressed && { opacity: 0.85 }]}>{children}</Pressable> : <View style={s}>{children}</View>;
}

/** Button — pill, 56 high, 15 SemiBold (Figma: Button) */
export function Button({ label, onPress, kind = 'primary', loading, disabled, icon, style }:
  { label: string; onPress?: () => void; kind?: 'primary' | 'outline' | 'danger' | 'ghost'; loading?: boolean; disabled?: boolean; icon?: IconName; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  const bg = kind === 'primary' ? c.action : kind === 'danger' ? c.danger : 'transparent';
  const fg = kind === 'primary' || kind === 'danger' ? '#fff' : c.link;
  return (
    <Pressable onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [{ height: kind === 'ghost' ? 36 : 56, borderRadius: 999, backgroundColor: bg, alignItems: 'center', justifyContent: 'center',
        borderWidth: kind === 'outline' ? 1.5 : 0, borderColor: c.link, opacity: disabled ? 0.45 : pressed ? 0.85 : 1, paddingHorizontal: 24 }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : (
        <Row gap={8}>{icon && <Icon name={icon} color={fg} size={20} />}<T w="semibold" color={fg} size={15}>{label}</T></Row>
      )}
    </Pressable>
  );
}

/** Chip — active: blue fill; idle: white with 1px border (Figma: Chip) */
export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} style={{ paddingHorizontal: 16, height: 38, borderRadius: 999, justifyContent: 'center',
      backgroundColor: active ? c.action : c.card, borderWidth: 1, borderColor: active ? c.action : c.border }}>
      <T size={13} color={active ? '#fff' : c.text}>{label}</T>
    </Pressable>
  );
}

/** Price Tag — pink pill, 10 SemiBold */
export function PriceTag({ label, style }: { label: string; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return <View style={[{ backgroundColor: c.secondary, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }, style]}>
    <T size={10} w="semibold" color={c.onHighlight}>{label}</T></View>;
}

/** Rating Badge — ★ 4.6 (128) or green "New" */
export function RatingBadge({ ev, onImage }: { ev: EventRow; onImage?: boolean }) {
  const { c } = useTheme(); const { L } = useI18n();
  const n = ev.stats?.review_count ?? 0;
  if (!n) return <Badge label={L('New', 'جديدة')} tone="success" />;
  return (
    <Row gap={4} style={{ backgroundColor: onImage ? c.card : c.surface, borderRadius: 999, paddingHorizontal: 8, height: 28, alignSelf: 'flex-start' }}>
      <Icon name="star" size={14} color={c.star} fill={c.star} />
      <T size={13} w="bold">{Number(ev.stats?.avg_rating ?? 0).toFixed(1)}</T><T size={12} color={c.muted}>({n})</T>
    </Row>
  );
}

/** Small status badge (Confirmed / Verified / New …) */
export function Badge({ label, tone = 'neutral', icon, small }: { label: string; tone?: 'success' | 'danger' | 'neutral' | 'blue'; icon?: IconName; small?: boolean }) {
  const { c } = useTheme();
  const map = { success: [c.successBg, c.success], danger: [c.dangerBg, c.danger], neutral: [c.surface, c.text2], blue: [c.app, c.link] } as const;
  const [bg, fg] = map[tone];
  return (
    <Row gap={4} style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 10, height: small ? 22 : 28, alignSelf: 'flex-start' }}>
      {icon && <Icon name={icon} size={14} color={fg} />}<T size={small ? 10 : 12} w="semibold" color={fg}>{label}</T>
    </Row>
  );
}
export const Pill = Badge;

/** Square icon tile used in lists */
export function IconBox({ name, bg, color, size = 40, radius = 12, icon = 20 }: { name: IconName; bg?: string; color?: string; size?: number; radius?: number; icon?: number }) {
  const { c } = useTheme();
  return <View style={{ width: size, height: size, borderRadius: radius, backgroundColor: bg ?? c.surface, alignItems: 'center', justifyContent: 'center' }}>
    <Icon name={name} size={icon} color={color ?? c.text} /></View>;
}

export function Divider() { const { c } = useTheme(); return <View style={{ height: 1, backgroundColor: c.border }} />; }

/** Dashed line with optional ticket notches cut into the card edges */
export function Perforation({ notch = 0, inset = 0, color, bg }: { notch?: number; inset?: number; color?: string; bg?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ height: Math.max(notch, 2), justifyContent: 'center', marginHorizontal: -inset }}>
      <View style={{ borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: color ?? c.border, marginHorizontal: notch ? notch / 2 + 14 : 0 }} />
      {!!notch && <>
        <View style={{ position: 'absolute', left: -notch / 2, width: notch, height: notch, borderRadius: notch / 2, backgroundColor: bg ?? c.surface }} />
        <View style={{ position: 'absolute', right: -notch / 2, width: notch, height: notch, borderRadius: notch / 2, backgroundColor: bg ?? c.surface }} />
      </>}
    </View>
  );
}

/** List row: icon tile + title/sub + chevron (Profile menu, Settings rows) */
export function ListRow({ icon, title, sub, onPress, right, danger, tint, py = 12 }:
  { icon?: IconName; title: string; sub?: string; onPress?: () => void; right?: React.ReactNode; danger?: boolean; tint?: 'blue' | 'grey' | 'green'; py?: number }) {
  const { c } = useTheme(); const { rtl } = useI18n();
  const bg = danger ? c.dangerBg : tint === 'blue' ? c.tintBlue : tint === 'green' ? c.successBg : c.surface;
  const fg = danger ? c.danger : tint === 'blue' ? c.link : tint === 'green' ? c.success : c.text;
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, paddingVertical: py })}>
      <Row gap={14}>
        {icon && <IconBox name={icon} bg={bg} color={fg} radius={tint === 'blue' ? 10 : 12} />}
        <View style={{ flex: 1 }}>
          <T size={17} w="medium" color={danger ? c.danger : c.text}>{title}</T>
          {!!sub && <T size={13} color={c.text2}>{sub}</T>}
        </View>
        {right ?? (onPress ? <Icon name="next" size={tint === 'blue' ? 20 : 24} color={c.muted} flip={rtl} /> : null)}
      </Row>
    </Pressable>
  );
}

/** Section label above grouped cards (Preferences, Account …) */
export function Label({ children }: { children: React.ReactNode }) {
  const { c } = useTheme(); return <T size={13} w="semibold" color={c.muted}>{children}</T>;
}

/** Icon Button — 44 round white */
export function RoundBtn({ icon, onPress, flip, color, fill, size = 44 }: { icon: IconName; onPress?: () => void; flip?: boolean; color?: string; fill?: string; size?: number }) {
  const { c } = useTheme();
  return <Pressable onPress={onPress} style={({ pressed }) => ({ width: size, height: size, borderRadius: size / 2, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}>
    <Icon name={icon} size={size > 40 ? 24 : 22} color={color ?? c.text} fill={fill} flip={flip} /></Pressable>;
}

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** Top Bar — fixed: back button, centered 20 SemiBold title, optional trailing button */
export function TopBar({ title, back = true, right }: { title: string; back?: boolean; right?: React.ReactNode }) {
  const { c } = useTheme(); const { rtl } = useI18n(); const ins = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: ins.top + 12, paddingHorizontal: 24, paddingBottom: 12, backgroundColor: c.surface }}>
      <Row justify="space-between" style={{ height: 44 }}>
        {back ? <RoundBtn icon="back" flip={rtl} onPress={goBack} /> : <View style={{ width: 44 }} />}
        <T size={20} w="semibold" center style={{ flex: 1, marginHorizontal: 8 }} numberOfLines={1}>{title}</T>
        {right ?? <View style={{ width: 44 }} />}
      </Row>
    </View>
  );
}

/** Bottom bar — fixed white bar with top border */
export function BottomBar({ children, column }: { children: React.ReactNode; column?: boolean }) {
  const { c } = useTheme(); const ins = useSafeAreaInsets();
  return <View style={{ backgroundColor: c.card, paddingHorizontal: 24, paddingTop: 16, paddingBottom: Math.max(ins.bottom, 18) + 8, borderTopWidth: 1, borderColor: c.border, gap: column ? 8 : 16 }}>
    {column ? children : <Row gap={16}>{children}</Row>}
  </View>;
}

/** Screen: fixed Top Bar + scrolling content (24 side padding, 16 gap) + optional fixed bottom bar */
export function Screen({ title, children, back = true, bottom, scroll = true, right, gap = 16, header }:
  { title?: string; children: React.ReactNode; back?: boolean; bottom?: React.ReactNode; scroll?: boolean; right?: React.ReactNode; gap?: number; header?: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      {header ?? (title !== undefined && <TopBar title={title} back={back} right={right} />)}
      {scroll ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, gap, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : <View style={{ flex: 1 }}>{children}</View>}
      {bottom}
    </View>
  );
}

/** Page title for tab screens (30 Bold, no back button) */
export function PageTitle({ title, right }: { title: string; right?: React.ReactNode }) {
  return <Row justify="space-between" align="center"><T size={30} w="bold">{title}</T>{right}</Row>;
}

export function Input({ value, onChangeText, placeholder, keyboardType, autoFocus, label, multiline, secure, icon, big, onSubmit, editable = true }:
  { editable?: boolean; value: string; onChangeText: (s: string) => void; placeholder?: string; keyboardType?: any; autoFocus?: boolean; label?: string; multiline?: boolean; secure?: boolean; icon?: IconName; big?: boolean; onSubmit?: () => void }) {
  const { c } = useTheme(); const { rtl } = useI18n();
  const [focus, setFocus] = React.useState(false);
  return (
    <View style={{ gap: 6 }}>
      {label && <T size={13} color={c.text2}>{label}</T>}
      <Row gap={10} align={multiline ? 'flex-start' : 'center'} style={{ backgroundColor: c.card, borderRadius: 14, borderWidth: focus ? 1.5 : 1, borderColor: focus ? c.action : c.border,
        paddingHorizontal: 16, minHeight: multiline ? 96 : big ? 58 : 52, paddingVertical: multiline ? 12 : 0 }}>
        {icon && <Icon name={icon} size={20} color={c.muted} />}
        <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={c.muted}
          keyboardType={keyboardType} autoFocus={autoFocus} autoCapitalize="none" multiline={multiline} secureTextEntry={secure}
          editable={editable} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} onSubmitEditing={onSubmit}
          style={[{ flex: 1, fontFamily: font.regular, fontSize: 15, color: editable ? c.text : c.muted, textAlign: rtl ? 'right' : 'left', textAlignVertical: multiline ? 'top' : 'center',
            minHeight: multiline ? 72 : 50, paddingVertical: 0 }, { outlineStyle: 'none' } as any]} />
      </Row>
    </View>
  );
}

export function Loading() { const { c } = useTheme(); return <View style={{ padding: 40, alignItems: 'center' }}><ActivityIndicator color={c.action} /></View>; }
export function Empty({ text, icon = 'ticket', action }: { text: string; icon?: IconName; action?: React.ReactNode }) {
  const { c } = useTheme();
  return <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 28 }}><IconBox name={icon} size={56} radius={16} icon={26} bg={c.tintBlue} color={c.link} />
    <T center color={c.text2}>{text}</T>{action}</Card>;
}
export function ErrorText({ text }: { text?: string | null }) {
  const { c } = useTheme(); if (!text) return null;
  return <View style={{ backgroundColor: c.dangerBg, borderRadius: 12, padding: 12 }}><T size={13} color={c.danger}>{text}</T></View>;
}
export function Note({ icon = 'shield', title, text, tone = 'grey' }: { icon?: IconName; title?: string; text: string; tone?: 'grey' | 'blue' }) {
  const { c } = useTheme();
  return (
    <View style={{ backgroundColor: tone === 'blue' ? c.tintBlue : c.app, borderRadius: 14, padding: 16 }}>
      <Row gap={12} align="flex-start">
        <Icon name={icon} size={24} color={c.link} />
        <View style={{ flex: 1, gap: 2 }}>
          {title && <T size={15} w="semibold">{title}</T>}
          <T size={13} color={c.text2}>{text}</T>
        </View>
      </Row>
    </View>
  );
}

/** Event photo (bundled Figma photo, uploaded image, or branded gradient fallback) */
export function Poster({ ev, height = 180, radius = 0, width, children }: { ev: { title_en?: string; image_url?: string | null; color?: string }; height?: number; radius?: number; width?: number | string; children?: React.ReactNode }) {
  const src = eventImage(ev);
  return (
    <View style={{ height, width: width as any, borderRadius: radius, overflow: 'hidden', backgroundColor: ev.color ?? '#2181B0' }}>
      {src ? <Image source={src} style={StyleSheet.absoluteFill} resizeMode="cover" /> : (
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
          <Defs><LinearGradient id="g" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={ev.color ?? '#2181B0'} /><Stop offset="1" stopColor="#0F1426" /></LinearGradient></Defs>
          <Rect width="100%" height="100%" fill="url(#g)" />
        </Svg>
      )}
      {children}
    </View>
  );
}

export function Stars({ value, size = 16, onChange, gap }: { value: number; size?: number; onChange?: (n: number) => void; gap?: number }) {
  const { c } = useTheme();
  return <Row gap={gap ?? (size > 24 ? 12 : 2)}>{[1, 2, 3, 4, 5].map(i => (
    <Pressable key={i} onPress={() => onChange?.(i)} disabled={!onChange}>
      <Icon name="star" size={size} color={i <= value ? c.star : c.muted} fill={i <= value ? c.star : 'none'} />
    </Pressable>))}</Row>;
}

/** Section Header — 20 SemiBold title + "View all ›" link */
export function SectionHeader({ title, onAll }: { title: string; onAll?: () => void }) {
  const { c } = useTheme(); const { L, rtl } = useI18n();
  return (
    <Row justify="space-between" style={{ paddingHorizontal: 24 }}>
      <T size={20} w="semibold">{title}</T>
      {onAll && <Pressable onPress={onAll}><Row gap={2}><T size={13} color={c.link}>{L('View all', 'عرض الكل')}</T><Icon name="next" size={16} color={c.link} flip={rtl} /></Row></Pressable>}
    </Row>
  );
}

const minP = (e: EventRow) => Math.min(...(e.ticket_types ?? []).map(t => Number(t.price)));

/** Event Card / Large — 340 wide, 200 photo, body with rating + date + venue */
export function EventCardLarge({ e, saved, onSave }: { e: EventRow; saved?: boolean; onSave?: () => void }) {
  const { c } = useTheme(); const { L, lang } = useI18n();
  return (
    <Pressable onPress={() => router.push(`/event/${e.id}`)} style={({ pressed }) => ({ width: 340, borderRadius: 20, backgroundColor: c.card, overflow: 'hidden', opacity: pressed ? 0.9 : 1 })}>
      <Poster ev={e} height={200}>
        <PriceTag label={`${L('From', 'من')} ${sar(minP(e), lang)}`} style={{ position: 'absolute', top: 14, left: 14 }} />
        {onSave && <View style={{ position: 'absolute', top: 14, right: 14 }}>
          <RoundBtn size={36} icon="heart" onPress={onSave} color={saved ? c.iconActive : c.text} fill={saved ? c.iconActive : 'none'} /></View>}
      </Poster>
      <View style={{ paddingTop: 14, paddingHorizontal: 16, paddingBottom: 16, gap: 6 }}>
        <Row gap={8}><T size={20} w="semibold" style={{ flex: 1 }} numberOfLines={1}>{L(e.title_en, e.title_ar)}</T><RatingBadge ev={e} /></Row>
        <Row gap={14}>
          <Row gap={6} style={{ flexShrink: 1 }}><Icon name="calendar" size={16} color={c.text2} /><T size={13} color={c.text2} numberOfLines={1}>{fmtDate(e.starts_at, lang)} · {fmtTime(e.starts_at, lang)}</T></Row>
          <Row gap={6} style={{ flexShrink: 1 }}><Icon name="pin" size={16} color={c.text2} /><T size={13} color={c.text2} numberOfLines={1}>{L(e.venue_en, e.venue_ar)}</T></Row>
        </Row>
      </View>
    </Pressable>
  );
}

/** Event Card / Compact — 120 photo with price + rating, title, date */
export function EventCardCompact({ e, width = 168 }: { e: EventRow; width?: number | string }) {
  const { c } = useTheme(); const { L, lang } = useI18n();
  const p = minP(e);
  return (
    <Pressable onPress={() => router.push(`/event/${e.id}`)} style={({ pressed }) => ({ width: width as any, gap: 8, opacity: pressed ? 0.85 : 1 })}>
      <Poster ev={e} height={120} radius={14}>
        <PriceTag label={p === 0 ? L('Free', 'مجانًا') : sar(p, lang)} style={{ position: 'absolute', top: 8, left: 8 }} />
        <View style={{ position: 'absolute', top: 8, right: 8 }}><RatingBadge ev={e} onImage /></View>
      </Poster>
      <View style={{ gap: 2 }}>
        <T size={17} w="medium" numberOfLines={1}>{L(e.title_en, e.title_ar)}</T>
        <T size={13} color={c.text2}>{fmtDate(e.starts_at, lang)}</T>
      </View>
    </Pressable>
  );
}

/** Event Row — 64 thumb, title + rating, meta, pink line, chevron */
export function EventRowCard({ e, meta, accent, onPress, right }: { e: EventRow; meta?: string; accent?: string; onPress?: () => void; right?: React.ReactNode }) {
  const { c } = useTheme(); const { L, lang, rtl } = useI18n();
  return (
    <Card pad={12} onPress={onPress ?? (() => router.push(`/event/${e.id}`))}>
      <Row gap={14}>
        <Poster ev={e} height={64} width={64} radius={10} />
        <View style={{ flex: 1, gap: 2 }}>
          <Row gap={8}><T size={17} w="medium" style={{ flex: 1 }} numberOfLines={1}>{L(e.title_en, e.title_ar)}</T><RatingBadge ev={e} /></Row>
          <T size={13} color={c.text2} numberOfLines={1}>{meta ?? `${fmtDate(e.starts_at, lang)} · ${L('Riyadh', 'الرياض')}`}</T>
          <T size={13} color={c.price} numberOfLines={1}>{accent ?? `${L('From', 'من')} ${sar(minP(e), lang)}`}</T>
        </View>
        {right ?? <Icon name="next" size={24} color={c.muted} flip={rtl} />}
      </Row>
    </Card>
  );
}

/** Coloured initial avatar */
export function Avatar({ name, size = 40, color }: { name?: string | null; size?: number; color?: string }) {
  const { c } = useTheme();
  const ch = (name ?? '?').trim().charAt(0).toUpperCase() || '?';
  const palette = [c.action, c.secondary];
  const col = color ?? palette[(ch.charCodeAt(0) || 0) % 2];
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: col, alignItems: 'center', justifyContent: 'center' }}>
    <T size={Math.round(size * 0.38)} w="bold" color="#fff" center>{ch}</T></View>;
}

/** iOS-style toggle (48×28) */
export function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  const { c } = useTheme(); const { rtl } = useI18n();
  const on = rtl ? !value : value;
  return <Pressable onPress={() => onChange(!value)} style={{ width: 48, height: 28, borderRadius: 999, padding: 3, backgroundColor: value ? c.action : c.border, alignItems: on ? 'flex-end' : 'flex-start' }}>
    <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff' }} /></Pressable>;
}

/** Quantity stepper (− n +) */
export function Stepper({ value, onChange, min = 0, max = 4 }: { value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  const { c } = useTheme();
  return (
    <Row gap={12}>
      <Pressable onPress={() => onChange(Math.max(min, value - 1))} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="minus" size={18} color={c.muted} /></Pressable>
      <T size={17} w="medium" center style={{ minWidth: 12 }}>{value}</T>
      <Pressable onPress={() => onChange(Math.min(max, value + 1))} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.action, alignItems: 'center', justifyContent: 'center', opacity: value >= max ? 0.4 : 1 }}>
        <Icon name="plus" size={18} color="#fff" /></Pressable>
    </Row>
  );
}

/** Radio dot used in payment options */
export function Radio({ on }: { on: boolean }) {
  const { c } = useTheme();
  return <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: on ? 7 : 1.5, borderColor: on ? c.action : c.border, backgroundColor: c.card }} />;
}
