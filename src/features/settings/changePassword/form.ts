import type { TFunction } from 'i18next';
import * as yup from 'yup';
import type { ChangePasswordFormValues } from './dtos/dto';

export type ChangePasswordFormProps = {
  formId?: string;
};

export const defaultChangePasswordFormValues: ChangePasswordFormValues = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

export const changePasswordSchema = (tFunction: TFunction) => {
  return yup.object({
    currentPassword: yup
      .string()
      .required(tFunction('setting.change-password:form.currentPassword.validation.required')),
    newPassword: yup
      .string()
      .min(6, tFunction('setting.change-password:form.newPassword.validation.minLength'))
      .max(16, tFunction('setting.change-password:form.newPassword.validation.maxLength'))
      .matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, {
        message: tFunction('setting.change-password:form.newPassword.validation.composition'),
        excludeEmptyString: true,
      })
      .required(tFunction('setting.change-password:form.newPassword.validation.required')),
    confirmPassword: yup
      .string()
      .max(16, tFunction('setting.change-password:form.confirmPassword.validation.maxLength'))
      .oneOf(
        [yup.ref('newPassword')],
        tFunction('setting.change-password:form.confirmPassword.validation.match'),
      )
      .required(tFunction('setting.change-password:form.confirmPassword.validation.required')),
  });
};
