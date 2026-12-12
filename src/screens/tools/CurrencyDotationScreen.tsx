import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '../../components/Card';
import { ChipSelector } from '../../components/ChipSelector';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import {
  CurrencyCode,
  DOTATION_CEILINGS,
  calculateDotationStatus,
  convertCurrency,
} from '../../engines/dailyFinance';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney, formatNumber, formatPercent } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import {
  loadDotationSpent,
  saveDotationSpent,
} from '../../storage/daretStorage';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<
    FinanceStackParamList,
    'CurrencyDotation'
  >;
};

const CURRENCIES: CurrencyCode[] = ['EUR', 'USD', 'MAD', 'GBP', 'SAR', 'AED'];

export function CurrencyDotationScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [amountStr, setAmountStr] = useState('100');
  const [from, setFrom] = useState<CurrencyCode>('EUR');
  const [to, setTo] = useState<CurrencyCode>('MAD');
  const [feeStr, setFeeStr] = useState('2');

  const [ecomSpentStr, setEcomSpentStr] = useState('2500');
  const [touristSpentStr, setTouristSpentStr] = useState('0');

  useEffect(() => {
    loadDotationSpent().then((saved) => {
      if (saved.ecommerceSpent > 0) setEcomSpentStr(String(saved.ecommerceSpent));
      if (saved.touristSpent > 0) setTouristSpentStr(String(saved.touristSpent));
    });
  }, []);

  const updateEcom = (v: string) => {
    setEcomSpentStr(v);
    saveDotationSpent({
      ecommerceSpent: parseFloat(v) || 0,
      touristSpent: parseFloat(touristSpentStr) || 0,
    });
  };

  const updateTourist = (v: string) => {
    setTouristSpentStr(v);
    saveDotationSpent({
      ecommerceSpent: parseFloat(ecomSpentStr) || 0,
      touristSpent: parseFloat(v) || 0,
    });
  };

  const fx = useMemo(
    () =>
      convertCurrency({
        amount: parseFloat(amountStr) || 0,
        from,
        to,
        bankFeePercent: parseFloat(feeStr) || 0,
      }),
    [amountStr, from, to, feeStr]
  );

  const dot = useMemo(
    () =>
      calculateDotationStatus({
        ecommerceSpent: parseFloat(ecomSpentStr) || 0,
        touristSpent: parseFloat(touristSpentStr) || 0,
      }),
    [ecomSpentStr, touristSpentStr]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubCurrencyTitle')}
        subtitle={t('hubCurrencyDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card gradientColors={colors.roleGradients.patron}>
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Montant converti (net de frais)', 'المبلغ المحوّل (بعد الرسوم)')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {'\u2066'}
          {formatNumber(fx.netAfterFee, 2)} {to}
          {'\u2069'}
        </Text>
        <Text
          style={[
            styles.heroSub,
            { fontFamily: fonts.medium, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          1 {from} = {fx.effectiveRate.toFixed(3)} {to}
        </Text>
      </Card>

      <Card>
        <MoneyInput
          label={L('Montant à convertir', 'المبلغ المراد تحويله')}
          value={amountStr}
          onChangeText={setAmountStr}
          suffix={from}
        />
        <ChipSelector
          scrollable
          label={L('De', 'من')}
          options={CURRENCIES.map((c) => ({ label: c, value: c }))}
          selectedValue={from}
          onSelect={setFrom}
        />
        <ChipSelector
          scrollable
          label={L('Vers', 'إلى')}
          options={CURRENCIES.map((c) => ({ label: c, value: c }))}
          selectedValue={to}
          onSelect={setTo}
        />
        <MoneyInput
          label={L('Frais bancaires / change (%)', 'رسوم البنك / الصرف (%)')}
          value={feeStr}
          onChangeText={setFeeStr}
          suffix="%"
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
          {L('Suivi Dotations Office des Changes', 'تتبع المنحة السنوية (مكتب الصرف)')}
        </Text>
        <MoneyInput
          label={L('Dépenses E-Commerce cette année', 'مصاريف التجارة الإلكترونية هذه السنة')}
          value={ecomSpentStr}
          onChangeText={updateEcom}
          suffix={t('mad')}
        />
        <LineItem
          label={L('Reste Dotation E-Commerce (15 000 DH)', 'المتبقي من منحة التجارة الإلكترونية')}
          sublabel={formatPercent(dot.ecommerceUsagePercent / 100, 1)}
          amount={formatMoney(dot.ecommerceRemaining, lang, 0)}
          valueColor={dot.ecommerceExceeded ? colors.danger : colors.success}
        />
        <MoneyInput
          label={L('Dépenses Touristiques cette année', 'المصاريف السياحية هذه السنة')}
          value={touristSpentStr}
          onChangeText={updateTourist}
          suffix={t('mad')}
        />
        <LineItem
          label={L(
            `Reste Dotation Touristique (${DOTATION_CEILINGS.tourist.toLocaleString()} DH)`,
            'المتبقي من المنحة السياحية (100 ألف د.م)'
          )}
          sublabel={formatPercent(dot.touristUsagePercent / 100, 1)}
          amount={formatMoney(dot.touristRemaining, lang, 0)}
          valueColor={dot.touristExceeded ? colors.danger : colors.success}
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
  heroSub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12.5,
    marginTop: 6,
    writingDirection: 'ltr',
  },
  sectionTitle: { fontSize: 15, marginBottom: 10 },
});
