import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Card } from '../../components/Card';
import { ChipSelector } from '../../components/ChipSelector';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { GlossyButton } from '../../components/Motion';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import {
  GroupParticipant,
  calculateEqualSplit,
  calculateGroupSettlement,
} from '../../engines/dailyFinance';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'SplitBill'>;
};

type Mode = 'equal' | 'group';

export function SplitBillScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [mode, setMode] = useState<Mode>('equal');
  const [billStr, setBillStr] = useState('450');
  const [tipStr, setTipStr] = useState('10');
  const [peopleStr, setPeopleStr] = useState('3');

  const [participants, setParticipants] = useState<GroupParticipant[]>([
    { name: 'Youssef', paid: 300 },
    { name: 'Salma', paid: 120 },
    { name: 'Amine', paid: 0 },
  ]);
  const [newName, setNewName] = useState('');
  const [newPaid, setNewPaid] = useState('0');

  const equalRes = useMemo(
    () =>
      calculateEqualSplit({
        totalBill: parseFloat(billStr) || 0,
        tipPercent: parseFloat(tipStr) || 0,
        peopleCount: parseInt(peopleStr, 10) || 1,
      }),
    [billStr, tipStr, peopleStr]
  );

  const groupRes = useMemo(
    () => calculateGroupSettlement(participants),
    [participants]
  );

  const addParticipant = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setParticipants((prev) => [
      ...prev,
      { name: trimmed, paid: parseFloat(newPaid) || 0 },
    ]);
    setNewName('');
    setNewPaid('0');
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubSplitTitle')}
        subtitle={t('hubSplitDesc')}
        onBack={() => navigation.goBack()}
      />

      <ChipSelector
        options={[
          { label: L('Addition égale', 'تقسيم متساوٍ'), value: 'equal' as Mode },
          { label: L('Dépenses de groupe', 'حساب المجموعة'), value: 'group' as Mode },
        ]}
        selectedValue={mode}
        onSelect={setMode}
      />

      {mode === 'equal' ? (
        <>
          <Card gradientColors={colors.roleGradients.employee}>
            <Text
              style={[
                styles.heroLabel,
                { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
              ]}
            >
              {L('Part par personne', 'حصة كل شخص')}
            </Text>
            <Text
              style={[
                styles.heroValue,
                { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
              ]}
            >
              {formatMoney(equalRes.perPerson, lang)}
            </Text>
          </Card>

          <Card>
            <MoneyInput
              label={L('Total de l’addition', 'مجموع الفاتورة')}
              value={billStr}
              onChangeText={setBillStr}
              suffix={t('mad')}
            />
            <MoneyInput
              label={L('Pourboire (%)', 'الإكرامية (%)')}
              value={tipStr}
              onChangeText={setTipStr}
              suffix="%"
            />
            <MoneyInput
              label={L('Nombre de personnes', 'عدد الأشخاص')}
              value={peopleStr}
              onChangeText={setPeopleStr}
            />
          </Card>

          <Card>
            <LineItem
              label={L('Pourboire', 'الإكرامية')}
              amount={formatMoney(equalRes.tipAmount, lang)}
            />
            <LineItem
              label={L('Total avec pourboire', 'المجموع مع الإكرامية')}
              amount={formatMoney(equalRes.totalWithTip, lang)}
              bold
              showDivider={false}
            />
          </Card>
        </>
      ) : (
        <>
          <Card gradientColors={colors.roleGradients.patron}>
            <Text
              style={[
                styles.heroLabel,
                { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
              ]}
            >
              {L('Coût moyen par personne', 'المتوسط لكل شخص')}
            </Text>
            <Text
              style={[
                styles.heroValue,
                { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
              ]}
            >
              {formatMoney(groupRes.perPerson, lang)}
            </Text>
          </Card>

          <Card>
            {participants.map((p, idx) => (
              <View
                key={`${p.name}-${idx}`}
                style={[
                  styles.partRow,
                  {
                    borderBottomColor: colors.border,
                    flexDirection: isRTL ? 'row-reverse' : 'row',
                  },
                ]}
              >
                <Text
                  style={{
                    color: colors.text,
                    fontFamily: fonts.bold,
                    flex: 1,
                    textAlign: isRTL ? 'right' : 'left',
                  }}
                >
                  {p.name}
                </Text>
                <Text
                  style={{
                    color: colors.primary,
                    fontFamily: fonts.bold,
                    writingDirection: 'ltr',
                  }}
                >
                  {formatMoney(p.paid, lang)}
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    setParticipants((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Ionicons
                    name="trash-outline"
                    size={17}
                    color={colors.danger}
                  />
                </TouchableOpacity>
              </View>
            ))}

            <View style={styles.addPartBox}>
              <MoneyInput
                label={L('Prénom', 'الاسم')}
                value={newName}
                onChangeText={setNewName}
                numeric={false}
              />
              <MoneyInput
                label={L('Montant payé', 'المبلغ المدفوع')}
                value={newPaid}
                onChangeText={setNewPaid}
                suffix={t('mad')}
              />
              <GlossyButton
                label={L('Ajouter', 'إضافة')}
                icon="add-circle-outline"
                onPress={addParticipant}
              />
            </View>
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
              {L('Qui doit combien à qui', 'التسوية بين المجموعة')}
            </Text>
            {groupRes.transfers.length === 0 ? (
              <Text
                style={{
                  color: colors.textMuted,
                  fontFamily: fonts.regular,
                  textAlign: isRTL ? 'right' : 'left',
                }}
              >
                {L('Tout est équilibré !', 'الحساب متوازن!')}
              </Text>
            ) : (
              groupRes.transfers.map((tr, i) => (
                <LineItem
                  key={i}
                  label={`${tr.from} → ${tr.to}`}
                  amount={formatMoney(tr.amount, lang)}
                  valueColor={colors.accent}
                  showDivider={i < groupRes.transfers.length - 1}
                />
              ))
            )}
          </Card>
        </>
      )}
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
  partRow: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    gap: 10,
  },
  addPartBox: { marginTop: 12 },
  sectionTitle: { fontSize: 15, marginBottom: 8 },
});
