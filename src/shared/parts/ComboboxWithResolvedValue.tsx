import { Combobox, type ComboboxOption } from '@acme/design-system';
import { type ComponentProps, useMemo, useRef } from 'react';

type ComboboxWithResolvedValueProps = Omit<
  ComponentProps<typeof Combobox>,
  'options' | 'value' | 'onValueChange'
> & {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  fallbackLabel?: string;
};

export function ComboboxWithResolvedValue({
  options,
  value,
  fallbackLabel,
  onValueChange,
  ...rest
}: ComboboxWithResolvedValueProps) {
  const trimmed = (value ?? '').trim();

  const valueSet = useMemo(() => {
    const s = new Set<string>();
    for (const o of options) {
      s.add(o.value);
    }
    return s;
  }, [options]);

  const canonical = useMemo(() => {
    const v = trimmed;
    if (!v) return '';
    if (valueSet.has(v)) return v;
    const lower = v.toLowerCase();
    for (const o of options) {
      if (o.value.toLowerCase() === lower) return o.value;
    }
    return v;
  }, [trimmed, options, valueSet]);

  const appendMergedCache = useRef<{
    options: ComboboxOption[];
    canonical: string;
    fallbackLabel: string | undefined;
    merged: ComboboxOption[];
  } | null>(null);

  const mergedOptions = useMemo(() => {
    if (!canonical) {
      appendMergedCache.current = null;
      return options;
    }
    if (valueSet.has(canonical)) {
      appendMergedCache.current = null;
      return options;
    }
    const label =
      fallbackLabel != null && fallbackLabel.trim().length > 0 ? fallbackLabel.trim() : canonical;
    const prev = appendMergedCache.current;
    if (
      prev &&
      prev.options === options &&
      prev.canonical === canonical &&
      prev.fallbackLabel === fallbackLabel
    ) {
      return prev.merged;
    }
    const merged = [...options, { value: canonical, label }];
    appendMergedCache.current = { options, canonical, fallbackLabel, merged };
    return merged;
  }, [options, valueSet, canonical, fallbackLabel]);

  return (
    <Combobox
      {...rest}
      options={mergedOptions}
      value={canonical}
      onValueChange={(v) => {
        onValueChange?.((v ?? '').trim());
      }}
    />
  );
}
