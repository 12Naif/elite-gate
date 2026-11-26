import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../lib/theme';
import { Row, T } from './ui';

/** Official Elite Gate symbol (exported from the Figma brand file) */
export function Mark({ size = 30, light }: { size?: number; light?: boolean }) {
  const { isDark } = useTheme();
  const body = light || isDark ? '#FFFFFF' : '#0F1426';
  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 50 60">
      <Path fill={body} d="M5 60V43C6.06087 43 7.07828 42.5786 7.82843 41.8284C8.57857 41.0783 9 40.0609 9 39C9 37.9391 8.57857 36.9217 7.82843 36.1716C7.07828 35.4214 6.06087 35 5 35V25C5 19.6957 7.10714 14.6086 10.8579 10.8579C14.6086 7.10714 19.6957 5 25 5C30.3043 5 35.3914 7.10714 39.1421 10.8579C42.8929 14.6086 45 19.6957 45 25V35C43.9391 35 42.9217 35.4214 42.1716 36.1716C41.4214 36.9217 41 37.9391 41 39C41 40.0609 41.4214 41.0783 42.1716 41.8284C42.9217 42.5786 43.9391 43 45 43V60H5Z" />
      <Path fill="#FF71C8" d="M18 60V32C18 30.1435 18.7375 28.363 20.0503 27.0503C21.363 25.7375 23.1435 25 25 25C26.8565 25 28.637 25.7375 29.9497 27.0503C31.2625 28.363 32 30.1435 32 32V60H18Z" />
    </Svg>
  );
}
export default function Logo({ light }: { light?: boolean }) {
  const { c } = useTheme();
  return <Row gap={10}><Mark light={light} /><T size={20} w="bold" color={light ? '#fff' : c.text} style={{ letterSpacing: 1.5 }}>ELITE GATE</T></Row>;
}
