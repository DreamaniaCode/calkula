import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card } from '../components/Card';
import { ChipSelector } from '../components/ChipSelector';
import { LineItem } from '../components/LineItem';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { useLanguage } from '../i18n/LanguageContext';
import { useHistory } from '../storage/HistoryContext';
import { HistoryCategory, HistoryItem } from '../storage/historyStorage';
import { useTheme } from '../theme/ThemeContext';

type FilterValue = 'all' | HistoryCategory;

export function HistoryScreen() {
  const { colors } = useTheme();
  const { t, isRTL, fonts } = useLanguage();
  const { items, deleteHistoryItem, clearHistory } = useHistory();

  const [filter, setFilter] = useState<FilterValue>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => item.category === filter);
  }, [items, filter]);

  const handleShareItem = async (item: HistoryItem) => {
    const text = [
      `📊 ${t('appName')} — ${item.title}`,
      `${item.primaryLabel}: ${item.primaryValue}`,
      ...item.lines.map((l) => `• ${l.label}: ${l.value}`),
    ].join('\n');
    try {
      await Share.share({ message: text });
    } catch {
      // Cancelled
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('historyTitle')}
        subtitle={t('historySubtitle')}
        rightElement={
          items.length > 0 ? (
            <TouchableOpacity
              onPress={clearHistory}
              style={[
                styles.clearBtn,
                {
                  backgroundColor: colors.dangerSoft,
                },
              ]}
            >
              <Text
                style={[
                  styles.clearText,
                  { color: colors.danger, fontFamily: fonts.bold },
                ]}
              >
                {t('clearAll')}
              </Text>
            </TouchableOpacity>
          ) : null
        }
      />

      <ChipSelector
        scrollable
        options={[
          { label: t('filterAll'), value: 'all' as FilterValue },
          { label: t('filterSalary'), value: 'salary' as FilterValue },
          { label: t('filterCredit'), value: 'credit' as FilterValue },
          { label: t('filterTva'), value: 'tva' as FilterValue },
          { label: t('filterSavings'), value: 'savings' as FilterValue },
          { label: t('filterOvertime'), value: 'overtime' as FilterValue },
        ]}
        selectedValue={filter}
        onSelect={setFilter}
      />

      {filteredItems.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons
            name="document-text-outline"
            size={42}
            color={colors.textMuted}
          />
          <Text
            style={[
              styles.emptyTitle,
              { color: colors.text, fontFamily: fonts.bold },
            ]}
          >
            {t('historyEmpty')}
          </Text>
          <Text
            style={[
              styles.emptyHint,
              { color: colors.textMuted, fontFamily: fonts.regular },
            ]}
          >
            {t('historyEmptyHint')}
          </Text>
        </Card>
      ) : (
        filteredItems.map((item) => {
          const isExpanded = expandedId === item.id;
          const dateLabel = new Date(item.createdAt).toLocaleDateString();
          return (
            <Card key={item.id}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => setExpandedId(isExpanded ? null : item.id)}
              >
                <View
                  style={[
                    styles.cardTop,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
                >
                  <View style={styles.flexOne}>
                    <Text
                      style={[
                        styles.itemTitle,
                        {
                          color: colors.text,
                          fontFamily: fonts.extrabold,
                          textAlign: isRTL ? 'right' : 'left',
                        },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.itemDate,
                        {
                          color: colors.textMuted,
                          fontFamily: fonts.regular,
                          textAlign: isRTL ? 'right' : 'left',
                        },
                      ]}
                    >
                      {dateLabel} · {item.summary}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.primaryVal,
                      { color: colors.primary, fontFamily: fonts.extrabold },
                    ]}
                  >
                    {item.primaryValue}
                  </Text>
                </View>
              </TouchableOpacity>

              {isExpanded ? (
                <View
                  style={[
                    styles.expandedBody,
                    { borderTopColor: colors.border },
                  ]}
                >
                  {item.lines.map((line, idx) => (
                    <LineItem
                      key={`${line.label}-${idx}`}
                      label={line.label}
                      amount={line.value}
                      showDivider={idx < item.lines.length - 1}
                    />
                  ))}
                  <View
                    style={[
                      styles.actionsRow,
                      { flexDirection: isRTL ? 'row-reverse' : 'row' },
                    ]}
                  >
                    <TouchableOpacity
                      onPress={() => handleShareItem(item)}
                      style={[
                        styles.actionPill,
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Ionicons
                        name="share-social-outline"
                        size={16}
                        color={colors.primary}
                      />
                      <Text
                        style={[
                          styles.actionPillText,
                          { color: colors.primary, fontFamily: fonts.bold },
                        ]}
                      >
                        {t('share')}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => deleteHistoryItem(item.id)}
                      style={[
                        styles.actionPill,
                        { backgroundColor: colors.dangerSoft },
                      ]}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color={colors.danger}
                      />
                      <Text
                        style={[
                          styles.actionPillText,
                          { color: colors.danger, fontFamily: fonts.bold },
                        ]}
                      >
                        {t('delete')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : null}
            </Card>
          );
        })
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  clearText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 36,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  cardTop: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  itemDate: {
    fontSize: 12,
    marginTop: 3,
  },
  primaryVal: {
    fontSize: 16,
    fontVariant: ['tabular-nums'],
    writingDirection: 'ltr',
  },
  expandedBody: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  actionsRow: {
    marginTop: 10,
    gap: 10,
  },
  actionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
  },
  actionPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
