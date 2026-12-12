import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '../../components/Card';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { calculateEcommerceCod } from '../../engines/businessFinance';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney, formatPercent } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'EcommerceCod'>;
};

export function EcommerceCodScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [priceStr, setPriceStr] = useState('249');
  const [costStr, setCostStr] = useState('65');
  const [packStr, setPackStr] = useState('8');
  const [deliveryStr, setDeliveryStr] = useState('35');
  const [cpaStr, setCpaStr] = useState('25');
  const [confirmStr, setConfirmStr] = useState('70');
  const [deliverStr, setDeliverStr] = useState('68');
  const [leadsStr, setLeadsStr] = useState('300');

  const res = useMemo(
    () =>
      calculateEcommerceCod({
        sellingPrice: parseFloat(priceStr) || 0,
        productCost: parseFloat(costStr) || 0,
        packagingCost: parseFloat(packStr) || 0,
        deliveryFee: parseFloat(deliveryStr) || 0,
        adCpa: parseFloat(cpaStr) || 0,
        confirmationRatePercent: parseFloat(confirmStr) || 0,
        deliveryRatePercent: parseFloat(deliverStr) || 0,
        monthlyLeads: parseFloat(leadsStr) || 0,
      }),
    [
      priceStr,
      costStr,
      packStr,
      deliveryStr,
      cpaStr,
      confirmStr,
      deliverStr,
      leadsStr,
    ]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubCodTitle')}
        subtitle={t('hubCodDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card
        gradientColors={
          res.netProfitMonthly >= 0
            ? colors.roleGradients.employee
            : ['#DC2626', '#991B1B', '#7F1D1D']
        }
      >
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Bénéfice Net Mensuel COD', 'صافي الربح الشهري COD')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {formatMoney(res.netProfitMonthly, lang)}
        </Text>
        <Text
          style={[
            styles.heroSub,
            { fontFamily: fonts.medium, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Marge nette', 'هامش الربح')}:{' '}
          {formatPercent(res.netMarginPercent / 100, 1)} ·{' '}
          {Math.round(res.deliveredOrders)} {L('livrées', 'تم تسليمها')}
        </Text>
      </Card>

      <Card>
        <MoneyInput
          label={L('Prix de vente COD', 'ثمن البيع COD')}
          value={priceStr}
          onChangeText={setPriceStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Coût produit', 'ثمن السلعة')}
          value={costStr}
          onChangeText={setCostStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Emballage', 'التغليف')}
          value={packStr}
          onChangeText={setPackStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Livraison', 'التوصيل')}
          value={deliveryStr}
          onChangeText={setDeliveryStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Coût pub par lead (CPA)', 'تكلفة الإشهار لكل طلب')}
          value={cpaStr}
          onChangeText={setCpaStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Taux de confirmation (%)', 'نسبة التأكيد (%)')}
          value={confirmStr}
          onChangeText={setConfirmStr}
          suffix="%"
        />
        <MoneyInput
          label={L('Taux de livraison (%)', 'نسبة التسليم (%)')}
          value={deliverStr}
          onChangeText={setDeliverStr}
          suffix="%"
        />
        <MoneyInput
          label={L('Leads par mois', 'عدد الطلبات الشهرية')}
          value={leadsStr}
          onChangeText={setLeadsStr}
        />
      </Card>

      <Card>
        <LineItem
          label={L('Chiffre d’affaires livré', 'رقم المعاملات')}
          amount={formatMoney(res.totalRevenue, lang)}
        />
        <LineItem
          label={L('Budget publicitaire total', 'مجموع ميزانية الإشهار')}
          amount={formatMoney(res.totalAdSpend, lang)}
        />
        <LineItem
          label={L('Profit net / commande livrée', 'الربح الصافي للطلب الواحد')}
          amount={formatMoney(res.profitPerDeliveredOrder, lang)}
        />
        <LineItem
          label={L('Seuil de rentabilité (Livraison min)', 'أدنى نسبة تسليم للربح')}
          amount={formatPercent(res.breakEvenDeliveryRate / 100, 1)}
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
