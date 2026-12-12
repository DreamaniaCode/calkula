import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '../../components/Card';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { calculateUtilitiesBill } from '../../engines/dailyFinance';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Utilities'>;
};

export function UtilitiesScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [kwhStr, setKwhStr] = useState('180');
  const [m3Str, setM3Str] = useState('10');

  const res = useMemo(
    () =>
      calculateUtilitiesBill({
        electricityKwh: parseFloat(kwhStr) || 0,
        waterM3: parseFloat(m3Str) || 0,
      }),
    [kwhStr, m3Str]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubUtilitiesTitle')}
        subtitle={t('hubUtilitiesDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card gradientColors={colors.roleGradients.employee}>
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Estimation facture mensuelle TTC', 'تقدير الفاتورة الشهرية TTC')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {formatMoney(res.grandTotal, lang)}
        </Text>
        <Text
          style={[
            styles.heroSub,
            { fontFamily: fonts.medium, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {res.electricityTrancheLabel}
        </Text>
      </Card>

      <Card>
        <MoneyInput
          label={L('Consommation Électricité (kWh)', 'استهلاك الكهرباء (kWh)')}
          value={kwhStr}
          onChangeText={setKwhStr}
          suffix="kWh"
        />
        <MoneyInput
          label={L('Consommation Eau (m³)', 'استهلاك الماء (m³)')}
          value={m3Str}
          onChangeText={setM3Str}
          suffix="m³"
        />
      </Card>

      <Card>
        <LineItem
          label={L('Électricité (TVA 14% incluse)', 'الكهرباء (شامل 14% TVA)')}
          sublabel={res.electricityTrancheLabel}
          amount={formatMoney(res.electricityTotal, lang)}
        />
        <LineItem
          label={L('Eau & Assainissement (TVA 7%)', 'الماء والتطهير (7% TVA)')}
          amount={formatMoney(res.waterTotal, lang)}
        />
        <LineItem
          label={L('Total estimé', 'المجموع التقديري')}
          amount={formatMoney(res.grandTotal, lang)}
          bold
          valueColor={colors.primary}
          showDivider={false}
        />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  heroValue: {
    color: '#FFFFFF',
    fontSize: 30,
    marginTop: 4,
    writingDirection: 'ltr',
    fontVariant: ['tabular-nums'],
  },
  heroSub: { color: 'rgba(255,255,255,0.9)', fontSize: 12.5, marginTop: 6 },
});
