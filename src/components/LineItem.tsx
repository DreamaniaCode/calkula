import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import { OrgBadge, OrgLogoType } from './OrgBadge';

interface LineItemProps {
  label: string;
  sublabel?: string;
  amount: string;
  colorDot?: string;
  orgBadge?: OrgLogoType;
  bold?: boolean;
  valueColor?: string;
  showDivider?: boolean;
}

export function LineItem({
  label,
  sublabel,
  amount,
  colorDot,
  orgBadge,
  bold = false,
  valueColor,
  showDivider = true,
}: LineItemProps) {
  const { colors } = useTheme();
  const { isRTL, fonts } = useLanguage();

  return (
    <View
      style={[
        styles.row,
        {
          flexDirection: isRTL ? 'row-reverse' : 'row',
          borderBottomWidth: showDivider ? StyleSheet.hairlineWidth : 0,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.leftBlock,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
        ]}
      >
        {orgBadge ? (
          <OrgBadge org={orgBadge} size="sm" />
        ) : colorDot ? (
          <View style={[styles.dot, { backgroundColor: colorDot }]} />
        ) : null}
        <View style={styles.textGroup}>
          <Text
            style={[
              styles.label,
              {
                color: colors.text,
                fontFamily: bold ? fonts.bold : fonts.medium,
                textAlign: isRTL ? 'right' : 'left',
              },
            ]}
          >
            {label}
          </Text>
          {sublabel ? (
            <Text
              style={[
                styles.sublabel,
                {
                  color: colors.textMuted,
                  fontFamily: fonts.regular,
                  textAlign: isRTL ? 'right' : 'left',
                },
              ]}
            >
              {sublabel}
            </Text>
          ) : null}
        </View>
      </View>

      <Text
        style={[
          styles.amount,
          {
            color: valueColor ?? colors.text,
            fontFamily: bold ? fonts.extrabold : fonts.bold,
            fontSize: bold ? 15.5 : 13.5,
          },
        ]}
      >
        {amount}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  leftBlock: {
    flex: 1,
    alignItems: 'center',
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  textGroup: {
    flex: 1,
  },
  label: {
    fontSize: 13.5,
  },
  sublabel: {
    fontSize: 11.5,
    marginTop: 1,
  },
  amount: {
    fontVariant: ['tabular-nums'],
    writingDirection: 'ltr',
  },
});
