import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { ActionButtons } from '../components/ActionButtons';
import { BreakdownBar } from '../components/BreakdownBar';
import { Card } from '../components/Card';
import { ChipSelector } from '../components/ChipSelector';
import { LineItem } from '../components/LineItem';
import { MoneyInput } from '../components/MoneyInput';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { calculateSavings } from '../engines/savingsCalculator';
import { useLanguage } from '../i18n/LanguageContext';
import { formatMoney, formatSignedMoney } from '../i18n/translations';
import { useHistory } from '../storage/HistoryContext';
import { useTheme } from '../theme/ThemeContext';
import { FinanceStackParamList } from '../navigation/types';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Savings'>;
};

const YEAR_PRESETS = [1, 3, 5, 10, 15, 20];

export function SavingsScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, t, isRTL, fonts } = useLanguage();
  const { addHistoryItem } = useHistory();

  const [initialStr, setInitialStr] = useState('10000');
  const [monthlyStr, setMonthlyStr] = useState('1500');
  const [rateStr, setRateStr] = useState('5');
  const [yearsStr, setYearsStr] = useState('10');

  const result = useMemo(
    () =>
      calculateSavings({
        initialAmount: parseFloat(initialStr) || 0,
        monthlyContribution: parseFloat(monthlyStr) || 0,
        annualRatePercent: parseFloat(rateStr) || 0,
        years: Math.max(1, parseInt(yearsStr, 10) || 1),
      }),
    [initialStr, monthlyStr, rateStr, yearsStr]
  );

  const handleSave = () => {
    addHistoryItem({
      category: 'savings',
      title: t('savingsTitle'),
      primaryLabel: t('projectedCapital'),
      primaryValue: formatMoney(result.finalAmount, lang),
      summary: `${yearsStr} ${t('years')} · ${rateStr}%`,
      lines: [
        { label: t('totalInvested'), value: formatMoney(result.totalContributed, lang) },
        { label: t('interestEarned'), value: formatMoney(result.totalInterestEarned, lang) },
        { label: t('projectedCapital'), value: formatMoney(result.finalAmount, lang) },
      ],
    });
  };

  const handleShare = async () => {
    const msg = [
      `📈 ${t('appName')} — ${t('savingsTitle')}`,
      `${t('totalInvested')}: ${formatMoney(result.totalContributed, lang)}`,
      `${t('interestEarned')}: +${formatMoney(result.totalInterestEarned, lang)}`,
      `✅ ${t('projectedCapital')} (${yearsStr} ${t('years')}): ${formatMoney(result.finalAmount, lang)}`,
    ].join('\n');
    try {
      await Share.share({ message: msg });
    } catch {
      // Cancelled
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('savingsTitle')}
        onBack={() => navigation.goBack()}
      />

      <Card style={{ borderColor: colors.primary, borderWidth: 1.5 }}>
        <Text
          style={[
            styles.heroLabel,
            {
              color: colors.textMuted,
              fontFamily: fonts.semibold,
              textAlign: isRTL ? 'right' : 'left',
            },
          ]}
        >
          {t('projectedCapital')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            {
              color: colors.primary,
              fontFamily: fonts.extrabold,
              textAlign: isRTL ? 'right' : 'left',
            },
          ]}
        >
          {formatMoney(result.finalAmount, lang)}
        </Text>

        <BreakdownBar
          total={result.finalAmount}
          segments={[
            {
              key: 'invested',
              label: t('totalInvested'),
              amount: result.totalContributed,
              color: colors.segments.cnss,
            },
            {
              key: 'interest',
              label: t('interestEarned'),
              amount: result.totalInterestEarned,
              color: colors.segments.net,
            },
          ]}
        />
      </Card>

      <Card>
        <MoneyInput
          label={t('initialCapital')}
          value={initialStr}
          onChangeText={setInitialStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={t('monthlyDeposit')}
          value={monthlyStr}
          onChangeText={setMonthlyStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={t('annualReturn')}
          value={rateStr}
          onChangeText={setRateStr}
          suffix="%"
        />
        <MoneyInput
          label={t('horizonYears')}
          value={yearsStr}
          onChangeText={setYearsStr}
          suffix={t('years')}
        />
        <ChipSelector
          scrollable
          options={YEAR_PRESETS.map((y) => ({
            label: `${y} ${t('years')}`,
            value: String(y),
          }))}
          selectedValue={yearsStr}
          onSelect={setYearsStr}
        />
      </Card>

      <Card>
        <LineItem
          label={t('totalInvested')}
          amount={formatMoney(result.totalContributed, lang)}
        />
        <LineItem
          label={t('interestEarned')}
          sublabel={`+${result.gainPercent.toFixed(1)}%`}
          amount={formatSignedMoney(result.totalInterestEarned, lang, '+')}
          valueColor={colors.success}
        />
        <LineItem
          label={t('projectedCapital')}
          amount={formatMoney(result.finalAmount, lang)}
          bold
          showDivider={false}
        />
      </Card>

      <Card>
        <Text
          style={[
            styles.sectionTitle,
            {
              color: colors.text,
              fontFamily: fonts.extrabold,
              textAlign: isRTL ? 'right' : 'left',
            },
          ]}
        >
          {t('milestonesTitle')}
        </Text>
        {result.milestones.slice(0, 20).map((m) => (
          <LineItem
            key={m.year}
            label={`${t('yearCol')} ${m.year}`}
            sublabel={formatSignedMoney(m.interestEarned, lang, '+', 0)}
            amount={formatMoney(m.balance, lang, 0)}
            showDivider={m.year !== result.milestones.length}
          />
        ))}
      </Card>

      <ActionButtons onSave={handleSave} onShare={handleShare} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroLabel: { fontSize: 13 },
  heroValue: {
    fontSize: 30,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
    writingDirection: 'ltr',
  },
  sectionTitle: {
    fontSize: 15,
    marginBottom: 6,
  },
});
