import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { ChipSelector } from '../../components/ChipSelector';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { GlossyButton } from '../../components/Motion';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import {
  EmployeeCategory,
  calculateSeverance,
} from '../../engines/careerFinance';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Severance'>;
};

export function SeveranceScreen({ navigation }: Props) {
  const rootNav = useNavigation<any>();
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [grossStr, setGrossStr] = useState('12000');
  const [yearsStr, setYearsStr] = useState('6');
  const [category, setCategory] = useState<EmployeeCategory>('cadre');
  const [abusive, setAbusive] = useState(false);
  const [leaveDaysStr, setLeaveDaysStr] = useState('12');

  const res = useMemo(
    () =>
      calculateSeverance({
        monthlyGross: parseFloat(grossStr) || 0,
        yearsOfService: parseFloat(yearsStr) || 0,
        employeeCategory: category,
        abusiveDismissal: abusive,
        unusedLeaveDays: parseFloat(leaveDaysStr) || 0,
      }),
    [grossStr, yearsStr, category, abusive, leaveDaysStr]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubSeveranceTitle')}
        subtitle={t('hubSeveranceDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card gradientColors={colors.roleGradients.patron}>
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Total Solde de Tout Compte estimé', 'المجموع التقديري للتصفية')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {formatMoney(res.totalSettlement, lang)}
        </Text>
        <Text
          style={[
            styles.heroSub,
            { fontFamily: fonts.medium, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Heures légales Art. 53', 'ساعات التعويض المادة 53')}:{' '}
          {Math.round(res.legalSeveranceHours)}h
        </Text>
      </Card>

      <Card>
        <MoneyInput
          label={t('brutSalaryLabel')}
          value={grossStr}
          onChangeText={setGrossStr}
          suffix={t('mad')}
        />
        <MoneyInput
          label={t('seniorityYears')}
          value={yearsStr}
          onChangeText={setYearsStr}
          suffix={t('years')}
        />
        <ChipSelector
          label={L('Catégorie professionnelle', 'الفئة المهنية')}
          options={[
            { label: L('Cadre', 'إطار'), value: 'cadre' as EmployeeCategory },
            { label: L('Employé', 'مستخدم'), value: 'employe' as EmployeeCategory },
            { label: L('Ouvrier', 'عامل'), value: 'ouvrier' as EmployeeCategory },
          ]}
          selectedValue={category}
          onSelect={setCategory}
        />
        <MoneyInput
          label={L('Jours de congé non pris', 'أيام العطلة غير المستهلكة')}
          value={leaveDaysStr}
          onChangeText={setLeaveDaysStr}
          suffix={t('days')}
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
            {L('Licenciement abusif (Art. 41)', 'فصل تعسفي (المادة 41)')}
          </Text>
          <Switch
            value={abusive}
            onValueChange={setAbusive}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      <Card>
        <LineItem
          label={L('Indemnité de licenciement (Art. 53)', 'تعويض الفصل (المادة 53)')}
          sublabel={`${Math.round(res.legalSeveranceHours)} h`}
          amount={formatMoney(res.legalSeverancePay, lang)}
        />
        <LineItem
          label={L('Indemnité de préavis', 'تعويض أجل الإخطار')}
          amount={formatMoney(res.noticePay, lang)}
        />
        <LineItem
          label={L('Indemnité compensatrice de congé', 'تعويض العطلة المتبقية')}
          amount={formatMoney(res.unusedLeavePay, lang)}
        />
        {abusive ? (
          <LineItem
            label={L('Dommages-intérêts (Art. 41)', 'التعويض عن الضرر (المادة 41)')}
            amount={formatMoney(res.damagesPay, lang)}
            valueColor={colors.accent}
          />
        ) : null}
        <LineItem
          label={L('Total global', 'المجموع الإجمالي')}
          amount={formatMoney(res.totalSettlement, lang)}
          bold
          valueColor={colors.primary}
          showDivider={false}
        />
      </Card>

      <View style={styles.ctaWrap}>
        <GlossyButton
          label={L('Générer Reçu Solde de Tout Compte PDF', 'إنشاء وصل تصفية كل حساب PDF')}
          icon="document-text-outline"
          onPress={() =>
            rootNav.navigate('DocumentsTab', {
              screen: 'DocumentEditor',
              params: { docType: 'solde_tout_compte' },
            })
          }
        />
      </View>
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
  switchRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  ctaWrap: { marginBottom: 20 },
});
