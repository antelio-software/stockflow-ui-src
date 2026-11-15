const UTF8_BOM_BYTES = new Uint8Array([0xef, 0xbb, 0xbf]);

type CsvEncoding = 'utf-8' | 'utf-16';

interface DownloadCsvBlobOptions {
  blob: Blob;
  fileName: string;
  encodingHint?: string;
}

const normalizeEncodingHint = (encodingHint?: string): CsvEncoding | undefined => {
  if (!encodingHint) {
    return undefined;
  }

  switch (encodingHint.trim().toLowerCase()) {
    case 'utf8':
    case 'utf_8':
    case 'utf-8':
      return 'utf-8';
    case 'utf16':
    case 'utf_16':
    case 'utf-16':
      return 'utf-16';
    default:
      return undefined;
  }
};

const hasUtf8Bom = async (blob: Blob): Promise<boolean> => {
  if (blob.size < UTF8_BOM_BYTES.length) {
    return false;
  }

  const firstBytes = new Uint8Array(await blob.slice(0, UTF8_BOM_BYTES.length).arrayBuffer());
  return UTF8_BOM_BYTES.every((byte, index) => firstBytes[index] === byte);
};

const addUtf8BomIfNeeded = async (blob: Blob, encodingHint?: string): Promise<Blob> => {
  if (normalizeEncodingHint(encodingHint) !== 'utf-8') {
    return blob;
  }

  if (await hasUtf8Bom(blob)) {
    return blob;
  }

  return new Blob([UTF8_BOM_BYTES, blob], {
    type: blob.type || 'text/csv;charset=utf-8',
  });
};

export const generateCsvFileName = (baseName: string, screenName?: string): string => {
  const now = new Date();
  const ts = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0'),
  ].join('');

  let fileName = `${baseName}_${ts}.csv`;
  if (screenName) {
    fileName = `${screenName}_${fileName}`;
  }

  return sanitizeFileName(fileName);
};

export const sanitizeFileName = (value: string): string =>
  value.trim().replace(/[\\/:*?"<>|]/g, '_');

export const downloadCsvBlob = async ({
  blob,
  fileName,
  encodingHint,
}: DownloadCsvBlobOptions): Promise<void> => {
  const preparedBlob = await addUtf8BomIfNeeded(blob, encodingHint);
  const url = window.URL.createObjectURL(preparedBlob);
  const link = document.createElement('a');

  try {
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
  } finally {
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
    window.URL.revokeObjectURL(url);
  }
};
