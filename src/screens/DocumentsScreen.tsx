import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Card } from '../components/Card';
import { MoneyInput } from '../components/MoneyInput';
import { FadeSlideIn } from '../components/Motion';
import { OrgBadge } from '../components/OrgBadge';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { useRole } from '../context/RoleContext';
import { DocumentType } from '../documents/documentTemplates';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

export type DocumentsStackParamList = {
  DocumentsHub: undefined;
  DocumentEditor: { docType: DocumentType };
};

type Props = {
  navigation: NativeStackNavigationProp<
    DocumentsStackParamList,
    'DocumentsHub'
  >;
};

interface DocCardItem {
  type: DocumentType;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  desc: string;
  badge: string;
  accent: string;
}

export function DocumentsScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { t, isRTL, fonts } = useLanguage();
  const { profile, updateProfile } = useRole();
  const [showProfile, setShowProfile] = useState(false);

  const docs: DocCardItem[] = [
    {
      type: 'payslip',
      icon: 'document-text-outline',
      title: t('docPayslipTitle'),
      desc: t('docPayslipDesc'),
      badge: 'Art. 370',
      accent: '#14B8A6',
    },
    {
      type: 'work_attestation',
      icon: 'briefcase-outline',
      title: t('docWorkAttTitle'),
      desc: t('docWorkAttDesc'),
      badge: 'RH',
      accent: '#3B82F6',
    },
    {
      type: 'salary_attestation',
      icon: 'cash-outline',
      title: t('docSalaryAttTitle'),
      desc: t('docSalaryAttDesc'),
      badge: 'LF 2027',
      accent: '#10B981',
    },
    {
      type: 'salary_domiciliation',
      icon: 'card-outline',
      title: t('docDomiciliationTitle'),
      desc: t('docDomiciliationDesc'),
      badge: 'Banque',
      accent: '#8B5CF6',
    },
    {
      type: 'work_certificate',
      icon: 'ribbon-outline',
      title: t('docWorkCertTitle'),
      desc: t('docWorkCertDesc'),
      badge: 'Art. 72',
      accent: '#06B6D4',
    },
    {
      type: 'solde_tout_compte',
      icon: 'checkmark-done-circle-outline',
      title: t('docStcTitle'),
      desc: t('docStcDesc'),
      badge: 'Art. 73',
      accent: '#F59E0B',
    },
    {
      type: 'leave_request',
      icon: 'sunny-outline',
      title: t('docLeaveTitle'),
      desc: t('docLeaveDesc'),
      badge: 'Congé',
      accent: '#EC4899',
    },
  ];

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('documentsTitle')}
        subtitle={t('documentsSubtitle')}
        rightElement={
          <View style={styles.badgeStrip}>
            <OrgBadge org="cnss" size="sm" />
            <OrgBadge org="cimr" size="sm" />
          </View>
        }
      />

      {/* Collapsible Company & Employee Profile */}
      <FadeSlideIn delay={30}>
        <Card>
          <TouchableOpacity
            onPress={() => setShowProfile((v) => !v)}
            style={[
              styles.profileHeader,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
            ]}
          >
            <View style={styles.flexOne}>
              <Text
                style={[
                  styles.profileTitle,
                  {
                    color: colors.text,
                    fontFamily: fonts.bold,
                    textAlign: isRTL ? 'right' : 'left',
                  },
                ]}
              >
                {t('profileSectionTitle')}
              </Text>
              <Text
                style={[
                  styles.profileHint,
                  {
                    color: colors.textMuted,
                    fontFamily: fonts.regular,
                    textAlign: isRTL ? 'right' : 'left',
                  },
                ]}
              >
                {profile.companyName} · {profile.employeeName}
              </Text>
            </View>
            <Ionicons
              name={showProfile ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.primary}
            />
          </TouchableOpacity>

          {showProfile ? (
            <View style={styles.profileBody}>
              <MoneyInput
                label={t('companyNameLabel')}
                value={profile.companyName}
                onChangeText={(v) => updateProfile({ companyName: v })}
                numeric={false}
              />
              <MoneyInput
                label={t('companyIceLabel')}
                value={profile.companyIce}
                onChangeText={(v) => updateProfile({ companyIce: v })}
                numeric={false}
              />
              <MoneyInput
                label={t('companyRcLabel')}
                value={profile.companyRc}
                onChangeText={(v) => updateProfile({ companyRc: v })}
                numeric={false}
              />
              <MoneyInput
                label={t('companyCnssLabel')}
                value={profile.companyCnss}
                onChangeText={(v) => updateProfile({ companyCnss: v })}
                numeric={false}
              />
              <MoneyInput
                label={t('companyCityLabel')}
                value={profile.companyCity}
                onChangeText={(v) => updateProfile({ companyCity: v })}
                numeric={false}
              />
              <MoneyInput
                label={t('companyAddressLabel')}
                value={profile.companyAddress}
                onChangeText={(v) => updateProfile({ companyAddress: v })}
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
                label={t('employeeMatriculeLabel')}
                value={profile.employeeMatricule}
                onChangeText={(v) => updateProfile({ employeeMatricule: v })}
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
            </View>
          ) : null}
        </Card>
      </FadeSlideIn>

      {/* 7 Official HR Documents */}
      {docs.map((doc, idx) => (
        <FadeSlideIn key={doc.type} delay={60 + idx * 45}>
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() =>
              navigation.navigate('DocumentEditor', { docType: doc.type })
            }
          >
            <Card>
              <View
                style={[
                  styles.docRow,
                  { flexDirection: isRTL ? 'row-reverse' : 'row' },
                ]}
              >
                <View
                  style={[
                    styles.docIcon,
                    { backgroundColor: `${doc.accent}22` },
                  ]}
                >
                  <Ionicons name={doc.icon} size={22} color={doc.accent} />
                </View>
                <View style={styles.flexOne}>
                  <View
                    style={[
                      styles.docTitleRow,
                      { flexDirection: isRTL ? 'row-reverse' : 'row' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.docTitle,
                        {
                          color: colors.text,
                          fontFamily: fonts.bold,
                          textAlign: isRTL ? 'right' : 'left',
                        },
                      ]}
                    >
                      {doc.title}
                    </Text>
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: `${doc.accent}22` },
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          { color: doc.accent, fontFamily: fonts.bold },
                        ]}
                      >
                        {doc.badge}
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.docDesc,
                      {
                        color: colors.textMuted,
                        fontFamily: fonts.regular,
                        textAlign: isRTL ? 'right' : 'left',
                      },
                    ]}
                  >
                    {doc.desc}
                  </Text>
                </View>
                <Ionicons
                  name={isRTL ? 'chevron-back' : 'chevron-forward'}
                  size={18}
                  color={colors.textMuted}
                />
              </View>
            </Card>
          </TouchableOpacity>
        </FadeSlideIn>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  badgeStrip: {
    flexDirection: 'row',
    gap: 6,
  },
  profileHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  profileTitle: {
    fontSize: 15,
  },
  profileHint: {
    fontSize: 12,
    marginTop: 2,
  },
  profileBody: {
    marginTop: 14,
  },
  docRow: {
    alignItems: 'center',
    gap: 12,
  },
  docIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docTitleRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  docTitle: {
    flex: 1,
    fontSize: 14.5,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10.5,
  },
  docDesc: {
    fontSize: 12,
    marginTop: 3,
  },
});
