import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Divider } from '@/components/Misc';
import { formatDateTime, formatINR } from '@/lib/format';
import { notify } from '@/lib/ui';
import type { Order } from '@/lib/types';
import { walletApi } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { useAuth } from '@/store/authStore';
import { useWallet } from '@/store/walletStore';
import { colors } from '@/theme';

const receiptHtml = (o: Order, name: string) => `
<html><body style="font-family:Helvetica,Arial,sans-serif;padding:36px;color:#111">
  <h1 style="color:#06325A;margin:0">Member Voucher</h1>
  <p style="color:#555;margin-top:4px">Payment Receipt</p>
  <hr/>
  <h2 style="margin-bottom:0">${o.title}</h2>
  <h1 style="margin-top:4px;color:#F26405">${formatINR(o.amount)}</h1>
  <table style="width:100%;font-size:16px;border-collapse:collapse">
    <tr><td style="padding:8px 0;color:#555">Order ID</td><td align="right"><b>#${o.id}</b></td></tr>
    <tr><td style="padding:8px 0;color:#555">Date</td><td align="right">${formatDateTime(o.date)}</td></tr>
    <tr><td style="padding:8px 0;color:#555">Payment Mode</td><td align="right">${o.paymentMode}</td></tr>
    <tr><td style="padding:8px 0;color:#555">Status</td><td align="right">${o.status}</td></tr>
    <tr><td style="padding:8px 0;color:#555">Member</td><td align="right">${name}</td></tr>
    ${o.voucherCode ? `<tr><td style="padding:8px 0;color:#555">Voucher Code</td><td align="right"><b>${o.voucherCode}</b></td></tr>` : ''}
  </table>
</body></html>`;

export default function Receipt() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuth((s) => s.user);
  const wallet = useWallet((s) => s.wallet);
  const refresh = useWallet((s) => s.refresh);
  const [mailing, setMailing] = useState(false);
  const [saving, setSaving] = useState(false);

  const order = wallet?.orders.find((o) => o.id === id);

  useEffect(() => {
    if (!order) void refresh().catch(() => {});
  }, [order, refresh]);

  const email = async () => {
    if (!order) return;
    try {
      setMailing(true);
      await walletApi.emailReceipt(order.id);
      notify('Receipt sent', `The receipt was sent to ${user?.email ?? 'your email'}.`);
    } catch (e) {
      notify('Could not send email', errorMessage(e));
    } finally {
      setMailing(false);
    }
  };

  const download = async () => {
    if (!order) return;
    try {
      setSaving(true);
      const html = receiptHtml(order, user?.name ?? '');
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
        return;
      }
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: `Receipt ${order.id}`, UTI: 'com.adobe.pdf' });
      else notify('Receipt saved', uri);
    } catch (e) {
      notify('Could not download receipt', errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen title="Receipt" onBack={() => router.replace('/')}>
      {!order ? (
        <Text size={17} color={colors.muted} align="center" style={{ marginTop: 40 }}>Loading receipt…</Text>
      ) : (
        <>
          <View style={{ alignItems: 'center' }}>
            <View style={styles.check}><Ionicons name="checkmark" size={72} color={colors.white} /></View>
            <Text weight="semibold" size={26} fit style={{ marginTop: 14 }}>
              {order.status === 'Completed' ? 'Payment Successful' : `Payment ${order.status}`}
            </Text>
          </View>

          <View style={{ marginTop: 22 }}>
            <Divider />
            <View style={{ paddingVertical: 14 }}>
              <Text weight="extrabold" size={24} fit>{order.title}</Text>
              <Text weight="extrabold" size={34} fit>{formatINR(order.amount)}</Text>
            </View>
            <Divider />
            <Line label="Order ID" value={`#${order.id}`} />
            <Line label="Date" value={formatDateTime(order.date)} />
            <Line label="Payment Mode" value={order.paymentMode} />
            {order.voucherCode ? <Line label="Voucher Code" value={order.voucherCode} /> : null}
          </View>

          <View style={{ gap: 16, marginTop: 28 }}>
            <Button title="Email Receipt" variant="outline" loading={mailing} onPress={email} icon={<Ionicons name="mail-outline" size={32} color={colors.black} />} />
            <Button title="Download Receipt" variant="navy" loading={saving} onPress={download} icon={<Ionicons name="download-outline" size={32} color={colors.white} />} />
          </View>
        </>
      )}
    </Screen>
  );
}

const Line = ({ label, value }: { label: string; value: string }) => (
  <>
    <View style={styles.line}>
      <Text weight="semibold" size={20}>{label}</Text>
      <Text weight="semibold" size={20} fit style={{ flex: 1, textAlign: 'right', marginLeft: 12 }}>{value}</Text>
    </View>
    <Divider />
  </>
);

const styles = StyleSheet.create({
  check: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#22A94F', alignItems: 'center', justifyContent: 'center' },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14 },
});
