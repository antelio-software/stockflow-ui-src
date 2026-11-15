import type { TFunction } from 'i18next';
import * as yup from 'yup';

/**
 * Transform function for converting empty strings to undefined for number fields
 */
export const transformNumber = (_value: unknown, originalValue: unknown) => {
  if (originalValue === '' || originalValue === null || originalValue === undefined) {
    return undefined;
  }
  if (typeof originalValue === 'string') {
    const trimmed = originalValue.trim();
    if (trimmed === '') {
      return undefined;
    }
    const parsed = Number(trimmed);
    return Number.isNaN(parsed) ? undefined : parsed;
  }
  if (typeof originalValue === 'number') {
    return Number.isNaN(originalValue) ? undefined : originalValue;
  }
  return undefined;
};

/**
 * Creates an optional number schema with transformation
 */
export const optionalNumberSchema = () =>
  yup.number().transform(transformNumber).nullable().optional();

/**
 * Creates an optional string schema
 */
export const optionalStringSchema = () => yup.string().optional().default(undefined);

/**
 * Gets translated message or returns default if translation key not found
 */
export const getTranslatedOrDefault = (t: TFunction, key: string, defaultMessage: string) => {
  const translated = t(key);
  if (translated === key) {
    return defaultMessage;
  }
  return translated;
};

/**
 * Returns a translated required message
 */
export const requiredMessage = (t: TFunction, key: string) =>
  getTranslatedOrDefault(t, key, 'This field is required.');

/** Domestic postal code: 7 digits or XXX-XXXX format */
export const JP_POSTAL_CODE_PATTERN = /^(\d{7}|\d{3}-\d{4})$/;
