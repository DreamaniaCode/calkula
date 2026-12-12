import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Card } from '../../components/Card';
import { ChipSelector } from '../../components/ChipSelector';
import { LineItem } from '../../components/LineItem';
import { MoneyInput } from '../../components/MoneyInput';
import { GlossyButton } from '../../components/Motion';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { useRole } from '../../context/RoleContext';
import { InvoiceDocKind, generateInvoiceHtml } from '../../documents/invoiceTemplate';
import { exportAndSharePdf } from '../../documents/pdfExport';
import {
  InvoiceLineInput,
  calculateInvoiceTotals,
} from '../../engines/businessFinance';
import { MOROCCO_TVA_RATES } from '../../engines/tvaAutoEntrepreneur';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatMoney } from '../../i18n/translations';
import { FinanceStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<FinanceStackParamList, 'Invoice'>;
};

export function InvoiceScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL, fonts, t } = useLanguage();
  const { profile } = useRole();
  const L = (fr: string, ar: string) => (lang === 'ar' ? ar : fr);

  const [kind, setKind] = useState<InvoiceDocKind>('facture');
  const [invoiceNumber, setInvoiceNumber] = useState('2027-001');
  const [clientName, setClientName] = useState('Client Maroc SARL');
  const [clientIce, setClientIce] = useState('001542980000033');
  const [clientAddress, setClientAddress] = useState('Rabat');
  const [tvaRate, setTvaRate] = useState(20);
  const [cashTimbre, setCashTimbre] = useState(false);

  const [items, setItems] = useState<InvoiceLineInput[]>([
    {
      id: 'i1',
      description: 'Développement & Conseil',
      quantity: 1,
      unitPriceHt: 5000,
    },
  ]);
  const [newDesc, setNewDesc] = useState('');
  const [newQty, setNewQty] = useState('1');
  const [newPrice, setNewPrice] = useState('2000');

  const totals = useMemo(
    () =>
      calculateInvoiceTotals({
        items,
        tvaRatePercent: tvaRate,
        cashPaymentTimbre: cashTimbre,
      }),
    [items, tvaRate, cashTimbre]
  );

  const addLine = () => {
    const desc = newDesc.trim();
    if (!desc) return;
    setItems((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        description: desc,
        quantity: parseFloat(newQty) || 1,
        unitPriceHt: parseFloat(newPrice) || 0,
      },
    ]);
    setNewDesc('');
  };

  const handleExport = async () => {
    try {
      const html = generateInvoiceHtml(
        {
          kind,
          invoiceNumber,
          issueDate: new Date().toLocaleDateString('fr-FR'),
          clientName,
          clientIce,
          clientAddress,
          profile,
          items,
          tvaRatePercent: tvaRate,
          cashPaymentTimbre: cashTimbre,
        },
        lang
      );
      await exportAndSharePdf(html, `${kind.toUpperCase()} ${invoiceNumber}`);
    } catch (err) {
      Alert.alert('PDF', err instanceof Error ? err.message : 'PDF error');
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('hubInvoiceTitle')}
        subtitle={t('hubInvoiceDesc')}
        onBack={() => navigation.goBack()}
      />

      <Card gradientColors={colors.roleGradients.patron}>
        <Text
          style={[
            styles.heroLabel,
            { fontFamily: fonts.semibold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {L('Total Net à Payer TTC', 'المجموع شامل الضريبة TTC')}
        </Text>
        <Text
          style={[
            styles.heroValue,
            { fontFamily: fonts.extrabold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {formatMoney(totals.totalTtc, lang)}
        </Text>
      </Card>

      <Card>
        <ChipSelector
          options={[
            { label: L('Facture', 'فاتورة'), value: 'facture' as InvoiceDocKind },
            { label: L('Devis', 'عرض أسعار'), value: 'devis' as InvoiceDocKind },
          ]}
          selectedValue={kind}
          onSelect={setKind}
        />
        <MoneyInput
          label={L('Numéro', 'الرقم')}
          value={invoiceNumber}
          onChangeText={setInvoiceNumber}
          numeric={false}
        />
        <MoneyInput
          label={L('Nom du client', 'اسم العميل')}
          value={clientName}
          onChangeText={setClientName}
          numeric={false}
        />
        <MoneyInput
          label="ICE Client"
          value={clientIce}
          onChangeText={setClientIce}
          numeric={false}
        />
        <MoneyInput
          label={L('Adresse client', 'عنوان العميل')}
          value={clientAddress}
          onChangeText={setClientAddress}
          numeric={false}
        />
        <ChipSelector
          label={t('tvaRateLabel')}
          options={[0, ...MOROCCO_TVA_RATES].map((r) => ({
            label: `${r}%`,
            value: r,
          }))}
          selectedValue={tvaRate}
          onSelect={setTvaRate}
        />
        <View
          style={[
            styles.switchRow,
            { flexDirection: isRTL ? 'row-reverse' : 'row' },
          ]}
        >
          <Text
            style={{
              color: colors.text,
              fontFamily: fonts.semibold,
              flex: 1,
              textAlign: isRTL ? 'right' : 'left',
            }}
          >
            {L('Paiement espèces (Timbre 0,25%)', 'أداء نقدا (واجب التنبر 0.25%)')}
          </Text>
          <Switch
            value={cashTimbre}
            onValueChange={setCashTimbre}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      <Card>
        {items.map((it) => (
          <View
            key={it.id}
            style={[
              styles.lineRow,
              {
                borderBottomColor: colors.border,
                flexDirection: isRTL ? 'row-reverse' : 'row',
              },
            ]}
          >
            <View style={styles.flexOne}>
              <Text style={{ color: colors.text, fontFamily: fonts.bold }}>
                {it.description}
              </Text>
              <Text style={{ color: colors.textMuted, fontFamily: fonts.regular, fontSize: 12 }}>
                {it.quantity} × {formatMoney(it.unitPriceHt, lang)}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() =>
                items.length > 1 &&
                setItems((prev) => prev.filter((x) => x.id !== it.id))
              }
            >
              <Ionicons name="trash-outline" size={17} color={colors.danger} />
            </TouchableOpacity>
          </View>
        ))}

        <View style={styles.addBox}>
          <MoneyInput
            label={L('Désignation produit / service', 'الخدمة أو المنتج')}
            value={newDesc}
            onChangeText={setNewDesc}
            numeric={false}
          />
          <MoneyInput
            label={L('Quantité', 'الكمية')}
            value={newQty}
            onChangeText={setNewQty}
          />
          <MoneyInput
            label={L('Prix unitaire HT', 'الثمن الفردي HT')}
            value={newPrice}
            onChangeText={setNewPrice}
            suffix={t('mad')}
          />
          <GlossyButton
            label={L('+ Ajouter ligne', '+ إضافة سطر')}
            icon="add-circle-outline"
            onPress={addLine}
          />
        </View>
      </Card>

      <Card>
        <LineItem
          label={L('Total HT', 'المجموع HT')}
          amount={formatMoney(totals.subtotalHt, lang)}
        />
        <LineItem
          label={`TVA (${tvaRate}%)`}
          amount={formatMoney(totals.tvaAmount, lang)}
        />
        {totals.timbreAmount > 0 ? (
          <LineItem
            label={L('Droit de timbre (0,25%)', 'واجب التنبر')}
            amount={formatMoney(totals.timbreAmount, lang)}
          />
        ) : null}
        <LineItem
          label={L('Total TTC', 'المجموع TTC')}
          amount={formatMoney(totals.totalTtc, lang)}
          bold
          valueColor={colors.primary}
          showDivider={false}
        />
      </Card>

      <View style={styles.ctaWrap}>
        <GlossyButton
          label={t('exportPdfBtn')}
          icon="document-attach-outline"
          onPress={handleExport}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  heroLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  heroValue: {
    color: '#FFFFFF',
    fontSize: 30,
    marginTop: 4,
    writingDirection: 'ltr',
    fontVariant: ['tabular-nums'],
  },
  switchRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  lineRow: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    gap: 10,
  },
  addBox: { marginTop: 12 },
  ctaWrap: { marginBottom: 24 },
});
