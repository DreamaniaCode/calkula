import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
  gradientColors?: readonly [string, string, ...string[]];
}

export function Card({
  children,
  style,
  elevated = false,
  gradientColors,
}: CardProps) {
  const { colors, isDark } = useTheme();
  const bgGradient: readonly [string, string, ...string[]] = gradientColors
    ? gradientColors
    : elevated
      ? [colors.cardElevated, colors.card]
      : [colors.glassBg[0], colors.glassBg[1]];

  return (
    <View
      style={[
        styles.outer,
        {
          borderColor: gradientColors
            ? 'rgba(255,255,255,0.28)'
            : colors.glassBorder,
          shadowColor: isDark ? '#000000' : '#0F766E',
        },
        style,
      ]}
    >
      <LinearGradient
        colors={bgGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.inner}
      >
        <View
          style={[
            styles.specularLine,
            {
              backgroundColor: gradientColors
                ? 'rgba(255,255,255,0.38)'
                : colors.glossHighlight,
            },
          ]}
        />
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 14,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 4,
  },
  inner: {
    padding: 16,
  },
  specularLine: {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: 1,
    opacity: 0.65,
  },
});
