export type CsvParseOptions = {
  delimiter?: string;
  padToHeader?: boolean;
};

// U+FFFD, emitted by TextDecoder for byte sequences invalid in the chosen encoding.
const UNICODE_REPLACEMENT_CHAR = String.fromCharCode(0xfffd);

export const decodeCsvFile = async (file: File, encoding: string) => {
  const buffer = await file.arrayBuffer();
  const decodeWith = (targetEncoding: string) =>
    new TextDecoder(targetEncoding).decode(buffer).replace(/^\uFEFF/, '');
  const hasReplacementChar = (value: string) => value.includes(UNICODE_REPLACEMENT_CHAR);

  if (encoding === 'auto') {
    try {
      const utf8 = decodeWith('utf-8');
      if (!hasReplacementChar(utf8)) return utf8;
    } catch {
      // fall through
    }
    try {
      return decodeWith('utf-16');
    } catch {
      return decodeWith('utf-8');
    }
  }

  const normalizedEncoding = (() => {
    switch (encoding) {
      case 'utf-16':
      case 'UTF-16':
        return 'utf-16';
      case 'utf-8':
      case 'UTF-8':
        return 'utf-8';
      default:
        return 'utf-8';
    }
  })();
  try {
    return decodeWith(normalizedEncoding);
  } catch {
    return decodeWith('utf-8');
  }
};

export const parseCsvRows = (content: string, options: CsvParseOptions = {}) => {
  const delimiter =
    options.delimiter ?? (content.includes('\t') && !content.includes(',') ? '\t' : ',');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let index = 0; index < content.length; index += 1) {
    const char = content[index];
    if (inQuotes) {
      if (char === '"') {
        const nextChar = content[index + 1];
        if (nextChar === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      continue;
    }

    if (char === delimiter) {
      row.push(field);
      field = '';
      continue;
    }

    if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      continue;
    }

    if (char === '\r') {
      if (content[index + 1] === '\n') {
        index += 1;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      continue;
    }

    field += char;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  if (!options.padToHeader || rows.length === 0) return rows;

  const headerLength = rows[0].length;
  if (headerLength === 0) return rows;

  return rows.map((currentRow) => {
    if (currentRow.length >= headerLength) return currentRow;
    return [...currentRow, ...Array.from({ length: headerLength - currentRow.length }, () => '')];
  });
};

export const normalizeCsvNumericLikeValue = (value: string) => {
  const trimmed = value.trim();
  if (trimmed.startsWith('=')) {
    const rest = trimmed.slice(1);
    if (
      (rest.startsWith('"') && rest.endsWith('"')) ||
      (rest.startsWith("'") && rest.endsWith("'"))
    ) {
      return rest.slice(1, -1);
    }
    return rest;
  }
  if (trimmed.startsWith("'")) {
    return trimmed.slice(1);
  }
  return trimmed;
};
