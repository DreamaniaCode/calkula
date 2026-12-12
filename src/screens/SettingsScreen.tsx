import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { BrandLogo } from '../components/BrandLogo';
import { Card } from '../components/Card';
import { ChipSelector } from '../components/ChipSelector';
import { OrgBadge, OrgLogoType } from '../components/OrgBadge';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { CimrRegime } from '../engines/moroccanPayroll';
import { useLanguage } from '../i18n/LanguageContext';
import { Language } from '../i18n/translations';
import { useHistory } from '../storage/HistoryContext';
import { ThemePreference, useTheme } from '../theme/ThemeContext';

const CIMR_RATES = [0.03, 0.045, 0.06, 0.08, 0.1, 0.12];

export function SettingsScreen() {
  const { colors, preference, setPreference } = useTheme();
  const { lang, setLang, t, isRTL, fonts } = useLanguage();
  const { payrollDefaults, updatePayrollDefaults } = useHistory();

  const [showRef, setShowRef] = useState(true);

  const refItems: Array<{
    key:
      | 'refCnss'
      | 'refAmo'
      | 'refCimr'
      | 'refFraisPro'
      | 'refIr'
      | 'refFamille'
      | 'refPublic';
    org: OrgLogoType;
  }> = [
    { key: 'refCnss', org: 'cnss' },
    { key: 'refAmo', org: 'amo' },
    { key: 'refCimr', org: 'cimr' },
    { key: 'refFraisPro', org: 'ir' },
    { key: 'refIr', org: 'ir' },
    { key: 'refFamille', org: 'ir' },
    { key: 'refPublic', org: 'cmr' },
  ];

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('settingsTitle')}
        subtitle={t('settingsSubtitle')}
        rightElement={<BrandLogo size={28} showText={true} />}
      />

      <Card>
        <ChipSelector
          label={t('languageLabel')}
          options={[
            { label: 'Français 🇫🇷', value: 'fr' as Language },
            { label: 'العربية 🇲🇦', value: 'ar' as Language },
          ]}
          selectedValue={lang}
          onSelect={setLang}
        />

        <ChipSelector
          label={t('themeLabel')}
          options={[
            { label: t('themeSystem'), value: 'system' as ThemePreference },
            { label: t('themeLight'), value: 'light' as ThemePreference },
            { label: t('themeDark'), value: 'dark' as ThemePreference },
          ]}
          selectedValue={preference}
          onSelect={setPreference}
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
          {t('defaultPayrollTitle')}
        </Text>

        <View
          style={[
            styles.switchRow,
            { flexDirection: isRTL ? 'row-reverse' : 'row' },
          ]}
        >
          <Text
            style={[
              styles.label,
              { color: colors.text, fontFamily: fonts.semibold },
            ]}
          >
            {t('cimrSection')}
          </Text>
          <Switch
            value={payrollDefaults.cimrEnabled}
            onValueChange={(cimrEnabled) =>
              updatePayrollDefaults({ ...payrollDefaults, cimrEnabled })
            }
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>

        <ChipSelector
          label={t('cimrRegime')}
          options={[
            { label: t('alKamil'), value: 'al_kamil' as CimrRegime },
            { label: t('alMounassib'), value: 'al_mounassib' as CimrRegime },
          ]}
          selectedValue={payrollDefaults.cimrRegime}
          onSelect={(cimrRegime) =>
            updatePayrollDefaults({ ...payrollDefaults, cimrRegime })
          }
        />

        <ChipSelector
          scrollable
          label={t('cimrRateLabel')}
          options={CIMR_RATES.map((r) => ({
            label: `${(r * 100).toFixed(r === 0.045 ? 1 : 0)}%`,
            value: r,
          }))}
          selectedValue={payrollDefaults.cimrRate}
          onSelect={(cimrRate) =>
            updatePayrollDefaults({ ...payrollDefaults, cimrRate })
          }
        />

        <ChipSelector
          label={t('dependentsLabel')}
          options={[0, 1, 2, 3, 4, 5, 6].map((d) => ({
            label: String(d),
            value: d,
          }))}
          selectedValue={payrollDefaults.dependents}
          onSelect={(dependents) =>
            updatePayrollDefaults({ ...payrollDefaults, dependents })
          }
        />
      </Card>

      <Card>
        <TouchableOpacity
          onPress={() => setShowRef((v) => !v)}
          style={[
            styles.accordionHeader,
            { flexDirection: isRTL ? 'row-reverse' : 'row' },
          ]}
        >
          <View style={styles.flexOne}>
            <Text
              style={[
                styles.sectionTitleNoMargin,
                {
                  color: colors.text,
                  fontFamily: fonts.extrabold,
                  textAlign: isRTL ? 'right' : 'left',
                },
              ]}
            >
              {t('referenceTitle')}
            </Text>
            <Text
              style={[
                styles.subtitle,
                {
                  color: colors.textMuted,
                  fontFamily: fonts.regular,
                  textAlign: isRTL ? 'right' : 'left',
                },
              ]}
            >
              {t('referenceSubtitle')}
            </Text>
          </View>
          <Ionicons
            name={showRef ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={colors.textMuted}
          />
        </TouchableOpacity>

        {showRef ? (
          <View style={styles.refList}>
            {refItems.map((item) => (
              <View
                key={item.key}
                style={[
                  styles.refItem,
                  {
                    backgroundColor: colors.cardElevated,
                    borderColor: colors.glassBorder,
                    flexDirection: isRTL ? 'row-reverse' : 'row',
                  },
                ]}
              >
                <OrgBadge org={item.org} size="sm" />
                <Text
                  style={[
                    styles.refText,
                    {
                      color: colors.text,
                      fontFamily: fonts.medium,
                      textAlign: isRTL ? 'right' : 'left',
                    },
                  ]}
                >
                  {t(item.key)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  sectionTitle: {
    fontSize: 15,
    marginBottom: 12,
  },
  sectionTitleNoMargin: {
    fontSize: 15,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  switchRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    fontSize: 13.5,
  },
  accordionHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  refList: {
    marginTop: 12,
    gap: 8,
  },
  refItem: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 10,
  },
  refText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
});
