import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { compareFounderCompensation } from '../../engines/businessFinance';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'CorporateTax'>;
};

export function CorporateTaxScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [envelopeStr, setEnvelopeStr] = useState('360000');
  const [isRateStr, setIsRateStr] = useState('20');
  const [divTaxStr, setDivTaxStr] = useState('10');
  const [cimrEnabled, setCimrEnabled] = useState(false);

  const res = useMemo(
    () =>
      compareFounderCompensation({
        annualCompanyEnvelope: parseFloat(envelopeStr) || 0,
        cimrEnabled,
        cimrRate: 0.06,
        isRatePercent: parseFloat(isRateStr) || 20,
        dividendTaxRatePercent: parseFloat(divTaxStr) || 10,
      }),
    [envelopeStr, cimrEnabled, isRateStr, divTaxStr]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubCorpTaxTitle')}
        subtitle={t('hubCorpTaxDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card gradientColors={colors.roleGradients.patron}>
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Option la plus avantageuse (Net en poche)', 'الخيار الأكثر ربحا')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {res.recommended === 'salary'
            ? L('Salaire IR (LF 2027)', 'الأجر الشهري IR')
            : L('IS + Dividendes', 'ضريبة الشركات + الأرباح')}
        </Text>
        <Text
          style={[
            styles.heroSub,
            { fontFamily: fonts.medium, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Gain annuel', 'الربح السنوي')}: +{formatMoney(res.annualAdvantage, lang, 0)}
        </Text>
      </Card>

      <Card>
        <MoneyInput
          label={L('Enveloppe annuelle disponible (Société)', 'الميزانية السنوية المتاحة للشركة')}
          value={envelopeStr}
          onChangeText={setEnvelopeStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Taux IS (%)', 'نسبة الضريبة على الشركات IS (%)')}
          value={isRateStr}
          onChangeText={setIsRateStr}
          suffix="%"
        />
        <MoneyInput
          label={L('Retenue à la source dividendes (%)', 'الضريبة على الأرباح (%)')}
          value={divTaxStr}
          onChangeText={setDivTaxStr}
          suffix="%"
        />
        <View
          style={[
            styles.switchRow,
            { flexDirection: isRTL ? 'row-reverse' : 'row' },
          ]}
        >
          <Text
            style={{
              color: colors.text,
              fontFamily: fonts.semibold,
              flex: 1,
              textAlign: isRTL ? 'right' : 'left',
            }}
          >
            {L('Inclure CIMR (6%) sur le salaire', 'إضافة CIMR (6%) على الأجر')}
          </Text>
          <Switch
            value={cimrEnabled}
            onValueChange={setCimrEnabled}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      <Card>
        <LineItem
          label={L('Option A — Salaire Brut Mensuel équivalent', 'الخيار أ — الأجر الخام الشهري')}
          amount={formatMoney(res.salaryGrossMonthly, lang)}
        />
        <LineItem
          label={L('Option A — Net annuel perçu', 'الخيار أ — الصافي السنوي')}
          amount={formatMoney(res.salaryNetAnnual, lang)}
          valueColor={
            res.recommended === 'salary' ? colors.success : colors.text
          }
          bold
        />
        <LineItem
          label={L('Option B — Impôt IS + TPA', 'الخيار ب — ضريبة الشركات + الأرباح')}
          amount={formatMoney(res.dividendIsTax + res.dividendTpaTax, lang)}
        />
        <LineItem
          label={L('Option B — Dividendes Nets annuels', 'الخيار ب — الأرباح الصافية السنوية')}
          amount={formatMoney(res.dividendNetAnnual, lang)}
          valueColor={
            res.recommended === 'dividends' ? colors.success : colors.text
          }
          bold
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
    fontSize: 24,
    marginTop: 4,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 12.5,
    marginTop: 6,
    writingDirection: 'ltr',
  },
  switchRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
});
