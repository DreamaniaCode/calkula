import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BlurView } from 'expo-blur';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '../i18n/LanguageContext';
import { CalculatorScreen } from '../screens/CalculatorScreen';
import { CreditScreen } from '../screens/CreditScreen';
import { DocumentEditorScreen } from '../screens/DocumentEditorScreen';
import {
  DocumentsScreen,
  DocumentsStackParamList,
} from '../screens/DocumentsScreen';
import {
  FinanceHubScreen,
} from '../screens/FinanceHubScreen';
import { FinanceStackParamList } from '../navigation/types';
import { BudgetScreen } from '../screens/tools/BudgetScreen';
import { CarVignetteScreen } from '../screens/tools/CarVignetteScreen';
import { CorporateTaxScreen } from '../screens/tools/CorporateTaxScreen';
import { CurrencyDotationScreen } from '../screens/tools/CurrencyDotationScreen';
import { DaretScreen } from '../screens/tools/DaretScreen';
import { EcommerceCodScreen } from '../screens/tools/EcommerceCodScreen';
import { HolidaysScreen } from '../screens/tools/HolidaysScreen';
import { InvoiceScreen } from '../screens/tools/InvoiceScreen';
import { JobCompareScreen } from '../screens/tools/JobCompareScreen';
import { RealEstateScreen } from '../screens/tools/RealEstateScreen';
import { RetirementScreen } from '../screens/tools/RetirementScreen';
import { SeveranceScreen } from '../screens/tools/SeveranceScreen';
import { SplitBillScreen } from '../screens/tools/SplitBillScreen';
import { UtilitiesScreen } from '../screens/tools/UtilitiesScreen';
import { ZakatScreen } from '../screens/tools/ZakatScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { OvertimeScreen } from '../screens/OvertimeScreen';
import { SalaryScreen } from '../screens/SalaryScreen';
import { SavingsScreen } from '../screens/SavingsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { TvaAutoEntScreen } from '../screens/TvaAutoEntScreen';
import { useTheme } from '../theme/ThemeContext';

const Tab = createBottomTabNavigator();
const FinanceStack = createNativeStackNavigator<FinanceStackParamList>();
const DocumentsStack = createNativeStackNavigator<DocumentsStackParamList>();

function DocumentsStackNavigator() {
  return (
    <DocumentsStack.Navigator screenOptions={{ headerShown: false }}>
      <DocumentsStack.Screen name="DocumentsHub" component={DocumentsScreen} />
      <DocumentsStack.Screen
        name="DocumentEditor"
        component={DocumentEditorScreen}
      />
    </DocumentsStack.Navigator>
  );
}

function FinanceStackNavigator() {
  return (
    <FinanceStack.Navigator screenOptions={{ headerShown: false }}>
      <FinanceStack.Screen name="FinanceHub" component={FinanceHubScreen} />
      <FinanceStack.Screen name="Credit" component={CreditScreen} />
      <FinanceStack.Screen name="TvaAutoEnt" component={TvaAutoEntScreen} />
      <FinanceStack.Screen name="Savings" component={SavingsScreen} />
      <FinanceStack.Screen name="Overtime" component={OvertimeScreen} />
      <FinanceStack.Screen name="Calculator" component={CalculatorScreen} />
      <FinanceStack.Screen name="Daret" component={DaretScreen} />
      <FinanceStack.Screen name="Budget" component={BudgetScreen} />
      <FinanceStack.Screen name="CurrencyDotation" component={CurrencyDotationScreen} />
      <FinanceStack.Screen name="Zakat" component={ZakatScreen} />
      <FinanceStack.Screen name="SplitBill" component={SplitBillScreen} />
      <FinanceStack.Screen name="Utilities" component={UtilitiesScreen} />
      <FinanceStack.Screen name="Severance" component={SeveranceScreen} />
      <FinanceStack.Screen name="Retirement" component={RetirementScreen} />
      <FinanceStack.Screen name="JobCompare" component={JobCompareScreen} />
      <FinanceStack.Screen name="Holidays" component={HolidaysScreen} />
      <FinanceStack.Screen name="RealEstate" component={RealEstateScreen} />
      <FinanceStack.Screen name="CarVignette" component={CarVignetteScreen} />
      <FinanceStack.Screen name="Invoice" component={InvoiceScreen} />
      <FinanceStack.Screen name="EcommerceCod" component={EcommerceCodScreen} />
      <FinanceStack.Screen name="CorporateTax" component={CorporateTaxScreen} />
    </FinanceStack.Navigator>
  );
}

export function AppNavigator() {
  const { colors, isDark } = useTheme();
  const { t, fonts } = useLanguage();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 10);

  const navTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.background,
          card: colors.card,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: colors.background,
          card: colors.card,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      };

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarBackground: () => (
            <BlurView
              intensity={65}
              tint={isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            >
              <View
                style={[
                  StyleSheet.absoluteFill,
                  {
                    backgroundColor: colors.tabBlurBg,
                    borderTopWidth: 1,
                    borderTopColor: colors.glassBorder,
                  },
                ]}
              />
            </BlurView>
          ),
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: 'transparent',
            borderTopWidth: 0,
            elevation: 0,
            height: 60 + bottomInset,
            paddingBottom: bottomInset,
            paddingTop: 6,
          },
          tabBarAllowFontScaling: false,
          tabBarItemStyle: {
            paddingHorizontal: 0,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontFamily: fonts.semibold,
            marginBottom: 2,
          },
          tabBarIcon: ({ color, size, focused }) => {
            let iconName: keyof typeof Ionicons.glyphMap = 'wallet-outline';
            if (route.name === 'SalaryTab') {
              iconName = focused ? 'wallet' : 'wallet-outline';
            } else if (route.name === 'DocumentsTab') {
              iconName = focused ? 'document-text' : 'document-text-outline';
            } else if (route.name === 'FinanceTab') {
              iconName = focused ? 'grid' : 'grid-outline';
            } else if (route.name === 'HistoryTab') {
              iconName = focused ? 'time' : 'time-outline';
            } else if (route.name === 'SettingsTab') {
              iconName = focused ? 'settings' : 'settings-outline';
            }
            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen
          name="SalaryTab"
          component={SalaryScreen}
          options={{ tabBarLabel: t('tabSalary') }}
        />
        <Tab.Screen
          name="DocumentsTab"
          component={DocumentsStackNavigator}
          options={{ tabBarLabel: t('tabDocuments') }}
        />
        <Tab.Screen
          name="FinanceTab"
          component={FinanceStackNavigator}
          options={{ tabBarLabel: t('tabFinance') }}
        />
        <Tab.Screen
          name="HistoryTab"
          component={HistoryScreen}
          options={{ tabBarLabel: t('tabHistory') }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsScreen}
          options={{ tabBarLabel: t('tabSettings') }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
