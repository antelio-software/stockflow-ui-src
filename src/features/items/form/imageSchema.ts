import type { TFunction } from 'i18next';
import { createImageUrlValidator, createImageValidator } from './helpers';

/**
 * Image-related schema (both file upload and URL)
 */
export const createImageSchema = (t: TFunction) => {
  return {
    itemImage: createImageValidator(t),
    salesPageURL: createImageUrlValidator(t),
  };
};

/**
 * Image-related schema for update (same as create)
 */
export const updateImageSchema = (t: TFunction) => {
  return {
    itemImage: createImageValidator(t),
    salesPageURL: createImageUrlValidator(t),
  };
};
