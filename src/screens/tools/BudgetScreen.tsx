import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { BreakdownBar } from '../../components/BreakdownBar';
import { Card } from '../../components/Card';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { useRole } from '../../context/RoleContext';
import { calculateBudget } from '../../engines/dailyFinance';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney, formatPercent } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Budget'>;
};

export function BudgetScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const { latestPayroll } = useRole();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [incomeStr, setIncomeStr] = useState(
    String(Math.round(latestPayroll.netMonthly || 10000))
  );
  const [housingStr, setHousingStr] = useState('3000');
  const [billsStr, setBillsStr] = useState('700');
  const [transportStr, setTransportStr] = useState('600');
  const [otherStr, setOtherStr] = useState('500');
  const [savingsStr, setSavingsStr] = useState('1500');

  const res = useMemo(
    () =>
      calculateBudget({
        netIncome: parseFloat(incomeStr) || 0,
        housing: parseFloat(housingStr) || 0,
        bills: parseFloat(billsStr) || 0,
        transport: parseFloat(transportStr) || 0,
        otherFixed: parseFloat(otherStr) || 0,
        savingsGoal: parseFloat(savingsStr) || 0,
      }),
    [incomeStr, housingStr, billsStr, transportStr, otherStr, savingsStr]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubBudgetTitle')}
        subtitle={t('hubBudgetDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card
        gradientColors={
          res.isDeficit
            ? ['#DC2626', '#991B1B', '#7F1D1D']
            : colors.roleGradients.employee
        }
      >
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Reste à vivre mensuel', 'المتبقي الشهري للعيش')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {formatMoney(res.disposableMonthly, lang)}
        </Text>
        <Text
          style={[
            styles.heroSub,
            { fontFamily: fonts.medium, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Budget disponible par jour', 'الميزانية اليومية المتاحة')}:{' '}
          {formatMoney(res.dailyBudget, lang)}
        </Text>

        <BreakdownBar
          onHero
          total={res.netIncome}
          segments={[
            {
              key: 'fixed',
              label: L('Besoins', 'الاحتياجات'),
              amount: res.totalFixed,
              color: '#60A5FA',
            },
            {
              key: 'save',
              label: L('Épargne', 'الادخار'),
              amount: res.savingsGoal,
              color: '#FBBF24',
            },
            {
              key: 'free',
              label: L('Reste', 'المتبقي'),
              amount: Math.max(0, res.disposableMonthly),
              color: '#34D399',
            },
          ]}
        />
      </Card>

      <Card>
        <MoneyInput
          label={L('Revenu mensuel net', 'الدخل الشهري الصافي')}
          value={incomeStr}
          onChangeText={setIncomeStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Loyer / Crédit logement', 'الكراء / قرض السكن')}
          value={housingStr}
          onChangeText={setHousingStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Factures (Eau, Élec, Wi-Fi)', 'الفواتير (الماء، الكهرباء، الإنترنت)')}
          value={billsStr}
          onChangeText={setBillsStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Transport / Carburant', 'النقل / الوقود')}
          value={transportStr}
          onChangeText={setTransportStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Autres charges fixes', 'مصاريف قارة أخرى')}
          value={otherStr}
          onChangeText={setOtherStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={L('Objectif épargne mensuelle', 'هدف الادخار الشهري')}
          value={savingsStr}
          onChangeText={setSavingsStr}
          suffix={t('mad')}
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
          {L('Comparaison Règle 50 / 30 / 20', 'مقارنة قاعدة 50 / 30 / 20')}
        </Text>
        <LineItem
          label={L('Besoins fixes (cible 50%)', 'الاحتياجات الأساسية (الهدف 50%)')}
          sublabel={`${L('Actuel', 'الحالي')}: ${formatPercent(res.needsShare, 0)}`}
          amount={`${formatMoney(res.totalFixed, lang, 0)} / ${formatMoney(res.needsTarget, lang, 0)}`}
        />
        <LineItem
          label={L('Épargne (cible 20%)', 'الادخار (الهدف 20%)')}
          sublabel={`${L('Actuel', 'الحالي')}: ${formatPercent(res.savingsShare, 0)}`}
          amount={`${formatMoney(res.savingsGoal, lang, 0)} / ${formatMoney(res.savingsTarget, lang, 0)}`}
        />
        <LineItem
          label={L('Loisirs & Vie courante (cible 30%)', 'الترفيه والمصاريف اليومية (الهدف 30%)')}
          sublabel={`${L('Actuel', 'الحالي')}: ${formatPercent(res.wantsShare, 0)}`}
          amount={`${formatMoney(Math.max(0, res.disposableMonthly), lang, 0)} / ${formatMoney(res.wantsTarget, lang, 0)}`}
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
    fontSize: 13,
    marginTop: 6,
    writingDirection: 'ltr',
  },
  sectionTitle: { fontSize: 15, marginBottom: 6 },
});
