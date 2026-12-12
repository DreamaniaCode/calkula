import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '../../components/Card';
import { ChipSelector } from '../../components/ChipSelector';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { calculateRetirement } from '../../engines/careerFinance';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney, formatPercent } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Retirement'>;
};

export function RetirementScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [sector, setSector] = useState<'private' | 'public'>('private');
  const [avgGrossStr, setAvgGrossStr] = useState('12000');
  const [daysStr, setDaysStr] = useState('4320');
  const [cimrRate, setCimrRate] = useState(0.06);
  const [yearsStr, setYearsStr] = useState('25');

  const res = useMemo(
    () =>
      calculateRetirement({
        sector,
        averageGrossMonthly: parseFloat(avgGrossStr) || 0,
        cnssDaysDeclared: parseFloat(daysStr) || 0,
        cimrRate,
        careerYears: parseFloat(yearsStr) || 0,
      }),
    [sector, avgGrossStr, daysStr, cimrRate, yearsStr]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubRetirementTitle')}
        subtitle={t('hubRetirementDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card
        gradientColors={
          sector === 'public'
            ? colors.roleGradients.state_employee
            : colors.roleGradients.employee
        }
      >
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Pension mensuelle estimée', 'معاش التقاعد الشهري التقديري')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {formatMoney(res.totalMonthlyPension, lang)}
        </Text>
        <Text
          style={[
            styles.heroSub,
            { fontFamily: fonts.medium, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Taux de remplacement', 'نسبة التعويض')}:{' '}
          {formatPercent(res.replacementRate, 1)}
        </Text>
      </Card>

      <Card>
        <ChipSelector
          options={[
            {
              label: L('Privé (CNSS + CIMR)', 'القطاع الخاص (CNSS + CIMR)'),
              value: 'private' as const,
            },
            {
              label: L('Public (CMR)', 'الوظيفة العمومية (CMR)'),
              value: 'public' as const,
            },
          ]}
          selectedValue={sector}
          onSelect={setSector}
        />
        <MoneyInput
          label={L('Salaire brut moyen de fin de carrière', 'متوسط الأجر الخام')}
          value={avgGrossStr}
          onChangeText={setAvgGrossStr}
          suffix={t('mad')}
        />
        {sector === 'private' ? (
          <>
            <MoneyInput
              label={L('Jours déclarés CNSS (min 3 240 j)', 'أيام التصريح في CNSS (الحد 3240)')}
              value={daysStr}
              onChangeText={setDaysStr}
              suffix={t('days')}
            />
            <ChipSelector
              scrollable
              label={t('cimrRateLabel')}
              options={[0, 0.03, 0.06, 0.08, 0.1, 0.12].map((r) => ({
                label: `${Math.round(r * 100)}%`,
                value: r,
              }))}
              selectedValue={cimrRate}
              onSelect={setCimrRate}
            />
          </>
        ) : null}
        <MoneyInput
          label={L('Années de cotisation', 'سنوات الانخراط')}
          value={yearsStr}
          onChangeText={setYearsStr}
          suffix={t('years')}
        />
      </Card>

      <Card>
        {sector === 'private' ? (
          <>
            <LineItem
              label={L('Pension CNSS', 'معاش CNSS')}
              orgBadge="cnss"
              amount={formatMoney(res.cnssPensionMonthly, lang)}
            />
            <LineItem
              label={L('Pension CIMR estimée', 'معاش CIMR التقديري')}
              orgBadge="cimr"
              amount={formatMoney(res.cimrEstimatedPensionMonthly, lang)}
            />
          </>
        ) : (
          <LineItem
            label={L('Pension CMR (2% / année)', 'معاش CMR (2% لكل سنة)')}
            orgBadge="cmr"
            amount={formatMoney(res.cmrPensionMonthly, lang)}
          />
        )}
        <LineItem
          label={L('Total pension mensuelle', 'مجموع المعاش الشهري')}
          amount={formatMoney(res.totalMonthlyPension, lang)}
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
