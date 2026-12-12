import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { ActionButtons } from '../components/ActionButtons';
import { Card } from '../components/Card';
import { ChipSelector } from '../components/ChipSelector';
import { LineItem } from '../components/LineItem';
import { MoneyInput } from '../components/MoneyInput';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { calculateCredit } from '../engines/creditCalculator';
import { useLanguage } from '../i18n/LanguageContext';
import { formatMoney, formatPercent } from '../i18n/translations';
import { useHistory } from '../storage/HistoryContext';
import { useTheme } from '../theme/ThemeContext';
import { FinanceStackParamList } from '../navigation/types';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Credit'>;
};

const DURATION_PRESETS = [24, 60, 120, 180, 240, 300];

export function CreditScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, t, isRTL, fonts } = useLanguage();
  const { addHistoryItem } = useHistory();

  const [principalStr, setPrincipalStr] = useState('300000');
  const [rateStr, setRateStr] = useState('4.5');
  const [monthsStr, setMonthsStr] = useState('240');
  const [insuranceStr, setInsuranceStr] = useState('0.3');
  const [incomeStr, setIncomeStr] = useState('');

  const result = useMemo(
    () =>
      calculateCredit({
        principal: parseFloat(principalStr) || 0,
        annualRatePercent: parseFloat(rateStr) || 0,
        months: Math.max(1, parseInt(monthsStr, 10) || 12),
        insuranceRatePercent: parseFloat(insuranceStr) || 0,
        monthlyIncome: parseFloat(incomeStr) || 0,
      }),
    [principalStr, rateStr, monthsStr, insuranceStr, incomeStr]
  );

  const handleSave = () => {
    addHistoryItem({
      category: 'credit',
      title: t('creditTitle'),
      primaryLabel: t('monthlyPaymentTotal'),
      primaryValue: formatMoney(result.mensualiteTotale, lang),
      summary: `${formatMoney(result.principal, lang, 0)} · ${result.months} ${t('months')} · ${result.annualRatePercent}%`,
      lines: [
        { label: t('loanAmount'), value: formatMoney(result.principal, lang) },
        { label: t('monthlyPaymentTotal'), value: formatMoney(result.mensualiteTotale, lang) },
        { label: t('totalInterest'), value: formatMoney(result.totalInterest, lang) },
        { label: t('totalCost'), value: formatMoney(result.totalCostOfCredit, lang) },
      ],
    });
  };

  const handleShare = async () => {
    const msg = [
      `🏦 ${t('appName')} — ${t('creditTitle')}`,
      `${t('loanAmount')}: ${formatMoney(result.principal, lang)}`,
      `${t('durationMonths')}: ${result.months} ${t('months')} (${result.annualRatePercent}%)`,
      `✅ ${t('monthlyPaymentTotal')}: ${formatMoney(result.mensualiteTotale, lang)}`,
      `• ${t('totalInterest')}: ${formatMoney(result.totalInterest, lang)}`,
      `• ${t('totalRepaid')}: ${formatMoney(result.totalPaid, lang)}`,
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
        title={t('creditTitle')}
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
          {t('monthlyPaymentTotal')}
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
          {formatMoney(result.mensualiteTotale, lang)}
        </Text>
        {result.debtRatio !== null ? (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: result.exceeds40Percent
                  ? colors.dangerSoft
                  : colors.successSoft,
                alignSelf: isRTL ? 'flex-end' : 'flex-start',
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                {
                  color: result.exceeds40Percent
                    ? colors.danger
                    : colors.success,
                  fontFamily: fonts.bold,
                },
              ]}
            >
              {t('debtRatio')}: {formatPercent(result.debtRatio, 1)} —{' '}
              {result.exceeds40Percent ? t('debtWarning') : t('debtOk')}
            </Text>
          </View>
        ) : null}
      </Card>

      <Card>
        <MoneyInput
          label={t('loanAmount')}
          value={principalStr}
          onChangeText={setPrincipalStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={t('interestRate')}
          value={rateStr}
          onChangeText={setRateStr}
          suffix="%"
        />
        <MoneyInput
          label={t('durationMonths')}
          value={monthsStr}
          onChangeText={setMonthsStr}
          suffix={t('months')}
        />
        <ChipSelector
          scrollable
          options={DURATION_PRESETS.map((m) => ({
            label: `${m} (${Math.round(m / 12)} ${t('years')})`,
            value: String(m),
          }))}
          selectedValue={monthsStr}
          onSelect={setMonthsStr}
        />
        <MoneyInput
          label={t('insuranceRate')}
          value={insuranceStr}
          onChangeText={setInsuranceStr}
          suffix="%"
        />
        <MoneyInput
          label={t('monthlyIncomeOpt')}
          value={incomeStr}
          onChangeText={setIncomeStr}
          suffix={t('mad')}
        />
      </Card>

      <Card>
        <LineItem
          label={t('paymentExclIns')}
          amount={formatMoney(result.mensualiteHorsAssurance, lang)}
        />
        <LineItem
          label={t('monthlyInsurance')}
          amount={formatMoney(result.assuranceMensuelle, lang)}
        />
        <LineItem
          label={t('totalInterest')}
          amount={formatMoney(result.totalInterest, lang)}
        />
        <LineItem
          label={t('totalInsurance')}
          amount={formatMoney(result.totalInsurance, lang)}
        />
        <LineItem
          label={t('totalCost')}
          amount={formatMoney(result.totalCostOfCredit, lang)}
          valueColor={colors.accent}
        />
        <LineItem
          label={t('totalRepaid')}
          amount={formatMoney(result.totalPaid, lang)}
          bold
          showDivider={false}
        />
      </Card>

      {result.yearlySchedule.length > 0 ? (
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
            {t('yearlySchedule')}
          </Text>
          <View
            style={[
              styles.tableRow,
              styles.tableHeader,
              {
                borderBottomColor: colors.border,
                flexDirection: isRTL ? 'row-reverse' : 'row',
              },
            ]}
          >
            <Text style={[styles.colYear, { color: colors.textMuted }]}>
              {t('yearCol')}
            </Text>
            <Text style={[styles.colNum, { color: colors.textMuted }]}>
              {t('principalCol')}
            </Text>
            <Text style={[styles.colNum, { color: colors.textMuted }]}>
              {t('interestCol')}
            </Text>
            <Text style={[styles.colNum, { color: colors.textMuted }]}>
              {t('balanceCol')}
            </Text>
          </View>
          {result.yearlySchedule.slice(0, 25).map((row) => (
            <View
              key={row.year}
              style={[
                styles.tableRow,
                {
                  borderBottomColor: colors.border,
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                },
              ]}
            >
              <Text style={[styles.colYear, { color: colors.text }]}>
                {row.year}
              </Text>
              <Text style={[styles.colNum, { color: colors.text }]}>
                {Math.round(row.principalPaid).toLocaleString()}
              </Text>
              <Text style={[styles.colNum, { color: colors.accent }]}>
                {Math.round(row.interestPaid).toLocaleString()}
              </Text>
              <Text style={[styles.colNum, { color: colors.textMuted }]}>
                {Math.round(row.remainingBalance).toLocaleString()}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}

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
  badge: {
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 8,
  },
  tableRow: {
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  tableHeader: {
    borderBottomWidth: 1,
  },
  colYear: {
    width: 44,
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    writingDirection: 'ltr',
  },
  colNum: {
    flex: 1,
    fontSize: 12,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
    writingDirection: 'ltr',
  },
});
