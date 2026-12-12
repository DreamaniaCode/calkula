import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

export interface BreakdownSegment {
  key: string;
  label: string;
  amount: number;
  color: string;
}

interface BreakdownBarProps {
  segments: BreakdownSegment[];
  total: number;
  onHero?: boolean;
}

export function BreakdownBar({
  segments,
  total,
  onHero = false,
}: BreakdownBarProps) {
  const { colors } = useTheme();
  const { isRTL, fonts } = useLanguage();

  const visibleSegments = segments.filter((s) => s.amount > 0);
  const safeTotal = total > 0 ? total : 1;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.track,
          {
            backgroundColor: onHero ? 'rgba(255,255,255,0.18)' : colors.border,
            flexDirection: isRTL ? 'row-reverse' : 'row',
          },
        ]}
      >
        {visibleSegments.map((seg) => {
          const pct = Math.max(0.5, (seg.amount / safeTotal) * 100);
          return (
            <View
              key={seg.key}
              style={{
                width: `${pct}%`,
                backgroundColor: seg.color,
                height: '100%',
              }}
            />
          );
        })}
      </View>

      <View
        style={[
          styles.legend,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
        ]}
      >
        {visibleSegments.map((seg) => {
          const pct = total > 0 ? ((seg.amount / total) * 100).toFixed(1) : '0.0';
          return (
            <View
              key={seg.key}
              style={[
                styles.legendItem,
                { flexDirection: isRTL ? 'row-reverse' : 'row' },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: seg.color }]} />
              <Text
                style={[
                  styles.legendText,
                  {
                    color: onHero
                      ? 'rgba(255,255,255,0.88)'
                      : colors.textMuted,
                    fontFamily: fonts.semibold,
                  },
                ]}
              >
                {seg.label} ({'\u2066'}
                {pct}%{'\u2069'})
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
  },
  track: {
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
  },
  legend: {
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  legendItem: {
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
});
