
export type ItemComboboxDisplayEntry = {
  code?: string | null;
  name?: string | null;
};

export type ItemComboboxSelectedRow = {
  code?: string | null;
  name?: string | null;
};

function trimCode(code: string | null | undefined): string | undefined {
  const t = code?.trim();
  return t && t.length > 0 ? t : undefined;
}

export function mergeItemNoComboboxOptions(
  displayList: readonly ItemComboboxDisplayEntry[],
  selectedRows: readonly ItemComboboxSelectedRow[],
): { value: string; label: string }[] {
  const seen = new Set<string>();
  const out: { value: string; label: string }[] = [];

  for (const item of displayList) {
    const code = trimCode(item.code);
    if (!code || seen.has(code)) continue;
    seen.add(code);
    out.push({ value: code, label: code });
  }

  for (const row of selectedRows) {
    const code = trimCode(row.code);
    if (!code || seen.has(code)) continue;
    seen.add(code);
    out.push({ value: code, label: code });
  }

  return out;
}

export function mergeItemNameComboboxOptions(
  displayList: readonly ItemComboboxDisplayEntry[],
  selectedRows: readonly ItemComboboxSelectedRow[],
): { value: string; label: string }[] {
  const seen = new Set<string>();
  const out: { value: string; label: string }[] = [];

  for (const item of displayList) {
    const code = trimCode(item.code);
    const name = item.name?.trim();
    if (!code || !name || seen.has(code)) continue;
    seen.add(code);
    out.push({ value: code, label: name });
  }

  for (const row of selectedRows) {
    const code = trimCode(row.code);
    if (!code || seen.has(code)) continue;
    seen.add(code);
    const name = row.name?.trim();
    const label = name && name.length > 0 ? name : code;
    out.push({ value: code, label });
  }

  return out;
}
