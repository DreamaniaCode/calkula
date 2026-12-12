import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

export interface ChipOption<T> {
  label: string;
  value: T;
}

interface ChipSelectorProps<T> {
  options: ChipOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
  scrollable?: boolean;
  label?: string;
}

export function ChipSelector<T extends string | number>({
  options,
  selectedValue,
  onSelect,
  scrollable = false,
  label,
}: ChipSelectorProps<T>) {
  const { colors } = useTheme();
  const { isRTL, fonts } = useLanguage();

  const content = options.map((opt) => {
    const active = opt.value === selectedValue;
    return (
      <TouchableOpacity
        key={String(opt.value)}
        onPress={() => onSelect(opt.value)}
        activeOpacity={0.78}
      >
        {active ? (
          <LinearGradient
            colors={[colors.primary, '#0D9488']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.chip, styles.chipActive]}
          >
            <Text
              style={[
                styles.chipText,
                { color: '#FFFFFF', fontFamily: fonts.semibold },
              ]}
            >
              {opt.label}
            </Text>
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.chip,
              {
                backgroundColor: colors.cardElevated,
                borderColor: colors.glassBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: colors.text, fontFamily: fonts.semibold },
              ]}
            >
              {opt.label}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  });

  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text
          style={[
            styles.label,
            {
              color: colors.textMuted,
              fontFamily: fonts.semibold,
              textAlign: isRTL ? 'right' : 'left',
            },
          ]}
        >
          {label}
        </Text>
      ) : null}
      {scrollable ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.row,
            { flexDirection: isRTL ? 'row-reverse' : 'row' },
          ]}
        >
          {content}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.wrapRow,
            { flexDirection: isRTL ? 'row-reverse' : 'row' },
          ]}
        >
          {content}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
  },
  label: {
    fontSize: 12,
    marginBottom: 6,
  },
  row: {
    gap: 8,
    paddingVertical: 2,
  },
  wrapRow: {
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1,
  },
  chipActive: {
    borderColor: 'rgba(255,255,255,0.3)',
  },
  chipText: {
    fontSize: 12.5,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
