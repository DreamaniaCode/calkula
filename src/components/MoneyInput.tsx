import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

interface MoneyInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  suffix?: string;
  placeholder?: string;
  hint?: string;
  numeric?: boolean;
}

export function MoneyInput({
  label,
  value,
  onChangeText,
  suffix,
  placeholder = '0',
  hint,
  numeric = true,
}: MoneyInputProps) {
  const { colors } = useTheme();
  const { isRTL, fonts } = useLanguage();

  const handleChange = (raw: string) => {
    if (!numeric) {
      onChangeText(raw);
      return;
    }
    const normalized = raw.replace(/,/g, '.').replace(/[^0-9.]/g, '');
    const parts = normalized.split('.');
    if (parts.length > 2) {
      onChangeText(`${parts[0]}.${parts.slice(1).join('')}`);
      return;
    }
    onChangeText(normalized);
  };

  return (
    <View style={styles.wrapper}>
      <Text
        style={[
          styles.label,
          {
            color: colors.text,
            fontFamily: fonts.semibold,
            textAlign: isRTL ? 'right' : 'left',
          },
        ]}
      >
        {label}
      </Text>
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: colors.cardElevated,
            borderColor: colors.glassBorder,
            flexDirection: isRTL ? 'row-reverse' : 'row',
          },
        ]}
      >
        <TextInput
          value={value}
          onChangeText={handleChange}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={numeric ? 'decimal-pad' : 'default'}
          returnKeyType="done"
          style={[
            styles.input,
            {
              color: colors.text,
              textAlign: isRTL ? 'right' : 'left',
              writingDirection: numeric ? 'ltr' : isRTL ? 'rtl' : 'ltr',
              fontSize: numeric ? 17 : 14,
              fontFamily: numeric ? fonts.bold : fonts.medium,
            },
          ]}
        />
        {value.length > 0 && (
          <TouchableOpacity
            onPress={() => onChangeText('')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.clearBtn}
            accessibilityLabel="Clear"
          >
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
        {suffix ? (
          <View
            style={[
              styles.suffixBadge,
              { backgroundColor: colors.primarySoft },
            ]}
          >
            <Text
              style={[
                styles.suffixText,
                { color: colors.primary, fontFamily: fonts.bold },
              ]}
            >
              {suffix}
            </Text>
          </View>
        ) : null}
      </View>
      {hint ? (
        <Text
          style={[
            styles.hint,
            {
              color: colors.textMuted,
              fontFamily: fonts.regular,
              textAlign: isRTL ? 'right' : 'left',
            },
          ]}
        >
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12.5,
    marginBottom: 6,
  },
  inputBox: {
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    minHeight: 48,
    gap: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    fontVariant: ['tabular-nums'],
  },
  clearBtn: {
    padding: 2,
  },
  suffixBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  suffixText: {
    fontSize: 12,
  },
  hint: {
    fontSize: 11.5,
    marginTop: 4,
  },
});
