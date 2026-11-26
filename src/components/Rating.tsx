import React from 'react';
import { EventRow } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { useTheme } from '../lib/theme';
import { Icon } from './Icon';
import { Pill, Row, T } from './ui';

export function Rating({ ev, onPoster }: { ev: EventRow; onPoster?: boolean }) {
  const { c } = useTheme(); const { t } = useI18n();
  const n = ev.stats?.review_count ?? 0;
  if (!n) return <Pill label={t('newBadge')} tone="success" />;
  return (
    <Row gap={4} style={{ backgroundColor: onPoster ? c.card : c.surface, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' }}>
      <Icon name="star" size={13} color={c.star} fill={c.star} />
      <T size={13} w="bold">{ev.stats?.avg_rating}</T><T size={12} color={c.muted}>({n})</T>
    </Row>
  );
}

