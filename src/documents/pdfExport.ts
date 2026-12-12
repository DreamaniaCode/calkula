import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

/**
 * Exports an HTML document to a formatted A4 PDF and opens the native share sheet
 * on Android/iOS, or triggers the browser print/save-to-PDF dialog on Web.
 */
export async function exportAndSharePdf(
  html: string,
  title: string
): Promise<void> {
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return;
  }

  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: title,
    });
  } else {
    await Print.printAsync({ html });
  }
}
