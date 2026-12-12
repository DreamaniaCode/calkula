import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Card } from '../../components/Card';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { GlossyButton } from '../../components/Motion';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import {
  DEFAULT_DARET_GROUPS,
  DaretGroup,
  loadDaretGroups,
  saveDaretGroups,
} from '../../storage/daretStorage';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Daret'>;
};

export function DaretScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [groups, setGroups] = useState<DaretGroup[]>(DEFAULT_DARET_GROUPS);
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_DARET_GROUPS[0].id);
  const [newMemberName, setNewMemberName] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupAmount, setNewGroupAmount] = useState('1000');

  useEffect(() => {
    loadDaretGroups().then((loaded) => {
      setGroups(loaded);
      if (loaded[0]) setSelectedId(loaded[0].id);
    });
  }, []);

  const persist = (next: DaretGroup[]) => {
    setGroups(next);
    saveDaretGroups(next);
  };

  const active = groups.find((g) => g.id === selectedId) ?? groups[0];
  const potTotal = active.monthlyContribution * active.members.length;
  const collected =
    active.members.filter((m) => m.paid).length * active.monthlyContribution;
  const beneficiary =
    active.members[(active.currentRound - 1) % Math.max(1, active.members.length)];

  const togglePaid = (memberId: string) => {
    persist(
      groups.map((g) =>
        g.id === active.id
          ? {
              ...g,
              members: g.members.map((m) =>
                m.id === memberId ? { ...m, paid: !m.paid } : m
              ),
            }
          : g
      )
    );
  };

  const nextRound = () => {
    persist(
      groups.map((g) =>
        g.id === active.id
          ? {
              ...g,
              currentRound:
                (g.currentRound % Math.max(1, g.members.length)) + 1,
              members: g.members.map((m) => ({ ...m, paid: false })),
            }
          : g
      )
    );
  };

  const addMember = () => {
    const trimmed = newMemberName.trim();
    if (!trimmed) return;
    persist(
      groups.map((g) =>
        g.id === active.id
          ? {
              ...g,
              members: [
                ...g.members,
                { id: String(Date.now()), name: trimmed, paid: false },
              ],
            }
          : g
      )
    );
    setNewMemberName('');
  };

  const removeMember = (memberId: string) => {
    if (active.members.length <= 1) return;
    persist(
      groups.map((g) =>
        g.id === active.id
          ? {
              ...g,
              members: g.members.filter((m) => m.id !== memberId),
            }
          : g
      )
    );
  };

  const createGroup = () => {
    const name = newGroupName.trim();
    const amt = parseFloat(newGroupAmount) || 1000;
    if (!name) return;
    const newGroup: DaretGroup = {
      id: `daret-${Date.now()}`,
      name,
      monthlyContribution: amt,
      currentRound: 1,
      members: [
        { id: `m-${Date.now()}-1`, name: L('Moi', 'أنا'), paid: false },
        { id: `m-${Date.now()}-2`, name: L('Membre 2', 'عضو 2'), paid: false },
      ],
    };
    persist([newGroup, ...groups]);
    setSelectedId(newGroup.id);
    setNewGroupName('');
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubDaretTitle')}
        subtitle={t('hubDaretDesc')}
        onBack={() => navigation.goBack()}
      />

      {/* Group Selector Pills */}
      <View
        style={[
          styles.groupRow,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
        ]}
      >
        {groups.map((g) => {
          const isSel = g.id === active.id;
          return (
            <TouchableOpacity
              key={g.id}
              onPress={() => setSelectedId(g.id)}
              style={[
                styles.groupPill,
                {
                  backgroundColor: isSel ? colors.primary : colors.card,
                  borderColor: isSel ? colors.primary : colors.glassBorder,
                },
              ]}
            >
              <Text
                style={{
                  color: isSel ? '#FFFFFF' : colors.text,
                  fontFamily: fonts.bold,
                  fontSize: 12.5,
                }}
              >
                {g.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Card gradientColors={colors.roleGradients.employee}>
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Cagnotte mensuelle totale', 'المبلغ الإجمالي للدور')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {formatMoney(potTotal, lang, 0)}
        </Text>
        <Text
          style={[
            styles.heroSub,
            { fontFamily: fonts.medium, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Tour actuel', 'الدور الحالي')} #{active.currentRound} ·{' '}
          {L('Bénéficiaire', 'المستفيد')}: {beneficiary?.name ?? '—'}
        </Text>
      </Card>

      <Card>
        <LineItem
          label={L('Cotisation par personne', 'المساهمة الشهرية')}
          amount={formatMoney(active.monthlyContribution, lang, 0)}
        />
        <LineItem
          label={L('Collecté ce mois-ci', 'المجمع هذا الشهر')}
          amount={formatMoney(collected, lang, 0)}
          valueColor={collected >= potTotal ? colors.success : colors.accent}
          showDivider={false}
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
          {L('Participants & Ordre des tours', 'المشاركون وترتيب الأدوار')}
        </Text>
        {active.members.map((m, idx) => {
          const isTurn = idx + 1 === active.currentRound;
          return (
            <View
              key={m.id}
              style={[
                styles.memberRow,
                {
                  borderBottomColor: colors.border,
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                },
              ]}
            >
              <TouchableOpacity
                onPress={() => togglePaid(m.id)}
                style={[
                  styles.memberLeft,
                  { flexDirection: isRTL ? 'row-reverse' : 'row' },
                ]}
              >
                <Ionicons
                  name={m.paid ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={m.paid ? colors.success : colors.textMuted}
                />
                <Text
                  style={{
                    color: colors.text,
                    fontFamily: isTurn ? fonts.extrabold : fonts.medium,
                    fontSize: 14,
                  }}
                >
                  {idx + 1}. {m.name} {isTurn ? '★' : ''}
                </Text>
              </TouchableOpacity>
              <View style={styles.memberActions}>
                <Text
                  style={{
                    color: m.paid ? colors.success : colors.accent,
                    fontFamily: fonts.bold,
                    fontSize: 12,
                  }}
                >
                  {m.paid ? L('Payé', 'مدفوع') : L('En attente', 'في الانتظار')}
                </Text>
                <TouchableOpacity onPress={() => removeMember(m.id)}>
                  <Ionicons
                    name="trash-outline"
                    size={17}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        <View style={styles.addRow}>
          <MoneyInput
            label={L('Ajouter un participant', 'إضافة مشارك')}
            value={newMemberName}
            onChangeText={setNewMemberName}
            placeholder={L('Nom', 'الاسم')}
            numeric={false}
          />
          <GlossyButton
            label={L('Ajouter au Daret', 'إضافة للدارت')}
            icon="person-add-outline"
            onPress={addMember}
          />
        </View>
      </Card>

      <View style={styles.nextBtnWrap}>
        <GlossyButton
          label={L('Passer au tour suivant', 'الانتقال للدور الموالي')}
          icon="arrow-forward-circle-outline"
          onPress={nextRound}
        />
      </View>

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
          {L('Créer un nouveau groupe Daret', 'إنشاء مجموعة دارت جديدة')}
        </Text>
        <MoneyInput
          label={L('Nom du groupe', 'اسم المجموعة')}
          value={newGroupName}
          onChangeText={setNewGroupName}
          placeholder="Daret Famille"
          numeric={false}
        />
        <MoneyInput
          label={L('Cotisation mensuelle', 'المساهمة الشهرية')}
          value={newGroupAmount}
          onChangeText={setNewGroupAmount}
          suffix={t('mad')}
        />
        <GlossyButton
          label={L('Créer le groupe', 'إنشاء المجموعة')}
          icon="add-circle-outline"
          onPress={createGroup}
        />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  groupRow: { flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  groupPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  heroLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  heroValue: {
    color: '#FFFFFF',
    fontSize: 30,
    marginTop: 4,
    writingDirection: 'ltr',
    fontVariant: ['tabular-nums'],
  },
  heroSub: { color: 'rgba(255,255,255,0.9)', fontSize: 12.5, marginTop: 6 },
  sectionTitle: { fontSize: 15, marginBottom: 8 },
  memberRow: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  memberLeft: { flex: 1, alignItems: 'center', gap: 10 },
  memberActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  addRow: { marginTop: 12 },
  nextBtnWrap: { marginBottom: 14 },
});
