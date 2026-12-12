import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '../../components/Card';
import { ChipSelector } from '../../components/ChipSelector';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { FuelType, calculateCarBudget } from '../../engines/realEstateAuto';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'CarVignette'>;
};

export function CarVignetteScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [cvStr, setCvStr] = useState('7');
  const [fuel, setFuel] = useState<FuelType>('diesel');
  const [kmStr, setKmStr] = useState('1200');
  const [consoStr, setConsoStr] = useState('5.8');
  const [priceStr, setPriceStr] = useState('12.5');
  const [insStr, setInsStr] = useState('3800');
  const [loanStr, setLoanStr] = useState('0');

  const res = useMemo(
    () =>
      calculateCarBudget({
        fiscalHp: parseFloat(cvStr) || 1,
        fuelType: fuel,
        monthlyKm: parseFloat(kmStr) || 0,
        litersPer100Km: parseFloat(consoStr) || 0,
        fuelPricePerLiter: parseFloat(priceStr) || 0,
        annualInsurance: parseFloat(insStr) || 0,
        monthlyLoan: parseFloat(loanStr) || 0,
      }),
    [cvStr, fuel, kmStr, consoStr, priceStr, insStr, loanStr]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubCarTitle')}
        subtitle={t('hubCarDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card gradientColors={colors.roleGradients.patron}>
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Budget Auto Mensuel Total', 'الميزانية الشهرية الإجمالية للسيارة')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {formatMoney(res.monthlyTotalCost, lang)}
        </Text>
        <Text
          style={[
            styles.heroSub,
            { fontFamily: fonts.medium, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Vignette annuelle', 'الضريبة السنوية (Vignette)')}:{' '}
          {formatMoney(res.vignetteAnnual, lang, 0)}
        </Text>
      </Card>

      <Card>
        <ChipSelector
          label={L('Motorisation', 'نوع المحرك')}
          options={[
            { label: L('Diesel', 'مازوط'), value: 'diesel' as FuelType },
            { label: L('Essence', 'بنزين'), value: 'essence' as FuelType },
            {
              label: L('Hybride / Électrique', 'هجين / كهربائي'),
              value: 'hybrid_electric' as FuelType,
            },
          ]}
          selectedValue={fuel}
          onSelect={setFuel}
        />
        <MoneyInput
          label={L('Puissance fiscale (CV)', 'القدرة الجبائية (CV)')}
          value={cvStr}
          onChangeText={setCvStr}
          suffix="CV"
        />
        <MoneyInput
          label={L('Kilométrage mensuel', 'المسافة الشهرية (km)')}
          value={kmStr}
          onChangeText={setKmStr}
          suffix="km"
        />
        <MoneyInput
          label={L('Consommation (L / 100 km)', 'الاستهلاك (لتر / 100 كلم)')}
          value={consoStr}
          onChangeText={setConsoStr}
          suffix="L"
        />
        <MoneyInput
          label={L('Prix du carburant / litre', 'ثمن اللتر')}
          value={priceStr}
          onChangeText={setPriceStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Assurance annuelle', 'التأمين السنوي')}
          value={insStr}
          onChangeText={setInsStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Mensualité crédit auto', 'أقساط القرض الشهرية')}
          value={loanStr}
          onChangeText={setLoanStr}
          suffix={t('mad')}
        />
      </Card>

      <Card>
        <LineItem
          label={L('Vignette annuelle', 'الضريبة السنوية')}
          amount={formatMoney(res.vignetteAnnual, lang, 0)}
        />
        <LineItem
          label={L('Carburant mensuel', 'مصاريف الوقود الشهرية')}
          amount={formatMoney(res.monthlyFuelCost, lang)}
        />
        <LineItem
          label={L('Coût annuel total', 'التكلفة السنوية الإجمالية')}
          amount={formatMoney(res.annualTotalCost, lang)}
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
  heroSub: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 12.5,
    marginTop: 6,
    writingDirection: 'ltr',
  },
});
