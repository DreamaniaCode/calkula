import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '../../components/Card';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { calculateZakat } from '../../engines/dailyFinance';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Zakat'>;
};

export function ZakatScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [cashStr, setCashStr] = useState('90000');
  const [goldGramsStr, setGoldGramsStr] = useState('0');
  const [goldPriceStr, setGoldPriceStr] = useState('800');
  const [silverGramsStr, setSilverGramsStr] = useState('0');
  const [silverPriceStr, setSilverPriceStr] = useState('10');
  const [businessStr, setBusinessStr] = useState('0');
  const [debtsStr, setDebtsStr] = useState('0');

  const res = useMemo(
    () =>
      calculateZakat({
        cashSavings: parseFloat(cashStr) || 0,
        goldGrams: parseFloat(goldGramsStr) || 0,
        goldPricePerGram: parseFloat(goldPriceStr) || 0,
        silverGrams: parseFloat(silverGramsStr) || 0,
        silverPricePerGram: parseFloat(silverPriceStr) || 0,
        businessAssets: parseFloat(businessStr) || 0,
        shortTermDebts: parseFloat(debtsStr) || 0,
      }),
    [
      cashStr,
      goldGramsStr,
      goldPriceStr,
      silverGramsStr,
      silverPriceStr,
      businessStr,
      debtsStr,
    ]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubZakatTitle')}
        subtitle={t('hubZakatDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card gradientColors={colors.roleGradients.state_employee}>
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Zakat à payer (2,5%)', 'مبلغ الزكاة الواجب (2.5%)')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {formatMoney(res.zakatDue, lang)}
        </Text>
        <Text
          style={[
            styles.heroSub,
            { fontFamily: fonts.medium, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {res.isEligible
            ? L('Éligible — Patrimoine ≥ Nissab', 'تجب الزكاة — المال بلغ النصاب')
            : L('Non imposable — En dessous du Nissab', 'غير خاضع — أقل من النصاب')}
        </Text>
      </Card>

      <Card>
        <MoneyInput
          label={L('Épargne & Liquidités (1 an)', 'المدخرات والسيولة (حول كامل)')}
          value={cashStr}
          onChangeText={setCashStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Or détenu (grammes)', 'الذهب المملوك (غرام)')}
          value={goldGramsStr}
          onChangeText={setGoldGramsStr}
          suffix="g"
        />
        <MoneyInput
          label={L('Prix du gramme d’or (24K)', 'سعر غرام الذهب (عيار 24)')}
          value={goldPriceStr}
          onChangeText={setGoldPriceStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Argent détenu (grammes)', 'الفضة المملوكة (غرام)')}
          value={silverGramsStr}
          onChangeText={setSilverGramsStr}
          suffix="g"
        />
        <MoneyInput
          label={L('Prix du gramme d’argent', 'سعر غرام الفضة')}
          value={silverPriceStr}
          onChangeText={setSilverPriceStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Marchandises / Actifs commerciaux', 'عروض التجارة والبضائع')}
          value={businessStr}
          onChangeText={setBusinessStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Dettes à court terme à déduire', 'الديون المستحقة للخصم')}
          value={debtsStr}
          onChangeText={setDebtsStr}
          suffix={t('mad')}
        />
      </Card>

      <Card>
        <LineItem
          label={L('Nissab (85g d’or)', 'النصاب الشرعي (85 غرام ذهب)')}
          amount={formatMoney(res.nissabMad, lang)}
        />
        <LineItem
          label={L('Assiette nette soumise à Zakat', 'الوعاء الصافي للزكاة')}
          amount={formatMoney(res.netZakatableWealth, lang)}
        />
        <LineItem
          label={L('Zakat El Mal (2,5%)', 'زكاة المال (2.5%)')}
          amount={formatMoney(res.zakatDue, lang)}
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
