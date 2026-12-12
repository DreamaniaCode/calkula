import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { UserRole } from '../context/RoleContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

interface FadeSlideInProps {
  children: React.ReactNode;
  delay?: number;
  offsetY?: number;
  style?: StyleProp<ViewStyle>;
}

export function FadeSlideIn({
  children,
  delay = 0,
  offsetY = 12,
  style,
}: FadeSlideInProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(offsetY)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 320,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 340,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

interface GlossyButtonProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  gradientColors?: readonly [string, string, ...string[]];
  style?: StyleProp<ViewStyle>;
}

export function GlossyButton({
  label,
  icon,
  onPress,
  gradientColors,
  style,
}: GlossyButtonProps) {
  const { colors } = useTheme();
  const { isRTL, fonts } = useLanguage();
  const scale = useRef(new Animated.Value(1)).current;

  const grad = gradientColors ?? [colors.primary, '#0D9488', '#0F766E'];

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 35,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 25,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={style}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <LinearGradient
          colors={grad}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.glossyBtn,
            { flexDirection: isRTL ? 'row-reverse' : 'row' },
          ]}
        >
          <View style={styles.topShine} />
          {icon ? <Ionicons name={icon} size={18} color="#FFFFFF" /> : null}
          <Text style={[styles.glossyBtnText, { fontFamily: fonts.bold }]}>
            {label}
          </Text>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

interface RoleSwitcherProps {
  role: UserRole;
  onSelect: (role: UserRole) => void;
}

export function RoleSwitcher({ role, onSelect }: RoleSwitcherProps) {
  const { colors } = useTheme();
  const { t, isRTL, fonts } = useLanguage();

  const roles: Array<{
    key: UserRole;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
  }> = [
    { key: 'employee', label: t('roleEmployee'), icon: 'person-outline' },
    { key: 'patron', label: t('rolePatron'), icon: 'briefcase-outline' },
    {
      key: 'state_employee',
      label: t('roleStateEmployee'),
      icon: 'business-outline',
    },
  ];

  return (
    <View
      style={[
        styles.roleBar,
        {
          backgroundColor: colors.card,
          borderColor: colors.glassBorder,
          flexDirection: isRTL ? 'row-reverse' : 'row',
        },
      ]}
    >
      {roles.map((item) => {
        const active = role === item.key;
        const grad = colors.roleGradients[item.key];
        return (
          <TouchableOpacity
            key={item.key}
            activeOpacity={0.85}
            onPress={() => onSelect(item.key)}
            style={styles.roleTabWrap}
          >
            {active ? (
              <LinearGradient
                colors={grad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.roleTabActive}
              >
                <View style={styles.roleTopShine} />
                <Ionicons name={item.icon} size={17} color="#FFFFFF" />
                <Text style={[styles.roleTextActive, { fontFamily: fonts.bold }]}>
                  {item.label}
                </Text>
              </LinearGradient>
            ) : (
              <View style={styles.roleTabIdle}>
                <Ionicons
                  name={item.icon}
                  size={17}
                  color={colors.textMuted}
                />
                <Text
                  style={[
                    styles.roleTextIdle,
                    { color: colors.textMuted, fontFamily: fonts.semibold },
                  ]}
                >
                  {item.label}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  glossyBtn: {
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    shadowColor: '#0F766E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  topShine: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderRadius: 2,
  },
  glossyBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    lineHeight: 19,
    textAlign: 'center',
    flexShrink: 1,
  },
  roleBar: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 4,
    gap: 4,
    marginBottom: 14,
  },
  roleTabWrap: {
    flex: 1,
  },
  roleTabActive: {
    flexDirection: 'column',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  roleTopShine: {
    position: 'absolute',
    top: 0,
    left: 8,
    right: 8,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  roleTabIdle: {
    flexDirection: 'column',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  roleTextActive: {
    color: '#FFFFFF',
    fontSize: 12,
    textAlign: 'center',
  },
  roleTextIdle: {
    fontSize: 12,
    textAlign: 'center',
  },
});
