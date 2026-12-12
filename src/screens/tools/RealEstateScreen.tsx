import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { ChipSelector } from '../../components/ChipSelector';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import {
  FinancingMode,
  PropertyType,
  calculateRealEstate,
} from '../../engines/realEstateAuto';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'RealEstate'>;
};

export function RealEstateScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [priceStr, setPriceStr] = useState('600000');
  const [propertyType, setPropertyType] = useState<PropertyType>('residential');
  const [financingMode, setFinancingMode] = useState<FinancingMode>('classic');
  const [downStr, setDownStr] = useState('100000');
  const [rateStr, setRateStr] = useState('4.5');
  const [yearsStr, setYearsStr] = useState('20');
  const [eligible, setEligible] = useState(true);

  const res = useMemo(
    () =>
      calculateRealEstate({
        propertyPrice: parseFloat(priceStr) || 0,
        propertyType,
        financingMode,
        downPayment: parseFloat(downStr) || 0,
        annualRateOrMarginPercent: parseFloat(rateStr) || 0,
        years: parseFloat(yearsStr) || 1,
        firstTimeBuyerEligible: eligible,
      }),
    [priceStr, propertyType, financingMode, downStr, rateStr, yearsStr, eligible]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubRealEstateTitle')}
        subtitle={t('hubRealEstateDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card gradientColors={colors.roleGradients.state_employee}>
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Mensualité estimée', 'الأداء الشهري التقديري')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {formatMoney(res.monthlyPayment, lang)}
        </Text>
        <Text
          style={[
            styles.heroSub,
            { fontFamily: fonts.medium, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Aide Daam Sakane', 'دعم السكن المباشر')}:{' '}
          {formatMoney(res.daamSakaneAmount, lang, 0)}
        </Text>
      </Card>

      <Card>
        <ChipSelector
          label={L('Type de bien', 'نوع العقار')}
          options={[
            { label: L('Logement', 'سكن'), value: 'residential' as PropertyType },
            { label: L('Terrain nu', 'أرض'), value: 'land' as PropertyType },
          ]}
          selectedValue={propertyType}
          onSelect={setPropertyType}
        />
        <ChipSelector
          label={L('Mode de financement', 'نوع التمويل')}
          options={[
            { label: L('Crédit classique', 'قرض كلاسيكي'), value: 'classic' as FinancingMode },
            { label: L('Mourabaha (Participatif)', 'المرابحة (تشاركي)'), value: 'mourabaha' as FinancingMode },
          ]}
          selectedValue={financingMode}
          onSelect={setFinancingMode}
        />
        <MoneyInput
          label={L('Prix du bien', 'ثمن العقار')}
          value={priceStr}
          onChangeText={setPriceStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Apport personnel', 'التسبيق الشخصي')}
          value={downStr}
          onChangeText={setDownStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={
            financingMode === 'classic'
              ? L('Taux d’intérêt annuel (%)', 'نسبة الفائدة السنوية (%)')
              : L('Marge annuelle Mourabaha (%)', 'نسبة هامش المرابحة (%)')
          }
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
            {L('Éligible Daam Sakane (1ère acquisition)', 'مستفيد من دعم السكن')}
          </Text>
          <Switch
            value={eligible}
            onValueChange={setEligible}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      <Card>
        <LineItem
          label={L('Enregistrement (4% / 5%)', 'واجبات التسجيل')}
          amount={formatMoney(res.enregistrementFee, lang)}
        />
        <LineItem
          label={L('Conservation foncière (1,5% + 200)', 'المحافظة العقارية')}
          amount={formatMoney(res.conservationFee, lang)}
        />
        <LineItem
          label={L('Honoraires Notaire TTC + Divers', 'أتعاب الموثق ومصاريف')}
          amount={formatMoney(res.notaryFeeTtc + res.miscFee, lang)}
        />
        <LineItem
          label={L('Total frais de notaire & taxes', 'مجموع مصاريف الموثق')}
          amount={formatMoney(res.totalNotaryAndTaxes, lang)}
          valueColor={colors.accent}
        />
        <LineItem
          label={L('Montant financé par la banque', 'المبلغ المموّل من البنك')}
          amount={formatMoney(res.amountToFinance, lang)}
        />
        <LineItem
          label={L('Cash total nécessaire à la signature', 'السيولة المطلوبة عند التوقيع')}
          amount={formatMoney(res.totalCashNeededAtSigning, lang)}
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
  switchRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
});
