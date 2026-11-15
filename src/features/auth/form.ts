import type { TFunction } from 'i18next';
import * as yup from 'yup';

export type SigninFormType = {
  email: string;
  password: string;
};

export const signinFormSchema = (t: TFunction) => {
  return yup.object({
    email: yup
      .string()
      .email(t('auth.signin:form.email.validation.invalid'))
      .required(t('auth.signin:form.email.validation.required')),
    password: yup.string().required(t('auth.signin:form.password.validation.required')),
  });
};

export type SignupFormType = {
  companyName: string;
  companyCode: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export const signupFormSchema = (t: TFunction) => {
  return yup.object({
    companyName: yup
      .string()
      .min(3, t('auth.signup:form.companyName.validation.minLength'))
      .max(50, t('auth.signup:form.companyName.validation.maxLength'))
      .required(t('auth.signup:form.companyName.validation.required')),
    companyCode: yup
      .string()
      .min(4, t('auth.signup:form.companyCode.validation.minLength'))
      .required(t('auth.signup:form.companyCode.validation.required')),
    email: yup
      .string()
      .email(t('auth.signin:form.email.validation.invalid'))
      .required(t('auth.signin:form.email.validation.required')),
    password: yup
      .string()
      .min(6, t('auth.signup:form.password.validation.minLength'))
      .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/, t('auth.signup:form.password.validation.alphaNumeric'))
      .required(t('auth.signup:form.password.validation.required')),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password')], t('auth.signup:form.confirmPassword.validation.match'))
      .required(t('auth.signup:form.confirmPassword.validation.required')),
  });
};

export type ForgotPasswordFormType = {
  email: string;
};

export const forgotPasswordFormSchema = (t: TFunction) => {
  return yup.object({
    email: yup
      .string()
      .email(t('auth.forgot-password:form.email.validation.invalid'))
      .required(t('auth.forgot-password:form.email.validation.required')),
  });
};

export type ResetPasswordFormType = {
  password: string;
  confirmPassword: string;
};

export const resetPasswordFormSchema = (t: TFunction) => {
  return yup.object({
    password: yup
      .string()
      .min(6, t('auth.reset-password:form.password.validation.minLength'))
      .matches(
        /^(?=.*[A-Za-z])(?=.*\d).+$/,
        t('auth.reset-password:form.password.validation.alphaNumeric'),
      )
      .required(t('auth.reset-password:form.password.validation.required')),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password')], t('auth.reset-password:form.confirmPassword.validation.match'))
      .required(t('auth.reset-password:form.confirmPassword.validation.required')),
  });
};
