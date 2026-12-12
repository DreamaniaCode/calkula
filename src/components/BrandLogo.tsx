import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/typography';

interface BrandLogoProps {
  size?: number;
  showText?: boolean;
  subtitle?: string;
}

export function BrandLogo({
  size = 40,
  showText = true,
  subtitle,
}: BrandLogoProps) {
  const { isDark } = useTheme();
  const { fonts } = useLanguage();

  const ringColors: readonly [string, string, string] = isDark
    ? ['#2DD4BF', '#14B8A6', '#FBBF24']
    : ['#14B8A6', '#0F766E', '#D97706'];

  return (
    <View
      style={[
        styles.pillContainer,
        {
          backgroundColor: isDark
            ? 'rgba(255, 255, 255, 0.12)'
            : 'rgba(255, 255, 255, 0.96)',
          borderColor: isDark
            ? 'rgba(45, 212, 191, 0.45)'
            : 'rgba(15, 118, 110, 0.22)',
        },
      ]}
    >
      <LinearGradient
        colors={ringColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.iconRing,
          {
            width: size + 6,
            height: size + 6,
            borderRadius: (size + 6) * 0.3,
          },
        ]}
      >
        <View
          style={[
            styles.iconInnerFrame,
            {
              borderRadius: size * 0.28,
            },
          ]}
        >
          <Image
            source={require('../../assets/icon.png')}
            style={{
              width: size,
              height: size,
              borderRadius: size * 0.26,
            }}
          />
        </View>
      </LinearGradient>
      {showText ? (
        <View style={styles.textCol}>
          <View style={styles.titleRow}>
            <Text
              style={[
                styles.brand,
                { color: isDark ? '#FFFFFF' : '#0F172A' },
              ]}
            >
              Cal
            </Text>
            <Text
              style={[
                styles.brandAccent,
                { color: isDark ? '#2DD4BF' : '#0F766E' },
              ]}
            >
              Kula
            </Text>
          </View>
          {subtitle ? (
            <Text
              style={[
                styles.subtitle,
                {
                  color: isDark ? '#E2E8F0' : '#475569',
                  fontFamily: fonts.medium,
                },
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pillContainer: {
    flexDirection: 'row',
    flexShrink: 1,
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  iconRing: {
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInnerFrame: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    overflow: 'hidden',
  },
  textCol: {
    flexShrink: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brand: {
    fontSize: 20,
    fontFamily: FONTS.extrabold,
    letterSpacing: -0.4,
    writingDirection: 'ltr',
  },
  brandAccent: {
    fontSize: 20,
    fontFamily: FONTS.extrabold,
    letterSpacing: -0.4,
    writingDirection: 'ltr',
  },
  subtitle: {
    fontSize: 11,
    flexShrink: 1,
    textAlign: 'left',
    marginTop: -1,
  },
});
