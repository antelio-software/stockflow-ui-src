import { HintTooltip } from '@acme/design-system';
import i18next, { exists, t } from 'i18next';

type HintNode = Record<string, unknown>;

const FIELD_KEYS = ['title', 'description', 'linkLabel', 'linkUrl'] as const;

const NS_HINT_KEY_PREFIXES: Record<string, string[]> = {
  apiLogs: ['apiLogs'],
  item: ['item', 'itemMap', 'searchForm'],
  arrival: ['arrivals', 'arrivalImport', 'searchForm'],
  order: ['order', 'orderImport', 'searchForm'],
  delivery: ['delivery', 'searchForm'],
  inventory: ['inventory', 'searchForm'],
  return: ['return', 'searchForm'],
  billing: ['billing'],
  setting: ['setting', 'integration', 'parseFile', 'import', 'searchForm'],
  dashboard: ['dashboard'],
  common: ['navigationMenu'],
};

const I18N_KEY_HINT_OVERRIDES: Record<string, string> = {
  'common:sideMenu.item.childMenuTitle': 'navigationMenu.items',
  'common:sideMenu.arrival.childMenuTitle': 'navigationMenu.arrivals',
  'common:sideMenu.order.childMenuTitle': 'navigationMenu.orders',
  'common:sideMenu.delivery.childMenuTitle': 'navigationMenu.deliveries',
  'common:sideMenu.inventory.childMenuTitle': 'navigationMenu.inventory',
  'common:sideMenu.billing.childMenuTitle': 'navigationMenu.billings',
  'common:sideMenu.setting.childMenuTitle': 'navigationMenu.settings',
  'common:sideMenu.return': 'navigationMenu.returns',
};

let titleToHintKeysCache: Map<string, string[]> | null = null;

const isRecord = (value: unknown): value is HintNode => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

const toKey = (hintKey: string, field: (typeof FIELD_KEYS)[number]) => {
  return `hint-tooltip:${hintKey}.${field}`;
};

const hasDescription = (hintKey: string) => exists(toKey(hintKey, 'description'));

const pickTranslation = (hintKey: string, field: (typeof FIELD_KEYS)[number]) => {
  const key = toKey(hintKey, field);
  return exists(key) ? t(key) : undefined;
};

const buildTitleToHintKeys = (): Map<string, string[]> => {
  if (titleToHintKeysCache) {
    return titleToHintKeysCache;
  }

  const titleMap = new Map<string, string[]>();
  const hintTooltipBundle = i18next.getResourceBundle('en', 'hint-tooltip') as HintNode | undefined;

  const walk = (node: HintNode, prefix: string) => {
    const hasTooltipField = FIELD_KEYS.some((field) =>
      Object.prototype.hasOwnProperty.call(node, field),
    );
    if (hasTooltipField) {
      const title = node.title;
      if (typeof title === 'string' && title.trim().length > 0) {
        const current = titleMap.get(title) ?? [];
        current.push(prefix);
        titleMap.set(title, current);
      }
    }

    for (const [key, value] of Object.entries(node)) {
      if (!isRecord(value)) {
        continue;
      }
      walk(value, prefix ? `${prefix}.${key}` : key);
    }
  };

  if (hintTooltipBundle) {
    walk(hintTooltipBundle, '');
  }

  titleToHintKeysCache = titleMap;
  return titleMap;
};

const tokenize = (value: string) => {
  return value
    .split(/[:._-]/g)
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
};

const scoreHintKey = (hintKey: string, i18nKey: string) => {
  const hint = hintKey.toLowerCase();
  const source = i18nKey.toLowerCase();
  let score = 0;

  if (source.includes('searchform') && hint.startsWith('searchform.')) {
    score += 50;
  }
  if (source.includes('apisettings') && hint.startsWith('integration')) {
    score += 30;
  }
  if (source.includes(':title') && hint.includes('pagetitle')) {
    score += 20;
  }

  const namespace = i18nKey.split(':')[0];
  const rootNamespace = namespace.split('.')[0];
  const preferredPrefixes = NS_HINT_KEY_PREFIXES[rootNamespace] ?? [];
  for (let i = 0; i < preferredPrefixes.length; i += 1) {
    if (hint.startsWith(preferredPrefixes[i].toLowerCase())) {
      score += (preferredPrefixes.length - i) * 10;
    }
  }

  const sourceTokens = new Set(tokenize(i18nKey));
  for (const token of tokenize(hintKey)) {
    if (sourceTokens.has(token)) {
      score += 2;
    }
  }

  return score;
};

const resolveHintKeyFromI18nKey = (i18nKey: string, text?: string) => {
  const override = I18N_KEY_HINT_OVERRIDES[i18nKey];
  if (override && hasDescription(override)) {
    return override;
  }

  const searchFormMatch = i18nKey.match(/:searchForm\.([^.]+)\.label$/);
  if (searchFormMatch) {
    const searchFormKey = `searchForm.${searchFormMatch[1]}`;
    if (hasDescription(searchFormKey)) {
      return searchFormKey;
    }
  }

  const resolvedText = (text ?? t(i18nKey)).trim();
  if (!resolvedText) {
    return null;
  }

  const candidates = buildTitleToHintKeys().get(resolvedText) ?? [];
  if (candidates.length === 0) {
    return null;
  }
  if (candidates.length === 1) {
    return hasDescription(candidates[0]) ? candidates[0] : null;
  }

  const sorted = [...candidates].sort((a, b) => {
    const diff = scoreHintKey(b, i18nKey) - scoreHintKey(a, i18nKey);
    if (diff !== 0) {
      return diff;
    }
    return a.localeCompare(b);
  });

  const best = sorted.find((candidate) => hasDescription(candidate));
  return best ?? null;
};

export interface HintTooltipByKeyProps {
  hintKey: string;
  className?: string;
  linkTarget?: string;
}

export const HintTooltipByKey = ({ hintKey, className, linkTarget }: HintTooltipByKeyProps) => {
  if (!hintKey || !hasDescription(hintKey)) {
    return null;
  }

  const title = pickTranslation(hintKey, 'title');
  const description = pickTranslation(hintKey, 'description');
  const linkLabel = pickTranslation(hintKey, 'linkLabel');
  const linkUrl = pickTranslation(hintKey, 'linkUrl');

  if (!description) {
    return null;
  }

  const normalizedLinkTarget =
    linkTarget === '_blank' || linkTarget === '_self' ? linkTarget : undefined;

  return (
    <span className={className}>
      <HintTooltip
        title={title}
        description={description}
        linkLabel={linkLabel}
        linkUrl={linkUrl}
        linkTarget={normalizedLinkTarget}
      />
    </span>
  );
};

export interface HintTooltipAutoProps {
  i18nKey: string;
  className?: string;
  linkTarget?: string;
  fallbackHintKey?: string;
  text?: string;
}

export const HintTooltipAuto = ({
  i18nKey,
  className,
  linkTarget,
  fallbackHintKey,
  text,
}: HintTooltipAutoProps) => {
  const resolvedHintKey =
    (fallbackHintKey && hasDescription(fallbackHintKey) ? fallbackHintKey : null) ??
    resolveHintKeyFromI18nKey(i18nKey, text);

  if (!resolvedHintKey) {
    return null;
  }

  return (
    <HintTooltipByKey hintKey={resolvedHintKey} className={className} linkTarget={linkTarget} />
  );
};
