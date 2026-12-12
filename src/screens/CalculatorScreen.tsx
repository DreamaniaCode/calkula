import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card } from '../components/Card';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { evaluateExpression } from '../engines/expressionEval';
import { useLanguage } from '../i18n/LanguageContext';
import { formatNumber } from '../i18n/translations';
import { useTheme } from '../theme/ThemeContext';
import { FinanceStackParamList } from '../navigation/types';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Calculator'>;
};

interface RecentCalc {
  expr: string;
  result: string;
}

const KEYPAD_ROWS = [
  ['C', '(', ')', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '%', '='],
];

export function CalculatorScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { t, isRTL, fonts } = useLanguage();

  const [expr, setExpr] = useState('12500 * 6% + 268.8');
  const [recent, setRecent] = useState<RecentCalc[]>([]);

  const evalResult = useMemo(() => evaluateExpression(expr), [expr]);

  const formattedResult = useMemo(() => {
    if (evalResult.value === null) return '';
    const rounded = Math.round(evalResult.value * 1000000) / 1000000;
    const hasDec = Math.abs(rounded % 1) > 1e-7;
    return formatNumber(rounded, hasDec ? 2 : 0);
  }, [evalResult]);

  const handleKey = (key: string) => {
    if (key === 'C') {
      setExpr('');
      return;
    }
    if (key === '=') {
      if (evalResult.value !== null) {
        const resultStr = String(
          Math.round(evalResult.value * 1000000) / 1000000
        );
        setRecent((prev) =>
          [{ expr, result: formattedResult }, ...prev].slice(0, 6)
        );
        setExpr(resultStr);
      }
      return;
    }
    setExpr((prev) => prev + key);
  };

  const handleBackspace = () => {
    setExpr((prev) => prev.slice(0, -1));
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('calcTitle')}
        subtitle={t('calcSubtitle')}
        onBack={() => navigation.goBack()}
      />

      <Card style={{ borderColor: colors.primary, borderWidth: 1.5 }}>
        <TextInput
          value={expr}
          onChangeText={setExpr}
          placeholder={t('calcPlaceholder')}
          placeholderTextColor={colors.textMuted}
          style={[
            styles.exprInput,
            { color: colors.text, fontFamily: fonts.bold },
          ]}
        />
        <View style={styles.resultRow}>
          {evalResult.error ? (
            <Text
              style={[
                styles.errorText,
                { color: colors.danger, fontFamily: fonts.bold },
              ]}
            >
              {evalResult.error === 'DIV_ZERO'
                ? t('calcDivZero')
                : t('calcError')}
            </Text>
          ) : (
            <Text
              style={[
                styles.resultText,
                { color: colors.primary, fontFamily: fonts.extrabold },
              ]}
            >
              {formattedResult ? `= ${formattedResult}` : ' '}
            </Text>
          )}
        </View>
      </Card>

      <View style={styles.keypad}>
        {KEYPAD_ROWS.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.keyRow}>
            {row.map((key) => {
              const isEquals = key === '=';
              const isOp = ['÷', '×', '−', '+', '%'].includes(key);
              const isClear = key === 'C';
              return (
                <TouchableOpacity
                  key={key}
                  activeOpacity={0.75}
                  onPress={() => handleKey(key)}
                  onLongPress={isClear ? handleBackspace : undefined}
                  style={[
                    styles.keyBtn,
                    {
                      backgroundColor: isEquals
                        ? colors.primary
                        : isClear
                          ? colors.dangerSoft
                          : isOp
                            ? colors.primarySoft
                            : colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.keyText,
                      {
                        color: isEquals
                          ? colors.primaryText
                          : isClear
                            ? colors.danger
                            : isOp
                              ? colors.primary
                              : colors.text,
                      },
                    ]}
                  >
                    {key}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
        <TouchableOpacity
          onPress={handleBackspace}
          style={[
            styles.backspaceBtn,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.backspaceText, { color: colors.textMuted }]}>
            ⌫
          </Text>
        </TouchableOpacity>
      </View>

      {recent.length > 0 ? (
        <Card>
          <Text
            style={[
              styles.recentTitle,
              {
                color: colors.text,
                fontFamily: fonts.extrabold,
                textAlign: isRTL ? 'right' : 'left',
              },
            ]}
          >
            {t('calcRecent')}
          </Text>
          {recent.map((item, i) => (
            <TouchableOpacity
              key={`${item.expr}-${i}`}
              onPress={() => setExpr(item.expr)}
              style={[
                styles.recentRow,
                { borderBottomColor: colors.border },
              ]}
            >
              <Text style={[styles.recentExpr, { color: colors.textMuted }]}>
                {item.expr}
              </Text>
              <Text style={[styles.recentRes, { color: colors.text }]}>
                = {item.result}
              </Text>
            </TouchableOpacity>
          ))}
        </Card>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  exprInput: {
    fontSize: 22,
    textAlign: 'right',
    writingDirection: 'ltr',
    minHeight: 48,
    fontVariant: ['tabular-nums'],
  },
  resultRow: {
    marginTop: 8,
    alignItems: 'flex-end',
  },
  resultText: {
    fontSize: 28,
    fontVariant: ['tabular-nums'],
    writingDirection: 'ltr',
  },
  errorText: {
    fontSize: 14,
    fontWeight: '700',
  },
  keypad: {
    gap: 10,
    marginBottom: 16,
  },
  keyRow: {
    flexDirection: 'row',
    gap: 10,
  },
  keyBtn: {
    flex: 1,
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontSize: 20,
    fontWeight: '800',
  },
  backspaceBtn: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backspaceText: {
    fontSize: 18,
    fontWeight: '700',
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
  },
  recentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  recentExpr: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  recentRes: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    writingDirection: 'ltr',
  },
});
