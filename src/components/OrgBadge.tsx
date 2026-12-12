import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { ORG_META, OrgLogoType } from './orgBadgeMeta';

export type { OrgLogoType } from './orgBadgeMeta';
export { getOrgBadgeSvgString } from './orgBadgeMeta';

interface OrgBadgeProps {
  org: OrgLogoType;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 30,
  md: 36,
  lg: 46,
};

export function OrgBadge({ org, size = 'md' }: OrgBadgeProps) {
  const meta = ORG_META[org];
  const px = SIZE_MAP[size];
  const gradId = `grad_${org}_${size}`;

  return (
    <View style={[styles.wrap, { width: px, height: px }]}>
      <Svg width={px} height={px} viewBox="0 0 40 40">
        <Defs>
          <SvgLinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={meta.gradStart} />
            <Stop offset="1" stopColor={meta.gradEnd} />
          </SvgLinearGradient>
        </Defs>
        <Rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="11"
          fill={`url(#${gradId})`}
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="1.2"
        />
        <Path
          d="M4 10 C4 5.5 7.5 3 12 3 H28 C32.5 3 36 5.5 36 10 V14 C26 17 14 17 4 14 Z"
          fill="rgba(255,255,255,0.22)"
        />
        <Circle cx="31" cy="9" r="2.4" fill={meta.accent} />
        <SvgText
          x="20"
          y="25"
          fill="#FFFFFF"
          fontSize={meta.fontSize}
          fontWeight="800"
          textAnchor="middle"
        >
          {meta.code}
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
