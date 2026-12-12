import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Share,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ActionButtons } from '../components/ActionButtons';
import { BrandLogo } from '../components/BrandLogo';
import { BreakdownBar } from '../components/BreakdownBar';
import { Card } from '../components/Card';
import { ChipSelector } from '../components/ChipSelector';
import { LineItem } from '../components/LineItem';
import { MoneyInput } from '../components/MoneyInput';
import { FadeSlideIn, GlossyButton, RoleSwitcher } from '../components/Motion';
import { ScreenContainer } from '../components/ScreenContainer';
import { useRole } from '../context/RoleContext';
import {
  CimrRegime,
  FiscalYear,
  TeamPayrollEntry,
  calculateBrutToNet,
  calculateNetToBrut,
  calculateTeamPayroll,
} from '../engines/moroccanPayroll';
import {
  MOROCCO_GRADE_INDEX_PRESETS,
  PublicInputMode,
  PublicRetirementRegime,
  ResidenceZone,
  calculatePublicPayroll,
} from '../engines/publicSectorPayroll';
import { useLanguage } from '../i18n/LanguageContext';
import { formatMoney, formatPercent, formatSignedMoney } from '../i18n/translations';
import { useHistory } from '../storage/HistoryContext';
import { useTheme } from '../theme/ThemeContext';

type CalcDirection = 'brutToNet' | 'netToBrut';
type Period = 'monthly' | 'annual';

const SALARY_PRESETS = [4500, 7500, 10000, 15000, 25000];
const CIMR_RATES = [0.03, 0.045, 0.06, 0.08, 0.1, 0.12];

export function SalaryScreen() {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const { lang, t, isRTL, setLang, fonts } = useLanguage();
  const { payrollDefaults, defaultsLoaded, addHistoryItem } = useHistory();
  const { role, setRole, setLatestPayroll } = useRole();

  // Shared fiscal year & period
  const [fiscalYear, setFiscalYear] = useState<FiscalYear>('2027');
  const [period, setPeriod] = useState<Period>('monthly');

  // Private / Patron state
  const [direction, setDirection] = useState<CalcDirection>('brutToNet');
  const [salaryStr, setSalaryStr] = useState('12000');
  const [cimrEnabled, setCimrEnabled] = useState(payrollDefaults.cimrEnabled);
  const [cimrRegime, setCimrRegime] = useState<CimrRegime>(
    payrollDefaults.cimrRegime
  );
  const [cimrRate, setCimrRate] = useState(payrollDefaults.cimrRate);
  const [dependents, setDependents] = useState(payrollDefaults.dependents);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [seniorityYearsStr, setSeniorityYearsStr] = useState('0');
  const [includeSeniorityInBase, setIncludeSeniorityInBase] = useState(true);
  const [taxableBonusesStr, setTaxableBonusesStr] = useState('0');
  const [exemptAllowancesStr, setExemptAllowancesStr] = useState('0');
  const [mutuelleStr, setMutuelleStr] = useState('0');

  const [showFiscalDetail, setShowFiscalDetail] = useState(false);
  const [showEmployerCost, setShowEmployerCost] = useState(false);
  const [syncedDefaults, setSyncedDefaults] = useState(false);

  // Patron Team Simulator state
  const [teamEntries, setTeamEntries] = useState<TeamPayrollEntry[]>([
    {
      id: 't1',
      label: 'Ingénieur / Cadre',
      count: 2,
      input: { baseSalary: 15000, cimrEnabled: true, cimrRate: 0.06 },
    },
    {
      id: 't2',
      label: 'Technicien / Commercial',
      count: 3,
      input: { baseSalary: 8000, cimrEnabled: false },
    },
  ]);
  const [newPostLabel, setNewPostLabel] = useState('Assistant(e) RH');
  const [newPostCount, setNewPostCount] = useState('1');
  const [newPostGross, setNewPostGross] = useState('7000');

  // Public Sector (Fonctionnaire) state
  const [publicMode, setPublicMode] = useState<PublicInputMode>('gross');
  const [publicGrossStr, setPublicGrossStr] = useState('12000');
  const [gradeIndexStr, setGradeIndexStr] = useState('336');
  const [residenceZone, setResidenceZone] = useState<ResidenceZone>('C');
  const [statutoryAllowancesStr, setStatutoryAllowancesStr] = useState('3500');
  const [retirementRegime, setRetirementRegime] =
    useState<PublicRetirementRegime>('cmr');
  const [cnopsEnabled, setCnopsEnabled] = useState(true);
  const [publicMutuelleEnabled, setPublicMutuelleEnabled] = useState(true);
  const [spouseDependent, setSpouseDependent] = useState(false);
  const [childrenCount, setChildrenCount] = useState(0);

  useEffect(() => {
    if (defaultsLoaded && !syncedDefaults) {
      setCimrEnabled(payrollDefaults.cimrEnabled);
      setCimrRegime(payrollDefaults.cimrRegime);
      setCimrRate(payrollDefaults.cimrRate);
      setDependents(payrollDefaults.dependents);
      setSyncedDefaults(true);
    }
  }, [defaultsLoaded, payrollDefaults, syncedDefaults]);

  const parsedInput = parseFloat(salaryStr) || 0;
  const monthlyInputAmount =
    period === 'annual' ? parsedInput / 12 : parsedInput;

  const privateBreakdown = useMemo(() => {
    const shared = {
      seniorityYears: parseFloat(seniorityYearsStr) || 0,
      includeSeniorityInBase,
      taxableBonuses: parseFloat(taxableBonusesStr) || 0,
      exemptAllowances: parseFloat(exemptAllowancesStr) || 0,
      cimrEnabled,
      cimrRate,
      cimrRegime,
      mutuelleEmployee: parseFloat(mutuelleStr) || 0,
      dependents,
      fiscalYear,
    };
    return direction === 'brutToNet'
      ? calculateBrutToNet({ ...shared, baseSalary: monthlyInputAmount })
      : calculateNetToBrut(monthlyInputAmount, shared);
  }, [
    direction,
    monthlyInputAmount,
    seniorityYearsStr,
    includeSeniorityInBase,
    taxableBonusesStr,
    exemptAllowancesStr,
    cimrEnabled,
    cimrRate,
    cimrRegime,
    mutuelleStr,
    dependents,
    fiscalYear,
  ]);

  const lf2027GainPrivate = useMemo(() => {
    if (fiscalYear !== '2027') return 0;
    const ref26 = calculateBrutToNet({
      baseSalary: privateBreakdown.baseSalaryMonthly,
      seniorityYears: parseFloat(seniorityYearsStr) || 0,
      includeSeniorityInBase,
      taxableBonuses: parseFloat(taxableBonusesStr) || 0,
      exemptAllowances: parseFloat(exemptAllowancesStr) || 0,
      cimrEnabled,
      cimrRate,
      cimrRegime,
      mutuelleEmployee: parseFloat(mutuelleStr) || 0,
      dependents,
      fiscalYear: '2026',
    });
    return privateBreakdown.netMonthly - ref26.netMonthly;
  }, [
    fiscalYear,
    privateBreakdown,
    seniorityYearsStr,
    includeSeniorityInBase,
    taxableBonusesStr,
    exemptAllowancesStr,
    cimrEnabled,
    cimrRate,
    cimrRegime,
    mutuelleStr,
    dependents,
  ]);

  const teamSummary = useMemo(
    () =>
      calculateTeamPayroll(
        teamEntries.map((item) => ({
          ...item,
          input: { ...item.input, fiscalYear },
        }))
      ),
    [teamEntries, fiscalYear]
  );

  const publicBreakdown = useMemo(
    () =>
      calculatePublicPayroll({
        mode: publicMode,
        grossSalaryMonthly: parseFloat(publicGrossStr) || 0,
        gradeIndex: parseFloat(gradeIndexStr) || 336,
        residenceZone,
        statutoryAllowances: parseFloat(statutoryAllowancesStr) || 0,
        retirementRegime,
        cnopsEnabled,
        mutuelleEnabled: publicMutuelleEnabled,
        spouseDependent,
        childrenCount,
        fiscalYear,
      }),
    [
      publicMode,
      publicGrossStr,
      gradeIndexStr,
      residenceZone,
      statutoryAllowancesStr,
      retirementRegime,
      cnopsEnabled,
      publicMutuelleEnabled,
      spouseDependent,
      childrenCount,
      fiscalYear,
    ]
  );

  // Sync active simulation snapshot into RoleContext for 1-tap PDF generation
  useEffect(() => {
    if (role === 'state_employee') {
      setLatestPayroll({
        role,
        monthLabel: 'Janvier 2027',
        grossMonthly: publicBreakdown.sbiMonthly,
        baseSalaryMonthly: publicBreakdown.traitementBaseMonthly,
        seniorityBonusMonthly: publicBreakdown.residenceAllowanceMonthly,
        taxableBonusesMonthly: publicBreakdown.statutoryAllowancesMonthly,
        exemptAllowancesMonthly: 0,
        cnssOrCnopsLabel: 'CNOPS (2,5%)',
        cnssOrCnopsAmount: publicBreakdown.cnopsEmployeeMonthly,
        amoAmount: 0,
        retirementLabel:
          publicBreakdown.retirementRegime === 'cmr'
            ? 'CMR (14%)'
            : 'RCAR (6%)',
        retirementAmount: publicBreakdown.retirementEmployeeMonthly,
        mutuelleAmount: publicBreakdown.mutuelleEmployeeMonthly,
        irNetAmount: publicBreakdown.irNetMonthly,
        familyAllowancesAmount: publicBreakdown.familyAllowancesMonthly,
        netMonthly: publicBreakdown.netMonthly,
        employerChargesMonthly:
          publicBreakdown.retirementEmployerMonthly +
          publicBreakdown.cnopsEmployerMonthly,
        totalEmployerCostMonthly:
          publicBreakdown.sbiMonthly +
          publicBreakdown.retirementEmployerMonthly +
          publicBreakdown.cnopsEmployerMonthly,
        isPublicSector: true,
      });
    } else {
      setLatestPayroll({
        role,
        monthLabel: 'Janvier 2027',
        grossMonthly: privateBreakdown.sbgMonthly,
        baseSalaryMonthly: privateBreakdown.baseSalaryMonthly,
        seniorityBonusMonthly: privateBreakdown.primeAncienneteMonthly,
        taxableBonusesMonthly: privateBreakdown.taxableBonusesMonthly,
        exemptAllowancesMonthly: privateBreakdown.exemptAllowancesMonthly,
        cnssOrCnopsLabel: 'CNSS (4,48%)',
        cnssOrCnopsAmount: privateBreakdown.cnssEmployeeMonthly,
        amoAmount: privateBreakdown.amoEmployeeMonthly,
        retirementLabel: privateBreakdown.cimrEnabled
          ? `CIMR (${formatPercent(privateBreakdown.cimrRate, 1)})`
          : 'CIMR',
        retirementAmount: privateBreakdown.cimrEmployeeMonthly,
        mutuelleAmount: privateBreakdown.mutuelleEmployeeMonthly,
        irNetAmount: privateBreakdown.irNetMonthly,
        familyAllowancesAmount: 0,
        netMonthly: privateBreakdown.netMonthly,
        employerChargesMonthly: privateBreakdown.totalEmployerChargesMonthly,
        totalEmployerCostMonthly: privateBreakdown.totalEmployerCostMonthly,
        isPublicSector: false,
      });
    }
  }, [role, privateBreakdown, publicBreakdown, setLatestPayroll]);

  const mult = period === 'annual' ? 12 : 1;

  const openDocument = (docType: 'payslip' | 'work_attestation') => {
    navigation.navigate('DocumentsTab', {
      screen: 'DocumentEditor',
      params: { docType },
    });
  };

  const handleAddTeamEntry = () => {
    const gross = parseFloat(newPostGross) || 0;
    const count = Math.max(1, parseInt(newPostCount, 10) || 1);
    if (gross <= 0) return;
    setTeamEntries((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        label: newPostLabel.trim() || 'Poste',
        count,
        input: { baseSalary: gross, cimrEnabled, cimrRate },
      },
    ]);
  };

  const handleSave = () => {
    if (role === 'state_employee') {
      addHistoryItem({
        category: 'salary',
        title: `${t('roleStateEmployee')} (LF ${fiscalYear})`,
        primaryLabel: t('netSalaryLabel'),
        primaryValue: formatMoney(publicBreakdown.netMonthly, lang),
        summary: `${t('brutSalaryLabel')}: ${formatMoney(publicBreakdown.sbiMonthly, lang)}`,
        lines: [
          {
            label: t('sbiLabel'),
            value: formatMoney(publicBreakdown.sbiMonthly, lang),
          },
          {
            label:
              publicBreakdown.retirementRegime === 'cmr'
                ? t('cmrLabel')
                : t('rcarLabel'),
            value: formatMoney(publicBreakdown.retirementEmployeeMonthly, lang),
          },
          {
            label: t('cnopsLabel'),
            value: formatMoney(publicBreakdown.cnopsEmployeeMonthly, lang),
          },
          {
            label: t('irNetLabel'),
            value: formatMoney(publicBreakdown.irNetMonthly, lang),
          },
          {
            label: t('netSalaryLabel'),
            value: formatMoney(publicBreakdown.netMonthly, lang),
          },
        ],
      });
      return;
    }

    addHistoryItem({
      category: 'salary',
      title: `${role === 'patron' ? t('rolePatron') : t('roleEmployee')} (LF ${fiscalYear})`,
      primaryLabel:
        role === 'patron' ? t('totalEmployerCost') : t('netSalaryLabel'),
      primaryValue: formatMoney(
        role === 'patron'
          ? privateBreakdown.totalEmployerCostMonthly
          : privateBreakdown.netMonthly,
        lang
      ),
      summary: `${t('brutSalaryLabel')}: ${formatMoney(privateBreakdown.sbgMonthly, lang)}`,
      lines: [
        {
          label: t('brutSalaryLabel'),
          value: formatMoney(privateBreakdown.sbgMonthly, lang),
        },
        {
          label: t('cnssLabel'),
          value: formatMoney(privateBreakdown.cnssEmployeeMonthly, lang),
        },
        {
          label: t('amoLabel'),
          value: formatMoney(privateBreakdown.amoEmployeeMonthly, lang),
        },
        ...(privateBreakdown.cimrEnabled
          ? [
              {
                label: t('cimrLabel'),
                value: formatMoney(privateBreakdown.cimrEmployeeMonthly, lang),
              },
            ]
          : []),
        {
          label: t('irNetLabel'),
          value: formatMoney(privateBreakdown.irNetMonthly, lang),
        },
        {
          label: t('netSalaryLabel'),
          value: formatMoney(privateBreakdown.netMonthly, lang),
        },
      ],
    });
  };

  const handleShare = async () => {
    const lines =
      role === 'state_employee'
        ? [
            `🏛️ ${t('appName')} — ${t('roleStateEmployee')} (LF ${fiscalYear})`,
            `${t('sbiLabel')}: ${formatMoney(publicBreakdown.sbiMonthly, lang)}`,
            `• ${publicBreakdown.retirementRegime.toUpperCase()}: -${formatMoney(publicBreakdown.retirementEmployeeMonthly, lang)}`,
            `• CNOPS: -${formatMoney(publicBreakdown.cnopsEmployeeMonthly, lang)}`,
            `• IR Net: -${formatMoney(publicBreakdown.irNetMonthly, lang)}`,
            `✅ ${t('netSalaryLabel')}: ${formatMoney(publicBreakdown.netMonthly, lang)}`,
          ]
        : [
            `📊 ${t('appName')} — ${role === 'patron' ? t('rolePatron') : t('roleEmployee')} (LF ${fiscalYear})`,
            `${t('brutSalaryLabel')}: ${formatMoney(privateBreakdown.sbgMonthly, lang)}`,
            `• CNSS: -${formatMoney(privateBreakdown.cnssEmployeeMonthly, lang)}`,
            `• AMO: -${formatMoney(privateBreakdown.amoEmployeeMonthly, lang)}`,
            ...(privateBreakdown.cimrEnabled
              ? [
                  `• CIMR: -${formatMoney(privateBreakdown.cimrEmployeeMonthly, lang)}`,
                ]
              : []),
            `• IR Net: -${formatMoney(privateBreakdown.irNetMonthly, lang)}`,
            `✅ ${t('netSalaryLabel')}: ${formatMoney(privateBreakdown.netMonthly, lang)}`,
            ...(role === 'patron'
              ? [
                  `🏢 ${t('totalEmployerCost')}: ${formatMoney(privateBreakdown.totalEmployerCostMonthly, lang)}`,
                ]
              : []),
          ];
    try {
      await Share.share({ message: lines.join('\n') });
    } catch {
      // Cancelled
    }
  };

  return (
    <ScreenContainer>
      {/* Top Bar with BrandLogo & Language Toggle */}
      <View
        style={[
          styles.topBar,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
        ]}
      >
        <View style={styles.logoWrap}>
          <BrandLogo
            size={40}
            subtitle={
              role === 'patron'
                ? t('patronSubtitle')
                : role === 'state_employee'
                  ? t('publicSubtitle')
                  : t('salarySubtitle')
            }
          />
        </View>
        <TouchableOpacity
          onPress={() => setLang(lang === 'fr' ? 'ar' : 'fr')}
          style={[
            styles.langPill,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.primary,
            },
          ]}
        >
          <Text
            style={[
              styles.langPillText,
              { color: colors.primary, fontFamily: fonts.bold },
            ]}
          >
            {lang === 'fr' ? 'عربي' : 'FR'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 3-Role Glossy Switcher */}
      <RoleSwitcher role={role} onSelect={setRole} />

      {/* Fiscal Year & Period Controls */}
      <View style={styles.controlsStack}>
        <ChipSelector
          options={[
            { label: t('lf2027Label'), value: '2027' as FiscalYear },
            { label: t('lf2026Label'), value: '2026' as FiscalYear },
          ]}
          selectedValue={fiscalYear}
          onSelect={setFiscalYear}
        />
        <ChipSelector
          options={[
            { label: t('monthly'), value: 'monthly' as Period },
            { label: t('annual'), value: 'annual' as Period },
          ]}
          selectedValue={period}
          onSelect={setPeriod}
        />
      </View>

      {/* ================= ROLE 3: STATE EMPLOYEE (FONCTIONNAIRE) ================= */}
      {role === 'state_employee' ? (
        <FadeSlideIn>
          <Card gradientColors={colors.roleGradients.state_employee}>
            <Text
              style={[
                styles.heroLabelLight,
                { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
              ]}
            >
              {t('netSalaryLabel')} ({period === 'monthly' ? t('monthly') : t('annual')})
            </Text>
            <Text
              style={[
                styles.heroValueLight,
                { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
              ]}
            >
              {formatMoney(publicBreakdown.netMonthly * mult, lang)}
            </Text>

            <View
              style={[
                styles.heroMetaRow,
                { flexDirection: isRTL ? 'row-reverse' : 'row' },
              ]}
            >
              <Text style={[styles.heroMetaLight, { fontFamily: fonts.semibold }]}>
                {t('sbiLabel')}: {formatMoney(publicBreakdown.sbiMonthly * mult, lang)}
              </Text>
              {publicBreakdown.lf2027MonthlyGain > 0.5 ? (
                <View style={styles.gainPill}>
                  <Text style={[styles.gainPillText, { fontFamily: fonts.bold }]}>
                    {formatSignedMoney(
                      publicBreakdown.lf2027MonthlyGain * mult,
                      lang,
                      '+'
                    )}{' '}
                    (2027)
                  </Text>
                </View>
              ) : null}
            </View>

            <BreakdownBar
              onHero
              total={publicBreakdown.sbiMonthly}
              segments={[
                {
                  key: 'net',
                  label: t('legendNet'),
                  amount: publicBreakdown.netMonthly,
                  color: '#34D399',
                },
                {
                  key: 'ret',
                  label: publicBreakdown.retirementRegime.toUpperCase(),
                  amount: publicBreakdown.retirementEmployeeMonthly,
                  color: '#60A5FA',
                },
                {
                  key: 'cnops',
                  label: 'CNOPS',
                  amount: publicBreakdown.cnopsEmployeeMonthly,
                  color: '#22D3EE',
                },
                {
                  key: 'ir',
                  label: 'IR',
                  amount: publicBreakdown.irNetMonthly,
                  color: '#FBBF24',
                },
              ]}
            />
          </Card>

          <Card>
            <ChipSelector
              options={[
                { label: t('publicGrossMode'), value: 'gross' as PublicInputMode },
                { label: t('publicIndexMode'), value: 'index' as PublicInputMode },
              ]}
              selectedValue={publicMode}
              onSelect={setPublicMode}
            />

            {publicMode === 'gross' ? (
              <MoneyInput
                label={t('baseSalaryInput')}
                value={publicGrossStr}
                onChangeText={setPublicGrossStr}
                suffix={t('mad')}
              />
            ) : (
              <>
                <MoneyInput
                  label={t('gradeIndexLabel')}
                  value={gradeIndexStr}
                  onChangeText={setGradeIndexStr}
                />
                <ChipSelector
                  scrollable
                  options={MOROCCO_GRADE_INDEX_PRESETS.map((p) => ({
                    label: lang === 'ar' ? p.labelAr : p.labelFr,
                    value: String(p.index),
                  }))}
                  selectedValue={gradeIndexStr}
                  onSelect={setGradeIndexStr}
                />
                <ChipSelector
                  label={t('residenceZoneLabel')}
                  options={[
                    { label: 'Zone A (25%)', value: 'A' as ResidenceZone },
                    { label: 'Zone B (15%)', value: 'B' as ResidenceZone },
                    { label: 'Zone C (10%)', value: 'C' as ResidenceZone },
                  ]}
                  selectedValue={residenceZone}
                  onSelect={setResidenceZone}
                />
              </>
            )}

            <MoneyInput
              label={t('statutoryAllowancesLabel')}
              value={statutoryAllowancesStr}
              onChangeText={setStatutoryAllowancesStr}
              suffix={t('mad')}
            />

            <ChipSelector
              label={t('retirementRegimeLabel')}
              options={[
                { label: t('cmrLabel'), value: 'cmr' as PublicRetirementRegime },
                { label: t('rcarLabel'), value: 'rcar' as PublicRetirementRegime },
              ]}
              selectedValue={retirementRegime}
              onSelect={setRetirementRegime}
            />

            <View
              style={[
                styles.switchLine,
                {
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                  borderTopColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  { color: colors.text, fontFamily: fonts.bold },
                ]}
              >
                {t('cnopsLabel')}
              </Text>
              <Switch
                value={cnopsEnabled}
                onValueChange={setCnopsEnabled}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View
              style={[
                styles.switchLine,
                {
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                  borderTopColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  { color: colors.text, fontFamily: fonts.bold },
                ]}
              >
                {t('publicMutuelleLabel')}
              </Text>
              <Switch
                value={publicMutuelleEnabled}
                onValueChange={setPublicMutuelleEnabled}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View
              style={[
                styles.switchLine,
                {
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                  borderTopColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  { color: colors.text, fontFamily: fonts.bold },
                ]}
              >
                {t('spouseDependentLabel')}
              </Text>
              <Switch
                value={spouseDependent}
                onValueChange={setSpouseDependent}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View
              style={[
                styles.stepperRow,
                {
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                  borderTopColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  { color: colors.text, fontFamily: fonts.bold },
                ]}
              >
                {t('childrenCountLabel')}
              </Text>
              <View
                style={[
                  styles.stepperControls,
                  { flexDirection: isRTL ? 'row-reverse' : 'row' },
                ]}
              >
                <TouchableOpacity
                  onPress={() => setChildrenCount((c) => Math.max(0, c - 1))}
                  style={[
                    styles.stepBtn,
                    {
                      backgroundColor: colors.cardElevated,
                      borderColor: colors.glassBorder,
                    },
                  ]}
                >
                  <Ionicons name="remove" size={18} color={colors.text} />
                </TouchableOpacity>
                <Text
                  style={[
                    styles.stepValue,
                    { color: colors.text, fontFamily: fonts.extrabold },
                  ]}
                >
                  {childrenCount}
                </Text>
                <TouchableOpacity
                  onPress={() => setChildrenCount((c) => Math.min(6, c + 1))}
                  style={[
                    styles.stepBtn,
                    {
                      backgroundColor: colors.cardElevated,
                      borderColor: colors.glassBorder,
                    },
                  ]}
                >
                  <Ionicons name="add" size={18} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>
          </Card>

          <Card>
            <Text
              style={[
                styles.cardHeaderTitle,
                {
                  color: colors.text,
                  fontFamily: fonts.extrabold,
                  textAlign: isRTL ? 'right' : 'left',
                },
              ]}
            >
              {t('monthlyDeductionsTitle')}
            </Text>
            {publicMode === 'index' ? (
              <>
                <LineItem
                  label={t('traitementBaseLabel')}
                  amount={formatMoney(
                    publicBreakdown.traitementBaseMonthly * mult,
                    lang
                  )}
                />
                <LineItem
                  label={t('residenceAllowanceLabel')}
                  sublabel={formatPercent(publicBreakdown.residenceRate, 0)}
                  amount={formatMoney(
                    publicBreakdown.residenceAllowanceMonthly * mult,
                    lang
                  )}
                />
              </>
            ) : null}
            <LineItem
              label={
                publicBreakdown.retirementRegime === 'cmr'
                  ? t('cmrLabel')
                  : t('rcarLabel')
              }
              orgBadge={publicBreakdown.retirementRegime}
              amount={formatSignedMoney(
                publicBreakdown.retirementEmployeeMonthly * mult,
                lang,
                '-'
              )}
            />
            {publicBreakdown.cnopsEnabled ? (
              <LineItem
                label={t('cnopsLabel')}
                sublabel={t('cnopsNote')}
                orgBadge="cnops"
                amount={formatSignedMoney(
                  publicBreakdown.cnopsEmployeeMonthly * mult,
                  lang,
                  '-'
                )}
              />
            ) : null}
            {publicBreakdown.mutuelleEnabled ? (
              <LineItem
                label={t('publicMutuelleLabel')}
                sublabel={t('publicMutuelleNote')}
                orgBadge="mutuelle"
                amount={formatSignedMoney(
                  publicBreakdown.mutuelleEmployeeMonthly * mult,
                  lang,
                  '-'
                )}
              />
            ) : null}
            <LineItem
              label={t('irNetLabel')}
              sublabel={`${t('fraisProLabel')}: ${formatPercent(
                publicBreakdown.fraisProRate,
                0
              )}`}
              orgBadge="ir"
              amount={formatSignedMoney(
                publicBreakdown.irNetMonthly * mult,
                lang,
                '-'
              )}
            />
            {publicBreakdown.familyAllowancesMonthly > 0 ? (
              <LineItem
                label={t('familyAllowancesLabel')}
                amount={formatSignedMoney(
                  publicBreakdown.familyAllowancesMonthly * mult,
                  lang,
                  '+'
                )}
                valueColor={colors.success}
              />
            ) : null}
            <LineItem
              label={t('netSalaryLabel')}
              amount={formatMoney(publicBreakdown.netMonthly * mult, lang)}
              bold
              valueColor={colors.primary}
              showDivider={false}
            />
          </Card>

          <View style={styles.ctaWrap}>
            <GlossyButton
              label={t('generatePayslipCta')}
              icon="document-text-outline"
              gradientColors={colors.roleGradients.state_employee}
              onPress={() => openDocument('payslip')}
            />
          </View>
          <ActionButtons onSave={handleSave} onShare={handleShare} />
        </FadeSlideIn>
      ) : (
        /* ================= ROLE 1 (EMPLOYEE) & ROLE 2 (PATRON) ================= */
        <FadeSlideIn>
          {/* Glossy Hero Card */}
          <Card gradientColors={colors.roleGradients[role]}>
            <Text
              style={[
                styles.heroLabelLight,
                { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
              ]}
            >
              {role === 'patron'
                ? `${t('patronHeroTitle')} (${
                    period === 'monthly' ? t('monthly') : t('annual')
                  })`
                : `${
                    direction === 'brutToNet'
                      ? t('netSalaryLabel')
                      : t('brutSalaryLabel')
                  } (${period === 'monthly' ? t('monthly') : t('annual')})`}
            </Text>
            <Text
              style={[
                styles.heroValueLight,
                { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
              ]}
            >
              {formatMoney(
                (role === 'patron'
                  ? privateBreakdown.totalEmployerCostMonthly
                  : direction === 'brutToNet'
                    ? privateBreakdown.netMonthly
                    : privateBreakdown.sbgMonthly) * mult,
                lang
              )}
            </Text>

            <View
              style={[
                styles.heroMetaRow,
                { flexDirection: isRTL ? 'row-reverse' : 'row' },
              ]}
            >
              <Text style={[styles.heroMetaLight, { fontFamily: fonts.semibold }]}>
                {role === 'patron'
                  ? `${t('netSalaryLabel')}: ${formatMoney(
                      privateBreakdown.netMonthly * mult,
                      lang
                    )}`
                  : `${
                      direction === 'brutToNet'
                        ? t('brutSalaryLabel')
                        : t('netSalaryLabel')
                    }: ${formatMoney(
                      (direction === 'brutToNet'
                        ? privateBreakdown.sbgMonthly
                        : privateBreakdown.netMonthly) * mult,
                      lang
                    )}`}
              </Text>
              {lf2027GainPrivate > 0.5 ? (
                <View style={styles.gainPill}>
                  <Text style={[styles.gainPillText, { fontFamily: fonts.bold }]}>
                    {formatSignedMoney(lf2027GainPrivate * mult, lang, '+')} (2027)
                  </Text>
                </View>
              ) : (
                <View style={styles.gainPill}>
                  <Text style={[styles.gainPillText, { fontFamily: fonts.bold }]}>
                    {formatPercent(privateBreakdown.effectiveDeductionRate, 1)}
                  </Text>
                </View>
              )}
            </View>

            <BreakdownBar
              onHero
              total={privateBreakdown.sbgMonthly}
              segments={[
                {
                  key: 'net',
                  label: t('legendNet'),
                  amount: privateBreakdown.netMonthly,
                  color: colors.segments.net,
                },
                {
                  key: 'cnss',
                  label: t('legendCnss'),
                  amount: privateBreakdown.cnssEmployeeMonthly,
                  color: colors.segments.cnss,
                },
                {
                  key: 'amo',
                  label: t('legendAmo'),
                  amount: privateBreakdown.amoEmployeeMonthly,
                  color: colors.segments.amo,
                },
                {
                  key: 'cimr',
                  label: t('legendCimr'),
                  amount: privateBreakdown.cimrEmployeeMonthly,
                  color: colors.segments.cimr,
                },
                {
                  key: 'ir',
                  label: t('legendIr'),
                  amount: privateBreakdown.irNetMonthly,
                  color: colors.segments.ir,
                },
              ]}
            />
          </Card>

          {/* Inputs Card */}
          <Card>
            {role === 'employee' ? (
              <ChipSelector
                options={[
                  { label: t('brutToNet'), value: 'brutToNet' as CalcDirection },
                  { label: t('netToBrut'), value: 'netToBrut' as CalcDirection },
                ]}
                selectedValue={direction}
                onSelect={setDirection}
              />
            ) : null}

            <MoneyInput
              label={
                role === 'employee' && direction === 'netToBrut'
                  ? t('targetNetInput')
                  : t('baseSalaryInput')
              }
              value={salaryStr}
              onChangeText={setSalaryStr}
              suffix={t('mad')}
            />

            <ChipSelector
              scrollable
              options={SALARY_PRESETS.map((amt) => ({
                label: formatMoney(
                  amt * (period === 'annual' ? 12 : 1),
                  lang,
                  0
                ),
                value: String(amt * (period === 'annual' ? 12 : 1)),
              }))}
              selectedValue={salaryStr}
              onSelect={setSalaryStr}
            />

            <View
              style={[
                styles.switchLine,
                {
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                  borderTopColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  { color: colors.text, fontFamily: fonts.bold },
                ]}
              >
                {t('cimrSection')}
              </Text>
              <Switch
                value={cimrEnabled}
                onValueChange={setCimrEnabled}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            {cimrEnabled ? (
              <View style={styles.cimrBox}>
                <ChipSelector
                  label={t('cimrRegime')}
                  options={[
                    { label: t('alKamil'), value: 'al_kamil' as CimrRegime },
                    {
                      label: t('alMounassib'),
                      value: 'al_mounassib' as CimrRegime,
                    },
                  ]}
                  selectedValue={cimrRegime}
                  onSelect={setCimrRegime}
                />
                <ChipSelector
                  scrollable
                  label={t('cimrRateLabel')}
                  options={CIMR_RATES.map((r) => ({
                    label: `${(r * 100).toFixed(r === 0.045 ? 1 : 0)}%`,
                    value: r,
                  }))}
                  selectedValue={cimrRate}
                  onSelect={setCimrRate}
                />
              </View>
            ) : null}

            <View
              style={[
                styles.stepperRow,
                {
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                  borderTopColor: colors.border,
                },
              ]}
            >
              <View style={styles.flexOne}>
                <Text
                  style={[
                    styles.sectionTitle,
                    {
                      color: colors.text,
                      fontFamily: fonts.bold,
                      textAlign: isRTL ? 'right' : 'left',
                    },
                  ]}
                >
                  {t('dependentsLabel')}
                </Text>
                <Text
                  style={[
                    styles.hintText,
                    {
                      color: colors.textMuted,
                      fontFamily: fonts.regular,
                      textAlign: isRTL ? 'right' : 'left',
                    },
                  ]}
                >
                  {fiscalYear === '2027'
                    ? t('dependentsHint')
                    : t('dependentsHint2026')}
                </Text>
              </View>
              <View
                style={[
                  styles.stepperControls,
                  { flexDirection: isRTL ? 'row-reverse' : 'row' },
                ]}
              >
                <TouchableOpacity
                  onPress={() => setDependents((d) => Math.max(0, d - 1))}
                  style={[
                    styles.stepBtn,
                    {
                      backgroundColor: colors.cardElevated,
                      borderColor: colors.glassBorder,
                    },
                  ]}
                >
                  <Ionicons name="remove" size={18} color={colors.text} />
                </TouchableOpacity>
                <Text
                  style={[
                    styles.stepValue,
                    { color: colors.text, fontFamily: fonts.extrabold },
                  ]}
                >
                  {dependents}
                </Text>
                <TouchableOpacity
                  onPress={() => setDependents((d) => Math.min(6, d + 1))}
                  style={[
                    styles.stepBtn,
                    {
                      backgroundColor: colors.cardElevated,
                      borderColor: colors.glassBorder,
                    },
                  ]}
                >
                  <Ionicons name="add" size={18} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => setShowAdvanced((v) => !v)}
              style={[
                styles.accordionTrigger,
                {
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                  borderTopColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.accordionText,
                  { color: colors.primary, fontFamily: fonts.bold },
                ]}
              >
                {t('advancedOptions')}
              </Text>
              <Ionicons
                name={showAdvanced ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.primary}
              />
            </TouchableOpacity>

            {showAdvanced ? (
              <View style={styles.advancedBody}>
                <MoneyInput
                  label={t('seniorityYears')}
                  value={seniorityYearsStr}
                  onChangeText={setSeniorityYearsStr}
                  suffix={t('years')}
                />
                <View
                  style={[
                    styles.switchLineNoBorder,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
                >
                  <Text
                    style={[
                      styles.smallLabel,
                      { color: colors.text, fontFamily: fonts.medium },
                    ]}
                  >
                    {t('includeSeniorityInBase')}
                  </Text>
                  <Switch
                    value={includeSeniorityInBase}
                    onValueChange={setIncludeSeniorityInBase}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>
                <MoneyInput
                  label={t('taxableBonuses')}
                  value={taxableBonusesStr}
                  onChangeText={setTaxableBonusesStr}
                  suffix={t('mad')}
                />
                <MoneyInput
                  label={t('exemptAllowances')}
                  value={exemptAllowancesStr}
                  onChangeText={setExemptAllowancesStr}
                  suffix={t('mad')}
                />
                <MoneyInput
                  label={t('mutuelleLabel')}
                  value={mutuelleStr}
                  onChangeText={setMutuelleStr}
                  suffix={t('mad')}
                />
              </View>
            ) : null}
          </Card>

          {/* Itemized Deductions with Institutional Vector Badges */}
          <Card>
            <Text
              style={[
                styles.cardHeaderTitle,
                {
                  color: colors.text,
                  fontFamily: fonts.extrabold,
                  textAlign: isRTL ? 'right' : 'left',
                },
              ]}
            >
              {t('monthlyDeductionsTitle')}
            </Text>

            {privateBreakdown.primeAncienneteMonthly > 0 ? (
              <LineItem
                label={t('seniorityBonusLine')}
                sublabel={formatPercent(privateBreakdown.seniorityRate, 0)}
                amount={formatSignedMoney(
                  privateBreakdown.primeAncienneteMonthly * mult,
                  lang,
                  '+'
                )}
                valueColor={colors.success}
              />
            ) : null}

            <LineItem
              label={t('cnssLabel')}
              sublabel={
                privateBreakdown.cnssCapped
                  ? t('cnssCappedNote')
                  : t('cnssUncappedNote')
              }
              orgBadge="cnss"
              amount={formatSignedMoney(
                privateBreakdown.cnssEmployeeMonthly * mult,
                lang,
                '-'
              )}
            />

            <LineItem
              label={t('amoLabel')}
              sublabel={t('amoNote')}
              orgBadge="amo"
              amount={formatSignedMoney(
                privateBreakdown.amoEmployeeMonthly * mult,
                lang,
                '-'
              )}
            />

            {privateBreakdown.cimrEnabled ? (
              <LineItem
                label={t('cimrLabel')}
                sublabel={`${formatPercent(privateBreakdown.cimrRate, 1)} · ${
                  privateBreakdown.cimrRegime === 'al_kamil'
                    ? t('alKamil')
                    : t('alMounassib')
                }`}
                orgBadge="cimr"
                amount={formatSignedMoney(
                  privateBreakdown.cimrEmployeeMonthly * mult,
                  lang,
                  '-'
                )}
              />
            ) : null}

            {privateBreakdown.mutuelleEmployeeMonthly > 0 ? (
              <LineItem
                label={t('mutuelleItemLabel')}
                orgBadge="mutuelle"
                amount={formatSignedMoney(
                  privateBreakdown.mutuelleEmployeeMonthly * mult,
                  lang,
                  '-'
                )}
              />
            ) : null}

            <LineItem
              label={t('irNetLabel')}
              sublabel={`${t('fraisProLabel')}: ${formatPercent(
                privateBreakdown.fraisProRate,
                0
              )}`}
              orgBadge="ir"
              amount={formatSignedMoney(
                privateBreakdown.irNetMonthly * mult,
                lang,
                '-'
              )}
            />

            <LineItem
              label={t('totalDeductionsLabel')}
              amount={formatSignedMoney(
                privateBreakdown.totalEmployeeDeductionsMonthly * mult,
                lang,
                '-'
              )}
              bold
              valueColor={colors.danger}
              showDivider={false}
            />
          </Card>

          {/* Patron Team Payroll Simulator */}
          {role === 'patron' ? (
            <Card>
              <Text
                style={[
                  styles.cardHeaderTitle,
                  {
                    color: colors.text,
                    fontFamily: fonts.extrabold,
                    textAlign: isRTL ? 'right' : 'left',
                  },
                ]}
              >
                {t('teamSimulatorTitle')}
              </Text>
              {teamEntries.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.teamRow,
                    {
                      borderBottomColor: colors.border,
                      flexDirection: isRTL ? 'row-reverse' : 'row',
                    },
                  ]}
                >
                  <View style={styles.flexOne}>
                    <Text
                      style={[
                        styles.teamLabel,
                        { color: colors.text, fontFamily: fonts.bold },
                      ]}
                    >
                      {item.label} × {item.count}
                    </Text>
                    <Text
                      style={[
                        styles.teamSub,
                        { color: colors.textMuted, fontFamily: fonts.regular },
                      ]}
                    >
                      {formatMoney(item.input.baseSalary, lang, 0)} /{' '}
                      {t('monthly')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() =>
                      setTeamEntries((prev) =>
                        prev.filter((e) => e.id !== item.id)
                      )
                    }
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={colors.danger}
                    />
                  </TouchableOpacity>
                </View>
              ))}

              <View style={styles.addTeamBox}>
                <MoneyInput
                  label={t('postLabel')}
                  value={newPostLabel}
                  onChangeText={setNewPostLabel}
                  numeric={false}
                />
                <View
                  style={[
                    styles.switchRow,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
                >
                  <View style={styles.flexHalf}>
                    <MoneyInput
                      label={t('headcountLabel')}
                      value={newPostCount}
                      onChangeText={setNewPostCount}
                    />
                  </View>
                  <View style={styles.flexHalf}>
                    <MoneyInput
                      label={t('baseSalaryInput')}
                      value={newPostGross}
                      onChangeText={setNewPostGross}
                      suffix={t('mad')}
                    />
                  </View>
                </View>
                <GlossyButton
                  label={t('addTeamMember')}
                  icon="add-circle-outline"
                  gradientColors={colors.roleGradients.patron}
                  onPress={handleAddTeamEntry}
                />
              </View>

              <View style={styles.teamTotals}>
                <LineItem
                  label={t('teamCnssDecl')}
                  orgBadge="cnss"
                  amount={formatMoney(
                    (teamSummary.totalCnssEmployeeMonthly +
                      teamSummary.totalCnssEmployerMonthly +
                      teamSummary.totalTfpEmployerMonthly) *
                      mult,
                    lang
                  )}
                />
                <LineItem
                  label={t('teamAmoDecl')}
                  orgBadge="amo"
                  amount={formatMoney(
                    (teamSummary.totalAmoEmployeeMonthly +
                      teamSummary.totalAmoEmployerMonthly) *
                      mult,
                    lang
                  )}
                />
                <LineItem
                  label={t('teamCimrDecl')}
                  orgBadge="cimr"
                  amount={formatMoney(
                    (teamSummary.totalCimrEmployeeMonthly +
                      teamSummary.totalCimrEmployerMonthly) *
                      mult,
                    lang
                  )}
                />
                <LineItem
                  label={t('teamIrDecl')}
                  orgBadge="ir"
                  amount={formatMoney(teamSummary.totalIrMonthly * mult, lang)}
                />
                <LineItem
                  label={t('teamTotalNet')}
                  amount={formatMoney(teamSummary.totalNetMonthly * mult, lang)}
                />
                <LineItem
                  label={t('teamTotalBudget')}
                  amount={formatMoney(
                    teamSummary.totalCompanyBudgetMonthly * mult,
                    lang
                  )}
                  bold
                  valueColor={colors.primary}
                  showDivider={false}
                />
              </View>
            </Card>
          ) : null}

          {/* Fiscal IR Detail */}
          <Card>
            <TouchableOpacity
              onPress={() => setShowFiscalDetail((v) => !v)}
              style={[
                styles.collapseHeader,
                { flexDirection: isRTL ? 'row-reverse' : 'row' },
              ]}
            >
              <Text
                style={[
                  styles.cardHeaderTitleNoMargin,
                  { color: colors.text, fontFamily: fonts.extrabold },
                ]}
              >
                {t('fiscalDetailTitle')}
              </Text>
              <Ionicons
                name={showFiscalDetail ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>
            {showFiscalDetail ? (
              <View style={styles.collapseBody}>
                <LineItem
                  label={t('sbiLabel')}
                  amount={formatMoney(privateBreakdown.sbiMonthly * mult, lang)}
                />
                <LineItem
                  label={t('fraisProLabel')}
                  sublabel={formatPercent(privateBreakdown.fraisProRate, 0)}
                  amount={formatSignedMoney(
                    privateBreakdown.fraisProMonthly * mult,
                    lang,
                    '-'
                  )}
                />
                <LineItem
                  label={t('rniLabel')}
                  amount={formatMoney(privateBreakdown.rniMonthly * mult, lang)}
                />
                <LineItem
                  label={t('marginalBracket')}
                  amount={formatPercent(privateBreakdown.marginalIrRate, 0)}
                />
                <LineItem
                  label={t('irNetLabel')}
                  amount={formatMoney(
                    privateBreakdown.irNetMonthly * mult,
                    lang
                  )}
                  bold
                  showDivider={false}
                />
              </View>
            ) : null}
          </Card>

          {/* Employer Charges Breakdown */}
          <Card>
            <TouchableOpacity
              onPress={() => setShowEmployerCost((v) => !v)}
              style={[
                styles.collapseHeader,
                { flexDirection: isRTL ? 'row-reverse' : 'row' },
              ]}
            >
              <Text
                style={[
                  styles.cardHeaderTitleNoMargin,
                  { color: colors.text, fontFamily: fonts.extrabold },
                ]}
              >
                {t('employerCostTitle')}
              </Text>
              <Ionicons
                name={showEmployerCost ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>
            {showEmployerCost || role === 'patron' ? (
              <View style={styles.collapseBody}>
                <LineItem
                  label={t('cnssEmployerSocial')}
                  orgBadge="cnss"
                  amount={formatMoney(
                    privateBreakdown.cnssEmployerSocialMonthly * mult,
                    lang
                  )}
                />
                <LineItem
                  label={t('cnssAllocFam')}
                  amount={formatMoney(
                    privateBreakdown.cnssEmployerAllocFamMonthly * mult,
                    lang
                  )}
                />
                <LineItem
                  label={t('tfpLabel')}
                  amount={formatMoney(
                    privateBreakdown.tfpEmployerMonthly * mult,
                    lang
                  )}
                />
                <LineItem
                  label={t('amoEmployer')}
                  orgBadge="amo"
                  amount={formatMoney(
                    privateBreakdown.amoEmployerMonthly * mult,
                    lang
                  )}
                />
                {privateBreakdown.cimrEnabled ? (
                  <LineItem
                    label={t('cimrEmployer')}
                    orgBadge="cimr"
                    amount={formatMoney(
                      privateBreakdown.cimrEmployerMonthly * mult,
                      lang
                    )}
                  />
                ) : null}
                <LineItem
                  label={t('totalEmployerCost')}
                  amount={formatMoney(
                    privateBreakdown.totalEmployerCostMonthly * mult,
                    lang
                  )}
                  bold
                  valueColor={colors.primary}
                  showDivider={false}
                />
              </View>
            ) : null}
          </Card>

          <View style={styles.ctaWrap}>
            <GlossyButton
              label={t('generatePayslipCta')}
              icon="document-text-outline"
              gradientColors={colors.roleGradients[role]}
              onPress={() => openDocument('payslip')}
            />
          </View>
          <ActionButtons onSave={handleSave} onShare={handleShare} />
        </FadeSlideIn>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  logoWrap: {
    flex: 1,
  },
  controlsStack: {
    marginBottom: 2,
  },
  langPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  langPillText: {
    fontSize: 12.5,
  },
  switchRow: {
    gap: 10,
    marginBottom: 4,
  },
  flexHalf: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  heroLabelLight: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13,
  },
  heroValueLight: {
    color: '#FFFFFF',
    fontSize: 32,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
    writingDirection: 'ltr',
  },
  heroMetaRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    flexWrap: 'wrap',
    gap: 8,
  },
  heroMetaLight: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12.5,
    fontVariant: ['tabular-nums'],
  },
  gainPill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  gainPillText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontVariant: ['tabular-nums'],
    writingDirection: 'ltr',
  },
  switchLine: {
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
    marginTop: 6,
    marginBottom: 8,
  },
  switchLineNoBorder: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 13.5,
  },
  smallLabel: {
    fontSize: 13,
    flex: 1,
  },
  hintText: {
    fontSize: 11.5,
    marginTop: 2,
  },
  cimrBox: {
    marginBottom: 6,
  },
  stepperRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
    marginTop: 6,
    gap: 12,
  },
  stepperControls: {
    alignItems: 'center',
    gap: 10,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    fontSize: 16,
    minWidth: 20,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    writingDirection: 'ltr',
  },
  accordionTrigger: {
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
    marginTop: 12,
  },
  accordionText: {
    fontSize: 13.5,
  },
  advancedBody: {
    marginTop: 12,
  },
  cardHeaderTitle: {
    fontSize: 15.5,
    marginBottom: 6,
  },
  cardHeaderTitleNoMargin: {
    fontSize: 15,
  },
  collapseHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  collapseBody: {
    marginTop: 10,
  },
  teamRow: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  teamLabel: {
    fontSize: 13.5,
  },
  teamSub: {
    fontSize: 12,
  },
  addTeamBox: {
    marginTop: 12,
    marginBottom: 14,
  },
  teamTotals: {
    marginTop: 4,
  },
  ctaWrap: {
    marginBottom: 10,
  },
});
