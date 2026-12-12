import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Card } from '../components/Card';
import { ChipSelector } from '../components/ChipSelector';
import { FadeSlideIn } from '../components/Motion';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { useLanguage } from '../i18n/LanguageContext';
import { FinanceStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeContext';

export type { FinanceStackParamList } from '../navigation/types';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'FinanceHub'>;
};

type ToolCategory = 'all' | 'daily' | 'career' | 'real_estate' | 'business';

interface HubTool {
  route: keyof Omit<FinanceStackParamList, 'FinanceHub'>;
  category: Exclude<ToolCategory, 'all'>;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  desc: string;
  accent: string;
}

export function FinanceHubScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { t, isRTL, fonts } = useLanguage();
  const [category, setCategory] = useState<ToolCategory>('all');

  const tools: HubTool[] = useMemo(
    () => [
      // Daily
      {
        route: 'Daret',
        category: 'daily',
        icon: 'people-circle-outline',
        title: t('hubDaretTitle'),
        desc: t('hubDaretDesc'),
        accent: '#10B981',
      },
      {
        route: 'Budget',
        category: 'daily',
        icon: 'pie-chart-outline',
        title: t('hubBudgetTitle'),
        desc: t('hubBudgetDesc'),
        accent: '#0EA5E9',
      },
      {
        route: 'CurrencyDotation',
        category: 'daily',
        icon: 'swap-horizontal-outline',
        title: t('hubCurrencyTitle'),
        desc: t('hubCurrencyDesc'),
        accent: '#6366F1',
      },
      {
        route: 'Zakat',
        category: 'daily',
        icon: 'heart-outline',
        title: t('hubZakatTitle'),
        desc: t('hubZakatDesc'),
        accent: '#059669',
      },
      {
        route: 'SplitBill',
        category: 'daily',
        icon: 'restaurant-outline',
        title: t('hubSplitTitle'),
        desc: t('hubSplitDesc'),
        accent: '#F97316',
      },
      {
        route: 'Utilities',
        category: 'daily',
        icon: 'flash-outline',
        title: t('hubUtilitiesTitle'),
        desc: t('hubUtilitiesDesc'),
        accent: '#EAB308',
      },
      {
        route: 'Savings',
        category: 'daily',
        icon: 'trending-up-outline',
        title: t('hubSavingsTitle'),
        desc: t('hubSavingsDesc'),
        accent: '#14B8A6',
      },
      {
        route: 'Calculator',
        category: 'daily',
        icon: 'calculator-outline',
        title: t('hubCalcTitle'),
        desc: t('hubCalcDesc'),
        accent: '#0F766E',
      },
      // Career
      {
        route: 'Severance',
        category: 'career',
        icon: 'shield-checkmark-outline',
        title: t('hubSeveranceTitle'),
        desc: t('hubSeveranceDesc'),
        accent: '#EF4444',
      },
      {
        route: 'Retirement',
        category: 'career',
        icon: 'ribbon-outline',
        title: t('hubRetirementTitle'),
        desc: t('hubRetirementDesc'),
        accent: '#8B5CF6',
      },
      {
        route: 'JobCompare',
        category: 'career',
        icon: 'git-compare-outline',
        title: t('hubJobCompareTitle'),
        desc: t('hubJobCompareDesc'),
        accent: '#3B82F6',
      },
      {
        route: 'Holidays',
        category: 'career',
        icon: 'calendar-outline',
        title: t('hubHolidaysTitle'),
        desc: t('hubHolidaysDesc'),
        accent: '#EC4899',
      },
      {
        route: 'Overtime',
        category: 'career',
        icon: 'time-outline',
        title: t('hubOvertimeTitle'),
        desc: t('hubOvertimeDesc'),
        accent: '#F59E0B',
      },
      // Real Estate & Auto
      {
        route: 'RealEstate',
        category: 'real_estate',
        icon: 'business-outline',
        title: t('hubRealEstateTitle'),
        desc: t('hubRealEstateDesc'),
        accent: '#0D9488',
      },
      {
        route: 'CarVignette',
        category: 'real_estate',
        icon: 'car-sport-outline',
        title: t('hubCarTitle'),
        desc: t('hubCarDesc'),
        accent: '#2563EB',
      },
      {
        route: 'Credit',
        category: 'real_estate',
        icon: 'home-outline',
        title: t('hubCreditTitle'),
        desc: t('hubCreditDesc'),
        accent: '#3B82F6',
      },
      // Business
      {
        route: 'Invoice',
        category: 'business',
        icon: 'document-attach-outline',
        title: t('hubInvoiceTitle'),
        desc: t('hubInvoiceDesc'),
        accent: '#10B981',
      },
      {
        route: 'EcommerceCod',
        category: 'business',
        icon: 'cart-outline',
        title: t('hubCodTitle'),
        desc: t('hubCodDesc'),
        accent: '#F59E0B',
      },
      {
        route: 'CorporateTax',
        category: 'business',
        icon: 'briefcase-outline',
        title: t('hubCorpTaxTitle'),
        desc: t('hubCorpTaxDesc'),
        accent: '#6366F1',
      },
      {
        route: 'TvaAutoEnt',
        category: 'business',
        icon: 'receipt-outline',
        title: t('hubTvaTitle'),
        desc: t('hubTvaDesc'),
        accent: '#8B5CF6',
      },
    ],
    [t]
  );

  const visibleTools = useMemo(
    () =>
      category === 'all'
        ? tools
        : tools.filter((item) => item.category === category),
    [tools, category]
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('financeHubTitle')}
        subtitle={t('financeHubSubtitle')}
      />

      <ChipSelector
        scrollable
        options={[
          { label: t('catAll'), value: 'all' as ToolCategory },
          { label: t('catDaily'), value: 'daily' as ToolCategory },
          { label: t('catCareer'), value: 'career' as ToolCategory },
          { label: t('catRealEstate'), value: 'real_estate' as ToolCategory },
          { label: t('catBusiness'), value: 'business' as ToolCategory },
        ]}
        selectedValue={category}
        onSelect={setCategory}
      />

      <View
        style={[
          styles.grid,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
        ]}
      >
        {visibleTools.map((tool, index) => (
          <FadeSlideIn
            key={tool.route}
            delay={Math.min(200, index * 25)}
            style={styles.tileWrap}
          >
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => navigation.navigate(tool.route)}
            >
              <Card style={styles.tileCard}>
                <View
                  style={[
                    styles.iconWrap,
                    {
                      backgroundColor: `${tool.accent}22`,
                      alignSelf: isRTL ? 'flex-end' : 'flex-start',
                    },
                  ]}
                >
                  <Ionicons name={tool.icon} size={23} color={tool.accent} />
                </View>
                <Text
                  style={[
                    styles.tileTitle,
                    {
                      color: colors.text,
                      fontFamily: fonts.bold,
                      textAlign: isRTL ? 'right' : 'left',
                    },
                  ]}
                >
                  {tool.title}
                </Text>
                <Text
                  style={[
                    styles.tileDesc,
                    {
                      color: colors.textMuted,
                      fontFamily: fonts.regular,
                      textAlign: isRTL ? 'right' : 'left',
                    },
                  ]}
                >
                  {tool.desc}
                </Text>
              </Card>
            </TouchableOpacity>
          </FadeSlideIn>
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 4,
  },
  tileWrap: {
    width: '48.2%',
  },
  tileCard: {
    minHeight: 158,
    marginBottom: 4,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  tileTitle: {
    fontSize: 14,
    marginBottom: 4,
  },
  tileDesc: {
    fontSize: 11.5,
    lineHeight: 16.5,
  },
});
