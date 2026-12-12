import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightElement?: React.ReactNode;
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  rightElement,
}: ScreenHeaderProps) {
  const { colors } = useTheme();
  const { isRTL, fonts } = useLanguage();

  return (
    <View
      style={[
        styles.header,
        { flexDirection: isRTL ? 'row-reverse' : 'row' },
      ]}
    >
      <View
        style={[
          styles.leftGroup,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
        ]}
      >
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={[
              styles.backBtn,
              {
                backgroundColor: colors.card,
                borderColor: colors.glassBorder,
              },
            ]}
          >
            <Ionicons
              name={isRTL ? 'chevron-forward' : 'chevron-back'}
              size={20}
              color={colors.text}
            />
          </TouchableOpacity>
        ) : null}
        <View style={styles.titleBlock}>
          <Text
            style={[
              styles.title,
              {
                color: colors.text,
                fontFamily: fonts.extrabold,
                textAlign: isRTL ? 'right' : 'left',
              },
            ]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[
                styles.subtitle,
                {
                  color: colors.textMuted,
                  fontFamily: fonts.medium,
                  textAlign: isRTL ? 'right' : 'left',
                },
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {rightElement ? <View>{rightElement}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 12,
  },
  leftGroup: {
    flex: 1,
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 1,
  },
});
