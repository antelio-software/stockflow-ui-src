import type { TFunction } from 'i18next';
import {
  DELIV_SLIP_ISSUE_METHOD_CODE,
  delivSlipIssueMethodCodeValues,
} from '../../constants/const';
import type { InternalGetDelivSlipIssueMethodResponseDto } from '../dto';

type DelivSlipIssueMethodOptionKey = 'electronic' | 'paper' | 'none';

const optionKeyByCode: Record<string, DelivSlipIssueMethodOptionKey> = {
  [DELIV_SLIP_ISSUE_METHOD_CODE.ELECTRONIC]: 'electronic',
  [DELIV_SLIP_ISSUE_METHOD_CODE.PAPER]: 'paper',
  [DELIV_SLIP_ISSUE_METHOD_CODE.NONE]: 'none',
};

const normalizeCode = (code?: string | null) => {
  if (!code) {
    return '';
  }
  return String(code).trim();
};

const toNormalizedMasterMethods = (
  methods: InternalGetDelivSlipIssueMethodResponseDto[],
): InternalGetDelivSlipIssueMethodResponseDto[] => {
  const normalized = methods
    .map((method) => ({
      ...method,
      code: normalizeCode(method.code),
    }))
    .filter((method) => method.code.length > 0);

  if (normalized.length === 0) {
    return delivSlipIssueMethodCodeValues.map((code) => ({ code, name: code }));
  }

  const uniqueMethods: InternalGetDelivSlipIssueMethodResponseDto[] = [];
  const codeSet = new Set<string>();
  for (const method of normalized) {
    if (!codeSet.has(method.code)) {
      uniqueMethods.push(method);
      codeSet.add(method.code);
    }
  }
  return uniqueMethods;
};

export const getDelivSlipIssueMethodOptionKey = (
  code?: string | null,
): DelivSlipIssueMethodOptionKey | undefined => {
  const normalizedCode = normalizeCode(code);
  if (!normalizedCode) {
    return undefined;
  }
  return optionKeyByCode[normalizedCode];
};

export const getDelivSlipIssueMethodAllowedCodes = (
  methods: InternalGetDelivSlipIssueMethodResponseDto[],
): string[] => {
  return toNormalizedMasterMethods(methods).map((method) => method.code);
};

export const isValidDelivSlipIssueMethodCode = (
  code: string | undefined | null,
  methods: InternalGetDelivSlipIssueMethodResponseDto[],
): boolean => {
  const normalizedCode = normalizeCode(code);
  if (!normalizedCode) {
    return false;
  }
  const codeSet = new Set(getDelivSlipIssueMethodAllowedCodes(methods));
  return codeSet.has(normalizedCode);
};

export const normalizeDelivSlipIssueMethodCode = (
  code: string | undefined | null,
  methods: InternalGetDelivSlipIssueMethodResponseDto[],
): string | undefined => {
  const normalizedCode = normalizeCode(code);
  if (!normalizedCode) {
    return undefined;
  }
  return isValidDelivSlipIssueMethodCode(normalizedCode, methods) ? normalizedCode : undefined;
};

export interface DelivSlipIssueMethodOption {
  code: string;
  label: string;
}

export const toDelivSlipIssueMethodOptions = ({
  methods,
  t,
  translationPrefix,
}: {
  methods: InternalGetDelivSlipIssueMethodResponseDto[];
  t: TFunction;
  translationPrefix: string;
}): DelivSlipIssueMethodOption[] => {
  return toNormalizedMasterMethods(methods).map((method) => {
    const optionKey = getDelivSlipIssueMethodOptionKey(method.code);
    const label = optionKey
      ? t(`${translationPrefix}.options.${optionKey}`)
      : (method.name ?? method.code);

    return {
      code: method.code,
      label,
    };
  });
};
