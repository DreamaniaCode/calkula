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
import {
  AutoEntrepreneurActivity,
  AutoEntrepreneurPeriod,
  MOROCCO_TVA_RATES,
  TvaMode,
  calculateAutoEntrepreneur,
  calculateTva,
} from '../engines/tvaAutoEntrepreneur';
import { useLanguage } from '../i18n/LanguageContext';
import { formatMoney, formatPercent } from '../i18n/translations';
import { useHistory } from '../storage/HistoryContext';
import { useTheme } from '../theme/ThemeContext';
import { FinanceStackParamList } from '../navigation/types';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'TvaAutoEnt'>;
};

type SectionTab = 'tva' | 'ae';

export function TvaAutoEntScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, t, isRTL, fonts } = useLanguage();
  const { addHistoryItem } = useHistory();

  const [activeTab, setActiveTab] = useState<SectionTab>('tva');

  // TVA state
  const [tvaMode, setTvaMode] = useState<TvaMode>('htToTtc');
  const [tvaRate, setTvaRate] = useState<number>(20);
  const [tvaAmountStr, setTvaAmountStr] = useState('1000');

  // Auto-Entrepreneur state
  const [aeActivity, setAeActivity] =
    useState<AutoEntrepreneurActivity>('services');
  const [aePeriod, setAePeriod] = useState<AutoEntrepreneurPeriod>('quarterly');
  const [aeRevenueStr, setAeRevenueStr] = useState('30000');

  const tvaResult = useMemo(
    () =>
      calculateTva({
        amount: parseFloat(tvaAmountStr) || 0,
        ratePercent: tvaRate,
        mode: tvaMode,
      }),
    [tvaAmountStr, tvaRate, tvaMode]
  );

  const aeResult = useMemo(
    () =>
      calculateAutoEntrepreneur({
        revenue: parseFloat(aeRevenueStr) || 0,
        activity: aeActivity,
        period: aePeriod,
      }),
    [aeRevenueStr, aeActivity, aePeriod]
  );

  const handleSave = () => {
    if (activeTab === 'tva') {
      addHistoryItem({
        category: 'tva',
        title: `${t('tvaSection')} (${tvaResult.ratePercent}%)`,
        primaryLabel: tvaMode === 'htToTtc' ? t('amountTtc') : t('amountHt'),
        primaryValue: formatMoney(
          tvaMode === 'htToTtc' ? tvaResult.ttc : tvaResult.ht,
          lang
        ),
        summary: `${t('tvaAmount')}: ${formatMoney(tvaResult.tva, lang)}`,
        lines: [
          { label: t('amountHt'), value: formatMoney(tvaResult.ht, lang) },
          { label: t('tvaAmount'), value: formatMoney(tvaResult.tva, lang) },
          { label: t('amountTtc'), value: formatMoney(tvaResult.ttc, lang) },
        ],
      });
    } else {
      addHistoryItem({
        category: 'tva',
        title: t('autoEntSection'),
        primaryLabel: t('taxDue'),
        primaryValue: formatMoney(aeResult.taxAmount, lang),
        summary: `${t('turnoverLabel')}: ${formatMoney(aeResult.revenue, lang)}`,
        lines: [
          { label: t('turnoverLabel'), value: formatMoney(aeResult.revenue, lang) },
          { label: t('taxDue'), value: formatMoney(aeResult.taxAmount, lang) },
          { label: t('netRevenue'), value: formatMoney(aeResult.netAfterTax, lang) },
        ],
      });
    }
  };

  const handleShare = async () => {
    const msg =
      activeTab === 'tva'
        ? [
            `🧾 ${t('appName')} — ${t('tvaSection')} (${tvaResult.ratePercent}%)`,
            `${t('amountHt')}: ${formatMoney(tvaResult.ht, lang)}`,
            `${t('tvaAmount')}: ${formatMoney(tvaResult.tva, lang)}`,
            `✅ ${t('amountTtc')}: ${formatMoney(tvaResult.ttc, lang)}`,
          ].join('\n')
        : [
            `💼 ${t('appName')} — ${t('autoEntSection')}`,
            `${t('turnoverLabel')}: ${formatMoney(aeResult.revenue, lang)}`,
            `✅ ${t('taxDue')} (${formatPercent(aeResult.taxRate, 1)}): ${formatMoney(aeResult.taxAmount, lang)}`,
            `${t('netRevenue')}: ${formatMoney(aeResult.netAfterTax, lang)}`,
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
        title={t('tvaAutoTitle')}
        onBack={() => navigation.goBack()}
      />

      <ChipSelector
        options={[
          { label: t('tvaSection'), value: 'tva' as SectionTab },
          { label: t('autoEntSection'), value: 'ae' as SectionTab },
        ]}
        selectedValue={activeTab}
        onSelect={setActiveTab}
      />

      {activeTab === 'tva' ? (
        <>
          <Card>
            <ChipSelector
              options={[
                { label: t('htToTtc'), value: 'htToTtc' as TvaMode },
                { label: t('ttcToHt'), value: 'ttcToHt' as TvaMode },
              ]}
              selectedValue={tvaMode}
              onSelect={setTvaMode}
            />
            <MoneyInput
              label={t('amountLabel')}
              value={tvaAmountStr}
              onChangeText={setTvaAmountStr}
              suffix={t('mad')}
            />
            <ChipSelector
              label={t('tvaRateLabel')}
              options={MOROCCO_TVA_RATES.map((r) => ({
                label: `${r}%`,
                value: r,
              }))}
              selectedValue={tvaRate}
              onSelect={setTvaRate}
            />
          </Card>

          <Card style={{ borderColor: colors.primary, borderWidth: 1.5 }}>
            <LineItem
              label={t('amountHt')}
              amount={formatMoney(tvaResult.ht, lang)}
              bold={tvaMode === 'ttcToHt'}
              valueColor={tvaMode === 'ttcToHt' ? colors.primary : colors.text}
            />
            <LineItem
              label={`${t('tvaAmount')} (${tvaResult.ratePercent}%)`}
              amount={formatMoney(tvaResult.tva, lang)}
              valueColor={colors.accent}
            />
            <LineItem
              label={t('amountTtc')}
              amount={formatMoney(tvaResult.ttc, lang)}
              bold={tvaMode === 'htToTtc'}
              valueColor={tvaMode === 'htToTtc' ? colors.primary : colors.text}
              showDivider={false}
            />
          </Card>
        </>
      ) : (
        <>
          <Card>
            <ChipSelector
              label={t('activityType')}
              options={[
                {
                  label: t('commerceActivity'),
                  value: 'commerce' as AutoEntrepreneurActivity,
                },
                {
                  label: t('servicesActivity'),
                  value: 'services' as AutoEntrepreneurActivity,
                },
              ]}
              selectedValue={aeActivity}
              onSelect={setAeActivity}
            />
            <ChipSelector
              label={t('periodLabel')}
              options={[
                { label: t('monthly'), value: 'monthly' as AutoEntrepreneurPeriod },
                {
                  label: t('quarterly'),
                  value: 'quarterly' as AutoEntrepreneurPeriod,
                },
                { label: t('annual'), value: 'annual' as AutoEntrepreneurPeriod },
              ]}
              selectedValue={aePeriod}
              onSelect={setAePeriod}
            />
            <MoneyInput
              label={t('turnoverLabel')}
              value={aeRevenueStr}
              onChangeText={setAeRevenueStr}
              suffix={t('mad')}
            />
          </Card>

          <Card style={{ borderColor: colors.primary, borderWidth: 1.5 }}>
            <LineItem
              label={t('taxDue')}
              sublabel={formatPercent(aeResult.taxRate, 1)}
              amount={formatMoney(aeResult.taxAmount, lang)}
              bold
              valueColor={colors.accent}
            />
            <LineItem
              label={t('netRevenue')}
              amount={formatMoney(aeResult.netAfterTax, lang)}
              bold
              valueColor={colors.primary}
            />
            <LineItem
              label={t('annualizedTurnover')}
              amount={formatMoney(aeResult.annualizedRevenue, lang)}
            />
            <LineItem
              label={t('ceilingUsage')}
              sublabel={formatMoney(aeResult.annualCeiling, lang, 0)}
              amount={formatPercent(aeResult.ceilingUsagePercent / 100, 1)}
              valueColor={
                aeResult.exceedsCeiling ? colors.danger : colors.success
              }
              showDivider={false}
            />
            {aeResult.exceedsCeiling ? (
              <View
                style={[
                  styles.warningBox,
                  { backgroundColor: colors.dangerSoft },
                ]}
              >
                <Text
                  style={[
                    styles.warningText,
                    {
                      color: colors.danger,
                      fontFamily: fonts.bold,
                      textAlign: isRTL ? 'right' : 'left',
                    },
                  ]}
                >
                  {t('ceilingExceeded')}
                </Text>
              </View>
            ) : null}
          </Card>
        </>
      )}

      <ActionButtons onSave={handleSave} onShare={handleShare} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  warningBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
  },
  warningText: {
    fontSize: 13,
  },
});
