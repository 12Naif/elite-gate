import { CameraView, useCameraPermissions } from 'expo-camera';
import React, { useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../src/components/Icon';
import { Button, Chip, Input, Row, Screen, T } from '../src/components/ui';
import { rpc } from '../src/lib/data';
import { useI18n } from '../src/lib/i18n';
import { useTheme } from '../src/lib/theme';

type Result = { result: string; holder?: string; type?: string; gate?: string; scanned_at?: string; code?: string };

export default function Scanner() {
  const { c } = useTheme(); const { t } = useI18n(); const ins = useSafeAreaInsets();
  const [gate, setGate] = useState('A'); const [res, setRes] = useState<Result | null>(null); const [manual, setManual] = useState('');
  const [perm, requestPerm] = useCameraPermissions();
  const busy = useRef(false);

  const check = async (code: string) => {
    if (busy.current || res) return; busy.current = true;
    try { setRes(await rpc<Result>('verify_code', { p_code: code.trim(), p_gate: gate })); }
    catch { setRes({ result: 'invalid' }); } finally { busy.current = false; }
  };

  if (res) {
    const v: Record<string, [string, string, IconName, string, string?]> = {
      valid: [c.success, '#fff', 'check', t('valid'), res.type],
      used: ['#DC2626', '#fff', 'close', t('usedTitle'), `${t('usedSub')} · ${t('gate')} ${res.gate ?? ''}`],
      expired: ['#DC2626', '#fff', 'close', t('expiredTitle'), t('expiredSub')],
      invalid: ['#DC2626', '#fff', 'close', t('invalidTitle'), t('invalidSub')],
      wrong_gate: ['#FBBF24', '#111', 'alert', t('wrongGate'), `${t('goToGate')} ${res.gate}`],
      not_staff: ['#DC2626', '#fff', 'alert', t('notStaff'), ''],
    };
    const [bg, fg, icon, title, sub] = v[res.result] ?? v.invalid;
    return (
      <View style={{ flex: 1, backgroundColor: res.result === 'valid' ? '#047857' : bg, padding: 24, paddingTop: ins.top + 60, paddingBottom: ins.bottom + 24, gap: 14, alignItems: 'center' }}>
        <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={60} color={fg} /></View>
        <T size={32} w="bold" color={fg} center>{title}</T>
        {!!sub && <T color={fg} center>{sub}</T>}
        {res.holder && <View style={{ backgroundColor: c.card, borderRadius: 20, padding: 20, alignSelf: 'stretch', gap: 4 }}>
          <T size={20} w="bold">{res.holder}</T>{res.code && <T size={13} color={c.text2}>{res.code}</T>}</View>}
        <View style={{ flex: 1 }} />
        <Button style={{ alignSelf: 'stretch', backgroundColor: '#fff' } as any} label={t('scanNext')} onPress={() => { setRes(null); setManual(''); }} kind="outline" />
      </View>
    );
  }

  return (
    <Screen title={t('scanner')}>
      <T size={13} w="semibold" color={c.muted}>{t('chooseGate')}</T>
      <Row gap={8}>{['A', 'B', 'C', 'D'].map(g => <Chip key={g} label={`${t('gate')} ${g}`} active={gate === g} onPress={() => setGate(g)} />)}</Row>
      <View style={{ height: 320, borderRadius: 20, overflow: 'hidden', backgroundColor: '#0F1426', alignItems: 'center', justifyContent: 'center' }}>
        {perm?.granted ? (
          <CameraView style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={({ data }) => check(data)} />
        ) : (
          <Button label={Platform.OS === 'web' ? 'Enable camera' : 'Allow camera'} onPress={requestPerm} />
        )}
        <View pointerEvents="none" style={{ width: 210, height: 210, borderWidth: 4, borderColor: '#fff', borderRadius: 24, opacity: 0.9 }} />
      </View>
      <T center color={c.text2}>{t('pointAtQr')}</T>
      <Input label={t('pasteCode')} value={manual} onChangeText={setManual} placeholder="uuid.window.signature" />
      <Button label={t('check')} onPress={() => check(manual)} disabled={manual.split('.').length !== 3} />
    </Screen>
  );
}
