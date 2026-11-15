import type { TFunction } from 'i18next';
import * as yup from 'yup';

/**
 * Validates image file: size, extension, and MIME type
 */
export const createImageValidator = (t: TFunction) => {
  return yup
    .mixed<File>()
    .test(
      'fileSize',
      t('item.create:form.itemImageSection.itemImage.validation.maxSize'),
      (value) => {
        if (!value) return true; // optional
        return value instanceof File && value.size <= 4 * 1024 * 1024;
      },
    )
    .test(
      'fileExtension',
      t('item.create:form.itemImageSection.itemImage.validation.fileExtension'),
      (value) => {
        if (!value) return true; // optional
        if (!(value instanceof File)) return false;
        const allowed = ['jpg', 'jpeg', 'png'];
        const ext = value.name.split('.').pop()?.toLowerCase();
        return !!ext && allowed.includes(ext);
      },
    )
    .test(
      'fileType',
      t('item.create:form.itemImageSection.itemImage.validation.fileType'),
      (value) => {
        if (!value) return true;
        if (!(value instanceof File)) return false;
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        return allowedTypes.includes(value.type);
      },
    )
    .nullable()
    .optional();
};

/**
 * Validates image URL: max length, URL format, and file extension
 */
export const createImageUrlValidator = (t: TFunction) => {
  return yup
    .string()
    .max(1000, t('item.create:form.itemImageSection.salesPageURL.validation.maxLength'))
    .url(t('item.create:form.itemImageSection.salesPageURL.validation.invalid'))
    .test(
      'fileExtension',
      t('item.create:form.itemImageSection.salesPageURL.validation.fileExtension'),
      (value) => {
        if (!value) return true; // optional
        const allowed = ['jpg', 'jpeg', 'png'];
        const ext = value.split('.').pop()?.toLowerCase().split('?')[0].split('#')[0];
        return !!ext && allowed.includes(ext);
      },
    )
    .optional();
};
