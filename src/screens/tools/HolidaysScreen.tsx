import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { MOROCCO_HOLIDAYS_2027 } from '../../engines/careerFinance';
import { useLanguage } from '../../i18n/LanguageContext';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Holidays'>;
};

export function HolidaysScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubHolidaysTitle')}
        subtitle={t('hubHolidaysDesc')}
        onBack={() => navigation.goBack()}
      />

      {MOROCCO_HOLIDAYS_2027.map((h) => (
        <Card key={h.id}>
          <View
            style={[
              styles.rowTop,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
            ]}
          >
            <Text
              style={[
                styles.title,
                {
                  color: colors.text,
                  fontFamily: fonts.bold,
                  textAlign: isRTL ? 'right' : 'left',
                },
              ]}
            >
              {lang === 'ar' ? h.nameAr : h.nameFr}
            </Text>
            <View
              style={[styles.dateBadge, { backgroundColor: colors.primarySoft }]}
            >
              <Text
                style={{
                  color: colors.primary,
                  fontFamily: fonts.bold,
                  fontSize: 11.5,
                  writingDirection: 'ltr',
                }}
              >
                {h.date}
              </Text>
            </View>
          </View>
          <Text
            style={{
              color: colors.textMuted,
              fontFamily: fonts.medium,
              fontSize: 12,
              marginTop: 2,
              textAlign: isRTL ? 'right' : 'left',
            }}
          >
            {lang === 'ar' ? h.weekdayAr : h.weekdayFr}
          </Text>
          <View
            style={[styles.tipBox, { backgroundColor: colors.accentSoft }]}
          >
            <Text
              style={{
                color: colors.accent,
                fontFamily: fonts.semibold,
                fontSize: 12,
                textAlign: isRTL ? 'right' : 'left',
              }}
            >
              {lang === 'ar' ? h.bridgeTipAr : h.bridgeTipFr}
            </Text>
          </View>
        </Card>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rowTop: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: { flex: 1, fontSize: 14.5 },
  dateBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tipBox: {
    marginTop: 8,
    padding: 8,
    borderRadius: 10,
  },
});
