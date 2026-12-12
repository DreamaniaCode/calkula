import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Share, StyleSheet, Text } from 'react-native';
import { ActionButtons } from '../components/ActionButtons';
import { Card } from '../components/Card';
import { ChipSelector } from '../components/ChipSelector';
import { LineItem } from '../components/LineItem';
import { MoneyInput } from '../components/MoneyInput';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  calculateOvertime,
  calculatePaidLeave,
  hourlyRateFromMonthly,
} from '../engines/overtimeCalculator';
import { useLanguage } from '../i18n/LanguageContext';
import { formatMoney } from '../i18n/translations';
import { useHistory } from '../storage/HistoryContext';
import { useTheme } from '../theme/ThemeContext';
import { FinanceStackParamList } from '../navigation/types';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Overtime'>;
};

type Mode = 'overtime' | 'leave';

export function OvertimeScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, t, isRTL, fonts } = useLanguage();
  const { addHistoryItem } = useHistory();

  const [mode, setMode] = useState<Mode>('overtime');
  const [monthlySalaryStr, setMonthlySalaryStr] = useState('9550');
  const [hoursDay25Str, setHoursDay25Str] = useState('6');
  const [hoursNight50Str, setHoursNight50Str] = useState('2');
  const [hoursHolidayDay50Str, setHoursHolidayDay50Str] = useState('0');
  const [hoursHolidayNight100Str, setHoursHolidayNight100Str] = useState('0');

  const [monthsWorkedStr, setMonthsWorkedStr] = useState('12');
  const [seniorityStr, setSeniorityStr] = useState('3');

  const monthlySalary = parseFloat(monthlySalaryStr) || 0;
  const hourlyRate = useMemo(
    () => hourlyRateFromMonthly(monthlySalary),
    [monthlySalary]
  );

  const otResult = useMemo(
    () =>
      calculateOvertime({
        hourlyRate,
        hoursDay25: parseFloat(hoursDay25Str) || 0,
        hoursNight50: parseFloat(hoursNight50Str) || 0,
        hoursHolidayDay50: parseFloat(hoursHolidayDay50Str) || 0,
        hoursHolidayNight100: parseFloat(hoursHolidayNight100Str) || 0,
      }),
    [
      hourlyRate,
      hoursDay25Str,
      hoursNight50Str,
      hoursHolidayDay50Str,
      hoursHolidayNight100Str,
    ]
  );

  const leaveResult = useMemo(
    () =>
      calculatePaidLeave({
        monthlySalary,
        monthsWorked: parseFloat(monthsWorkedStr) || 0,
        seniorityYears: parseFloat(seniorityStr) || 0,
      }),
    [monthlySalary, monthsWorkedStr, seniorityStr]
  );

  const handleSave = () => {
    if (mode === 'overtime') {
      addHistoryItem({
        category: 'overtime',
        title: t('overtimeTab'),
        primaryLabel: t('totalOvertimePay'),
        primaryValue: formatMoney(otResult.totalOvertimePay, lang),
        summary: `${otResult.totalHours} ${t('hours')} · ${formatMoney(hourlyRate, lang)}/${t('hours')}`,
        lines: [
          { label: t('hoursDay25'), value: formatMoney(otResult.amountDay25, lang) },
          { label: t('hoursNight50'), value: formatMoney(otResult.amountNight50, lang) },
          { label: t('hoursHolidayDay50'), value: formatMoney(otResult.amountHolidayDay50, lang) },
          { label: t('hoursHolidayNight100'), value: formatMoney(otResult.amountHolidayNight100, lang) },
          { label: t('totalOvertimePay'), value: formatMoney(otResult.totalOvertimePay, lang) },
        ],
      });
    } else {
      addHistoryItem({
        category: 'overtime',
        title: t('leaveTab'),
        primaryLabel: t('leaveDaysEarned'),
        primaryValue: `${leaveResult.totalLeaveDays.toFixed(1)} ${t('days')}`,
        summary: `${t('estimatedLeaveValue')}: ${formatMoney(leaveResult.estimatedLeavePay, lang)}`,
        lines: [
          { label: t('leaveDaysEarned'), value: `${leaveResult.totalLeaveDays.toFixed(1)} ${t('days')}` },
          { label: t('estimatedLeaveValue'), value: formatMoney(leaveResult.estimatedLeavePay, lang) },
        ],
      });
    }
  };

  const handleShare = async () => {
    const msg =
      mode === 'overtime'
        ? [
            `⏱️ ${t('appName')} — ${t('overtimeTab')}`,
            `${t('hourlyRateLabel')}: ${formatMoney(hourlyRate, lang)}`,
            `✅ ${t('totalOvertimePay')} (${otResult.totalHours}h): ${formatMoney(otResult.totalOvertimePay, lang)}`,
          ].join('\n')
        : [
            `🌴 ${t('appName')} — ${t('leaveTab')}`,
            `${t('leaveDaysEarned')}: ${leaveResult.totalLeaveDays.toFixed(1)} ${t('days')}`,
            `✅ ${t('estimatedLeaveValue')}: ${formatMoney(leaveResult.estimatedLeavePay, lang)}`,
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
        title={t('overtimeTitle')}
        onBack={() => navigation.goBack()}
      />

      <ChipSelector
        options={[
          { label: t('overtimeTab'), value: 'overtime' as Mode },
          { label: t('leaveTab'), value: 'leave' as Mode },
        ]}
        selectedValue={mode}
        onSelect={setMode}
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
          {mode === 'overtime' ? t('totalOvertimePay') : t('leaveDaysEarned')}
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
          {mode === 'overtime'
            ? formatMoney(otResult.totalOvertimePay, lang)
            : `\u2066${leaveResult.totalLeaveDays.toFixed(1)}\u2069 ${t('days')}`}
        </Text>
        <Text
          style={[
            styles.subHero,
            {
              color: colors.textMuted,
              fontFamily: fonts.regular,
              textAlign: isRTL ? 'right' : 'left',
            },
          ]}
        >
          {mode === 'overtime'
            ? `${t('hourlyRateLabel')}: ${formatMoney(hourlyRate, lang)}`
            : `${t('estimatedLeaveValue')}: ${formatMoney(leaveResult.estimatedLeavePay, lang)}`}
        </Text>
      </Card>

      <Card>
        <MoneyInput
          label={t('salaryToHourly')}
          value={monthlySalaryStr}
          onChangeText={setMonthlySalaryStr}
          suffix={t('mad')}
        />

        {mode === 'overtime' ? (
          <>
            <MoneyInput
              label={t('hoursDay25')}
              value={hoursDay25Str}
              onChangeText={setHoursDay25Str}
              suffix={t('hours')}
            />
            <MoneyInput
              label={t('hoursNight50')}
              value={hoursNight50Str}
              onChangeText={setHoursNight50Str}
              suffix={t('hours')}
            />
            <MoneyInput
              label={t('hoursHolidayDay50')}
              value={hoursHolidayDay50Str}
              onChangeText={setHoursHolidayDay50Str}
              suffix={t('hours')}
            />
            <MoneyInput
              label={t('hoursHolidayNight100')}
              value={hoursHolidayNight100Str}
              onChangeText={setHoursHolidayNight100Str}
              suffix={t('hours')}
            />
          </>
        ) : (
          <>
            <MoneyInput
              label={t('monthsWorked')}
              value={monthsWorkedStr}
              onChangeText={setMonthsWorkedStr}
              suffix={t('months')}
            />
            <MoneyInput
              label={t('seniorityYears')}
              value={seniorityStr}
              onChangeText={setSeniorityStr}
              suffix={t('years')}
            />
          </>
        )}
      </Card>

      <Card>
        {mode === 'overtime' ? (
          <>
            <LineItem
              label={t('hoursDay25')}
              amount={formatMoney(otResult.amountDay25, lang)}
            />
            <LineItem
              label={t('hoursNight50')}
              amount={formatMoney(otResult.amountNight50, lang)}
            />
            <LineItem
              label={t('hoursHolidayDay50')}
              amount={formatMoney(otResult.amountHolidayDay50, lang)}
            />
            <LineItem
              label={t('hoursHolidayNight100')}
              amount={formatMoney(otResult.amountHolidayNight100, lang)}
            />
            <LineItem
              label={t('totalOvertimePay')}
              amount={formatMoney(otResult.totalOvertimePay, lang)}
              bold
              valueColor={colors.primary}
              showDivider={false}
            />
          </>
        ) : (
          <>
            <LineItem
              label={t('leaveDaysEarned')}
              amount={`${leaveResult.totalLeaveDays.toFixed(1)} ${t('days')}`}
            />
            <LineItem
              label={t('estimatedLeaveValue')}
              amount={formatMoney(leaveResult.estimatedLeavePay, lang)}
              bold
              valueColor={colors.primary}
              showDivider={false}
            />
          </>
        )}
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
  subHero: {
    fontSize: 13,
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
});
