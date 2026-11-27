import { router, useFocusEffect } from 'expo-router';
import React, { useCallback } from 'react';
import { Button, Empty, EventRowCard, Loading, Note, Screen, T } from '../src/components/ui';
import { fetchEvents, fetchMyTickets, groupBookings, useQuery } from '../src/lib/data';
import { fmtDate, useI18n } from '../src/lib/i18n';

export default function ResaleHub() {
  const { L, lang } = useI18n();
  const { data, loading, reload } = useQuery(fetchMyTickets);
  const { data: events } = useQuery(fetchEvents);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  const now = new Date();
  const eligible = groupBookings((data ?? []).filter(t => t.status === 'active' && new Date(t.events.starts_at) > now));
  const listed = groupBookings((data ?? []).filter(t => t.status === 'listed'));
  const withStats = (id: string) => events?.find(e => e.id === id);
  return (
    <Screen title={L('Resell a ticket', 'إعادة بيع تذكرة')}>
      <Note tone="blue" title={L('Resell safely at face value', 'أعد البيع بأمان وبسعر عادل')}
        text={L('The buyer gets a new QR code and yours stops working. Prices are capped, so no black market.', 'المشتري ياخذ QR جديد وحقك يتوقف. الأسعار لها حد أعلى، فما فيه سوق سوداء.')} />
      <T size={17} w="medium">{L('Your eligible tickets', 'تذاكرك القابلة لإعادة البيع')}</T>
      {loading && !data ? <Loading /> : eligible.length === 0 ? <Empty icon="ticket" text={L('No upcoming tickets to resell.', 'ما عندك تذاكر قادمة تقدر تعيد بيعها.')} /> :
        eligible.map(b => { const e = withStats(b.event.id) ?? b.event; const n = b.tickets.length;
          return <EventRowCard key={b.key} e={e} meta={`${fmtDate(e.starts_at, lang)} · ${n} ${n === 1 ? L('ticket', 'تذكرة') : L('tickets', 'تذاكر')}`}
            accent={L(b.tickets[0].ticket_types.name_en, b.tickets[0].ticket_types.name_ar)} onPress={() => router.push(`/resell/${b.tickets[0].id}`)} />; })}
      {listed.length > 0 && <>
        <T size={17} w="medium">{L('Listed by you', 'معروضة منك')}</T>
        {listed.map(b => { const e = withStats(b.event.id) ?? b.event;
          return <EventRowCard key={b.key} e={e} meta={`${fmtDate(e.starts_at, lang)} · ${b.tickets.length} ${L('listed', 'معروضة')}`}
            accent={L('Tap to cancel listing', 'اضغط لإلغاء العرض')} onPress={() => router.push(`/ticket/${b.tickets[0].id}`)} />; })}
      </>}
      <T size={17} w="medium">{L('Resale market', 'سوق إعادة البيع')}</T>
      <Button kind="outline" icon="resell" label={L('Browse tickets from other fans', 'تصفّح تذاكر الجمهور')} onPress={() => router.push('/market')} />
    </Screen>
  );
}
