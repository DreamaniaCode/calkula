import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import { GlossyButton } from './Motion';

interface ActionButtonsProps {
  onSave: () => void;
  onShare: () => void;
}

export function ActionButtons({ onSave, onShare }: ActionButtonsProps) {
  const { colors } = useTheme();
  const { t, isRTL, fonts } = useLanguage();
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    onSave();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <View style={styles.container}>
      {savedNotice ? (
        <View
          style={[
            styles.toast,
            {
              backgroundColor: colors.successSoft,
              borderColor: colors.success,
              flexDirection: isRTL ? 'row-reverse' : 'row',
            },
          ]}
        >
          <Ionicons name="checkmark-circle" size={18} color={colors.success} />
          <Text
            style={[
              styles.toastText,
              { color: colors.success, fontFamily: fonts.bold },
            ]}
          >
            {t('savedToast')}
          </Text>
        </View>
      ) : null}

      <View
        style={[
          styles.row,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
        ]}
      >
        <View style={styles.flexOne}>
          <GlossyButton
            label={t('save')}
            icon="bookmark-outline"
            onPress={handleSave}
          />
        </View>

        <TouchableOpacity
          onPress={onShare}
          activeOpacity={0.8}
          style={[
            styles.shareButton,
            {
              backgroundColor: colors.card,
              borderColor: colors.glassBorder,
              flexDirection: isRTL ? 'row-reverse' : 'row',
            },
          ]}
        >
          <Ionicons name="share-social-outline" size={18} color={colors.text} />
          <Text
            style={[
              styles.btnText,
              { color: colors.text, fontFamily: fonts.bold },
            ]}
          >
            {t('share')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
    marginBottom: 20,
  },
  flexOne: {
    flex: 1,
  },
  toast: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  toastText: {
    fontSize: 13,
  },
  row: {
    gap: 10,
    alignItems: 'center',
  },
  shareButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    paddingHorizontal: 12,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
  },
  btnText: {
    fontSize: 13.5,
    textAlign: 'center',
    flexShrink: 1,
  },
});
