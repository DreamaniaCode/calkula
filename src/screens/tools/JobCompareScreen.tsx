import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '../../components/Card';
import { ChipSelector } from '../../components/ChipSelector';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { compareJobOffers } from '../../engines/careerFinance';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'JobCompare'>;
};

export function JobCompareScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [grossA, setGrossA] = useState('14000');
  const [monthsA, setMonthsA] = useState(12);
  const [commuteA, setCommuteA] = useState('800');

  const [grossB, setGrossB] = useState('13000');
  const [monthsB, setMonthsB] = useState(13);
  const [commuteB, setCommuteB] = useState('200');

  const res = useMemo(
    () =>
      compareJobOffers(
        {
          label: L('Offre A', 'العرض أ'),
          monthlyGross: parseFloat(grossA) || 0,
          cimrEnabled: true,
          cimrRate: 0.06,
          monthsPerYear: monthsA,
          annualBonus: 0,
          exemptAllowances: 0,
          monthlyCommuteCost: parseFloat(commuteA) || 0,
        },
        {
          label: L('Offre B', 'العرض ب'),
          monthlyGross: parseFloat(grossB) || 0,
          cimrEnabled: true,
          cimrRate: 0.06,
          monthsPerYear: monthsB,
          annualBonus: 0,
          exemptAllowances: 0,
          monthlyCommuteCost: parseFloat(commuteB) || 0,
        }
      ),
    [grossA, monthsA, commuteA, grossB, monthsB, commuteB, lang]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubJobCompareTitle')}
        subtitle={t('hubJobCompareDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card gradientColors={colors.roleGradients.employee}>
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Meilleure offre (Net annuel réel)', 'العرض الأفضل (الصافي السنوي الحقيقي)')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {res.winner === 'tie'
            ? L('Égalité', 'متساويان')
            : `${res.winner === 'A' ? res.a.label : res.b.label} (+${formatMoney(res.annualDifference, lang, 0)})`}
        </Text>
      </Card>

      <Card>
        <Text
          style={[
            styles.secTitle,
            {
              color: colors.text,
              fontFamily: fonts.extrabold,
              textAlign: isRTL ? 'right' : 'left',
            },
          ]}
        >
          {L('Offre A', 'العرض أ')}
        </Text>
        <MoneyInput
          label={t('brutSalaryLabel')}
          value={grossA}
          onChangeText={setGrossA}
          suffix={t('mad')}
        />
        <ChipSelector
          label={L('Mois payés / an', 'أشهر الأداء في السنة')}
          options={[12, 13, 14].map((m) => ({ label: `${m} ${t('months')}`, value: m }))}
          selectedValue={monthsA}
          onSelect={setMonthsA}
        />
        <MoneyInput
          label={L('Frais transport / mois', 'مصاريف التنقل / شهر')}
          value={commuteA}
          onChangeText={setCommuteA}
          suffix={t('mad')}
        />
      </Card>

      <Card>
        <Text
          style={[
            styles.secTitle,
            {
              color: colors.text,
              fontFamily: fonts.extrabold,
              textAlign: isRTL ? 'right' : 'left',
            },
          ]}
        >
          {L('Offre B', 'العرض ب')}
        </Text>
        <MoneyInput
          label={t('brutSalaryLabel')}
          value={grossB}
          onChangeText={setGrossB}
          suffix={t('mad')}
        />
        <ChipSelector
          label={L('Mois payés / an', 'أشهر الأداء في السنة')}
          options={[12, 13, 14].map((m) => ({ label: `${m} ${t('months')}`, value: m }))}
          selectedValue={monthsB}
          onSelect={setMonthsB}
        />
        <MoneyInput
          label={L('Frais transport / mois', 'مصاريف التنقل / شهر')}
          value={commuteB}
          onChangeText={setCommuteB}
          suffix={t('mad')}
        />
      </Card>

      <Card>
        <LineItem
          label={`${res.a.label} (${L('Net annuel', 'الصافي السنوي')})`}
          sublabel={`${formatMoney(res.a.effectiveMonthlyNet, lang, 0)} / ${t('monthly')}`}
          amount={formatMoney(res.a.trueAnnualNet, lang, 0)}
          valueColor={res.winner === 'A' ? colors.success : colors.text}
        />
        <LineItem
          label={`${res.b.label} (${L('Net annuel', 'الصافي السنوي')})`}
          sublabel={`${formatMoney(res.b.effectiveMonthlyNet, lang, 0)} / ${t('monthly')}`}
          amount={formatMoney(res.b.trueAnnualNet, lang, 0)}
          valueColor={res.winner === 'B' ? colors.success : colors.text}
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
    fontSize: 22,
    marginTop: 4,
    writingDirection: 'ltr',
    fontVariant: ['tabular-nums'],
  },
  secTitle: { fontSize: 15, marginBottom: 8 },
});
