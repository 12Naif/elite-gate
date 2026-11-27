import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '../src/components/Icon';
import { Card, Divider, Row, Screen, T } from '../src/components/ui';
import { useI18n } from '../src/lib/i18n';
import { useTheme } from '../src/lib/theme';

const FAQ: [string, string, string, string][] = [
  ['Why does my QR keep changing?', 'The code refreshes every 15 seconds and is signed by our server, so screenshots and copies don’t work at the gate.', 'ليش الـ QR يتغير؟', 'الكود يتجدد كل 15 ثانية وموقّع من السيرفر، فلقطات الشاشة والنسخ ما تنفع عند البوابة.'],
  ['Can I resell my ticket?', 'Yes, from the ticket screen. Prices are capped at face value +10%. The buyer gets a new QR and yours stops working.', 'أقدر أعيد بيع تذكرتي؟', 'إيه، من شاشة التذكرة. السعر بحد أقصى +10% من الأصلي. المشتري ياخذ QR جديد وحقك يتوقف.'],
  ['How do I send a ticket to a friend?', 'Open the ticket and tap “Send to a friend”, then pick them by @username. Each ticket can be sent once, for free.', 'كيف أرسل تذكرة لخويي؟', 'افتح التذكرة واضغط «أرسلها لخويك» واختره بـ @اسم_المستخدم. كل تذكرة تنرسل مرة وحدة ومجانًا.'],
  ['When do I get paid for a resale?', 'The amount goes to your wallet once the buyer’s ticket is scanned at the gate.', 'متى يوصلني مبلغ إعادة البيع؟', 'ينضاف لمحفظتك لما تنمسح تذكرة المشتري عند البوابة.'],
  ['How do I delete my account?', 'Settings → Delete account. Resell or send active tickets first.', 'كيف أحذف حسابي؟', 'الإعدادات ← حذف الحساب. أعد بيع تذاكرك الفعّالة أو أرسلها أول.'],
];

export default function Help() {
  const { c } = useTheme(); const { L } = useI18n(); const [open, setOpen] = useState<number | null>(0);
  return (
    <Screen title={L('Help & support', 'المساعدة والدعم')}>
      <Card pad={0} style={{ paddingHorizontal: 16 }}>
        {FAQ.map((f, i) => (
          <View key={i}>
            {i > 0 && <Divider />}
            <Pressable onPress={() => setOpen(open === i ? null : i)} style={{ paddingVertical: 14, gap: 6 }}>
              <Row gap={10}><T size={15} w="semibold" style={{ flex: 1 }}>{L(f[0], f[2])}</T><Icon name={open === i ? 'minus' : 'plus'} size={18} color={c.muted} /></Row>
              {open === i && <T size={13} color={c.text2}>{L(f[1], f[3])}</T>}
            </Pressable>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
