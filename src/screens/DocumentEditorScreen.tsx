import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card } from '../components/Card';
import { LineItem } from '../components/LineItem';
import { MoneyInput } from '../components/MoneyInput';
import { GlossyButton } from '../components/Motion';
import { OrgBadge } from '../components/OrgBadge';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { useRole } from '../context/RoleContext';
import {
  DocumentFormData,
  DocumentType,
  generateDocumentHtml,
} from '../documents/documentTemplates';
import { exportAndSharePdf } from '../documents/pdfExport';
import { useLanguage } from '../i18n/LanguageContext';
import { formatMoney, formatSignedMoney } from '../i18n/translations';
import { useTheme } from '../theme/ThemeContext';
import { DocumentsStackParamList } from './DocumentsScreen';

type Props = {
  navigation: NativeStackNavigationProp<
    DocumentsStackParamList,
    'DocumentEditor'
  >;
  route: RouteProp<DocumentsStackParamList, 'DocumentEditor'>;
};

export function DocumentEditorScreen({ navigation, route }: Props) {
  const { docType } = route.params;
  const { colors } = useTheme();
  const { lang, t, isRTL, fonts } = useLanguage();
  const { profile, updateProfile, latestPayroll } = useRole();

  const todayFormatted = new Date().toLocaleDateString('fr-FR');
  const [issueDate, setIssueDate] = useState(todayFormatted);
  const [periodMonth, setPeriodMonth] = useState(
    latestPayroll.monthLabel || 'Janvier 2027'
  );
  const [reason, setReason] = useState('Dossier administratif / bancaire');
  const [leaveStart, setLeaveStart] = useState('01/08/2027');
  const [leaveEnd, setLeaveEnd] = useState('15/08/2027');
  const [leaveDaysStr, setLeaveDaysStr] = useState('12');
  const [terminationDate, setTerminationDate] = useState('31/03/2027');
  const [terminationIndemnityStr, setTerminationIndemnityStr] =
    useState('15000');
  const [unusedLeavePayStr, setUnusedLeavePayStr] = useState('3500');
  const [noticePayStr, setNoticePayStr] = useState(
    String(Math.round(latestPayroll.grossMonthly))
  );
  const [exporting, setExporting] = useState(false);

  const docTitleMap: Record<DocumentType, string> = {
    payslip: t('docPayslipTitle'),
    work_attestation: t('docWorkAttTitle'),
    salary_attestation: t('docSalaryAttTitle'),
    work_certificate: t('docWorkCertTitle'),
    solde_tout_compte: t('docStcTitle'),
    leave_request: t('docLeaveTitle'),
    salary_domiciliation: t('docDomiciliationTitle'),
  };

  const formData: DocumentFormData = useMemo(
    () => ({
      profile,
      payroll: latestPayroll,
      issueDate,
      periodMonth,
      reason,
      leaveStart,
      leaveEnd,
      leaveDays: parseInt(leaveDaysStr, 10) || 0,
      terminationDate,
      terminationIndemnity: parseFloat(terminationIndemnityStr) || 0,
      unusedLeavePay: parseFloat(unusedLeavePayStr) || 0,
      noticePay: parseFloat(noticePayStr) || 0,
    }),
    [
      profile,
      latestPayroll,
      issueDate,
      periodMonth,
      reason,
      leaveStart,
      leaveEnd,
      leaveDaysStr,
      terminationDate,
      terminationIndemnityStr,
      unusedLeavePayStr,
      noticePayStr,
    ]
  );

  const handleExportPdf = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const html = generateDocumentHtml(docType, formData, lang);
      await exportAndSharePdf(html, docTitleMap[docType]);
    } catch (err) {
      Alert.alert(
        'PDF',
        err instanceof Error ? err.message : 'Could not export PDF'
      );
    } finally {
      setExporting(false);
    }
  };

  const handleShareText = async () => {
    const lines = [
      `📄 ${docTitleMap[docType]}`,
      `${t('companyNameLabel')}: ${profile.companyName}`,
      `${t('employeeNameLabel')}: ${profile.employeeName} (${profile.employeeCin})`,
      `${t('jobTitleLabel')}: ${profile.jobTitle}`,
      ...(docType === 'payslip' || docType === 'salary_attestation'
        ? [
            `${t('brutSalaryLabel')}: ${formatMoney(latestPayroll.grossMonthly, lang)}`,
            `${t('netSalaryLabel')}: ${formatMoney(latestPayroll.netMonthly, lang)}`,
          ]
        : []),
      `${profile.companyCity} — ${issueDate}`,
    ];
    try {
      await Share.share({ message: lines.join('\n') });
    } catch {
      // Cancelled
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={docTitleMap[docType]}
        subtitle={`${profile.companyName} · ${profile.employeeName}`}
        onBack={() => navigation.goBack()}
      />

      {/* Live Preview Card */}
      <Card
        gradientColors={colors.roleGradients[latestPayroll.role]}
        style={styles.previewHero}
      >
        <View
          style={[
            styles.previewHeader,
            { flexDirection: isRTL ? 'row-reverse' : 'row' },
          ]}
        >
          <View style={styles.flexOne}>
            <Text style={[styles.previewTag, { fontFamily: fonts.semibold }]}>
              {t('livePreviewTitle')}
            </Text>
            <Text style={[styles.previewTitle, { fontFamily: fonts.extrabold }]}>
              {docTitleMap[docType]}
            </Text>
            <Text style={[styles.previewSub, { fontFamily: fonts.medium }]}>
              {profile.employeeName} · {profile.jobTitle}
            </Text>
          </View>
          {docType === 'payslip' ? (
            <View style={styles.orgStrip}>
              <OrgBadge
                org={latestPayroll.isPublicSector ? 'cnops' : 'cnss'}
                size="sm"
              />
              <OrgBadge
                org={latestPayroll.isPublicSector ? 'cmr' : 'cimr'}
                size="sm"
              />
            </View>
          ) : null}
        </View>
        {docType === 'payslip' ||
        docType === 'salary_attestation' ||
        docType === 'salary_domiciliation' ? (
          <View
            style={[
              styles.netStrip,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
            ]}
          >
            <Text style={[styles.netStripLabel, { fontFamily: fonts.semibold }]}>
              {t('netSalaryLabel')}
            </Text>
            <Text style={[styles.netStripVal, { fontFamily: fonts.extrabold }]}>
              {formatMoney(latestPayroll.netMonthly, lang)}
            </Text>
          </View>
        ) : null}
      </Card>

      {/* Core Identity Fields */}
      <Card>
        <MoneyInput
          label={t('companyNameLabel')}
          value={profile.companyName}
          onChangeText={(v) => updateProfile({ companyName: v })}
          numeric={false}
        />
        <MoneyInput
          label={t('employeeNameLabel')}
          value={profile.employeeName}
          onChangeText={(v) => updateProfile({ employeeName: v })}
          numeric={false}
        />
        <MoneyInput
          label={t('employeeCinLabel')}
          value={profile.employeeCin}
          onChangeText={(v) => updateProfile({ employeeCin: v })}
          numeric={false}
        />
        <MoneyInput
          label={t('jobTitleLabel')}
          value={profile.jobTitle}
          onChangeText={(v) => updateProfile({ jobTitle: v })}
          numeric={false}
        />
        <MoneyInput
          label={t('hireDateLabel')}
          value={profile.hireDate}
          onChangeText={(v) => updateProfile({ hireDate: v })}
          numeric={false}
        />
      </Card>

      {/* Type-Specific Fields */}
      <Card>
        {docType === 'payslip' ? (
          <>
            <MoneyInput
              label={t('periodMonthLabel')}
              value={periodMonth}
              onChangeText={setPeriodMonth}
              numeric={false}
            />
            <LineItem
              label={t('brutSalaryLabel')}
              amount={formatMoney(latestPayroll.grossMonthly, lang)}
            />
            <LineItem
              label={latestPayroll.cnssOrCnopsLabel}
              orgBadge={latestPayroll.isPublicSector ? 'cnops' : 'cnss'}
              amount={formatSignedMoney(latestPayroll.cnssOrCnopsAmount, lang, '-')}
            />
            {!latestPayroll.isPublicSector ? (
              <LineItem
                label="AMO (2,26%)"
                orgBadge="amo"
                amount={formatSignedMoney(latestPayroll.amoAmount, lang, '-')}
              />
            ) : null}
            {latestPayroll.retirementAmount > 0 ? (
              <LineItem
                label={latestPayroll.retirementLabel}
                orgBadge={
                  latestPayroll.isPublicSector
                    ? latestPayroll.retirementLabel.includes('RCAR')
                      ? 'rcar'
                      : 'cmr'
                    : 'cimr'
                }
                amount={formatSignedMoney(latestPayroll.retirementAmount, lang, '-')}
              />
            ) : null}
            <LineItem
              label={t('irNetLabel')}
              orgBadge="ir"
              amount={formatSignedMoney(latestPayroll.irNetAmount, lang, '-')}
            />
            <LineItem
              label={t('netSalaryLabel')}
              amount={formatMoney(latestPayroll.netMonthly, lang)}
              bold
              valueColor={colors.primary}
              showDivider={false}
            />
          </>
        ) : null}

        {docType === 'work_attestation' ? (
          <MoneyInput
            label={t('reasonLabel')}
            value={reason}
            onChangeText={setReason}
            numeric={false}
          />
        ) : null}

        {docType === 'salary_attestation' ? (
          <>
            <LineItem
              label={t('brutSalaryLabel')}
              amount={formatMoney(latestPayroll.grossMonthly, lang)}
            />
            <LineItem
              label={t('netSalaryLabel')}
              amount={formatMoney(latestPayroll.netMonthly, lang)}
              bold
              valueColor={colors.primary}
              showDivider={false}
            />
          </>
        ) : null}

        {docType === 'work_certificate' ? (
          <MoneyInput
            label={t('terminationDateLabel')}
            value={terminationDate}
            onChangeText={setTerminationDate}
            numeric={false}
          />
        ) : null}

        {docType === 'solde_tout_compte' ? (
          <>
            <MoneyInput
              label={t('terminationDateLabel')}
              value={terminationDate}
              onChangeText={setTerminationDate}
              numeric={false}
            />
            <MoneyInput
              label={t('terminationIndemnityLabel')}
              value={terminationIndemnityStr}
              onChangeText={setTerminationIndemnityStr}
              suffix={t('mad')}
            />
            <MoneyInput
              label={t('unusedLeavePayLabel')}
              value={unusedLeavePayStr}
              onChangeText={setUnusedLeavePayStr}
              suffix={t('mad')}
            />
            <MoneyInput
              label={t('noticePayLabel')}
              value={noticePayStr}
              onChangeText={setNoticePayStr}
              suffix={t('mad')}
            />
          </>
        ) : null}

        {docType === 'leave_request' ? (
          <>
            <MoneyInput
              label={t('leaveStartLabel')}
              value={leaveStart}
              onChangeText={setLeaveStart}
              numeric={false}
            />
            <MoneyInput
              label={t('leaveEndLabel')}
              value={leaveEnd}
              onChangeText={setLeaveEnd}
              numeric={false}
            />
            <MoneyInput
              label={t('leaveDaysLabel')}
              value={leaveDaysStr}
              onChangeText={setLeaveDaysStr}
              suffix={t('days')}
            />
            <MoneyInput
              label={t('reasonLabel')}
              value={reason}
              onChangeText={setReason}
              numeric={false}
            />
          </>
        ) : null}

        {docType === 'salary_domiciliation' ? (
          <>
            <MoneyInput
              label={t('bankNameLabel')}
              value={profile.bankName}
              onChangeText={(v) => updateProfile({ bankName: v })}
              numeric={false}
            />
            <MoneyInput
              label={t('ribLabel')}
              value={profile.rib}
              onChangeText={(v) => updateProfile({ rib: v })}
              numeric={false}
            />
          </>
        ) : null}

        <MoneyInput
          label={t('companyCityLabel')}
          value={profile.companyCity}
          onChangeText={(v) => updateProfile({ companyCity: v })}
          numeric={false}
        />
        <MoneyInput
          label="Date"
          value={issueDate}
          onChangeText={setIssueDate}
          numeric={false}
        />
      </Card>

      {/* Export Actions */}
      <View style={styles.actionsWrap}>
        <GlossyButton
          label={exporting ? '...' : t('exportPdfBtn')}
          icon="document-attach-outline"
          onPress={handleExportPdf}
        />
        <TouchableOpacity
          onPress={handleShareText}
          activeOpacity={0.8}
          style={[
            styles.textShareBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <Text
            style={[
              styles.textShareLabel,
              { color: colors.text, fontFamily: fonts.bold },
            ]}
          >
            {t('shareTextBtn')}
          </Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  previewHero: {
    marginBottom: 14,
  },
  previewHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  previewTag: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    textTransform: 'uppercase',
  },
  previewTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    marginTop: 2,
  },
  previewSub: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12.5,
    marginTop: 2,
  },
  orgStrip: {
    flexDirection: 'row',
    gap: 6,
  },
  netStrip: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  netStripLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12.5,
  },
  netStripVal: {
    color: '#FFFFFF',
    fontSize: 18,
    fontVariant: ['tabular-nums'],
    writingDirection: 'ltr',
  },
  actionsWrap: {
    gap: 10,
    marginBottom: 24,
  },
  textShareBtn: {
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textShareLabel: {
    fontSize: 14,
  },
});
