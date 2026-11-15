export type ChangePasswordFormValues = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type ChangePasswordRequestDto = {
  oldPassword: string;
  newPassword: string;
};

export type ChangePasswordResponseDto = {
  message?: string;
};
