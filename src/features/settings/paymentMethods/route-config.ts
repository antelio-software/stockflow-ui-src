import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import SettingsPaymentMethods from '../routes/paymentMethods';
import SettingsPaymentMethodsCreate from '../routes/paymentMethodsCreate';

export const paymentMethodsRoutesConfig = {
  settingsPaymentMethods: {
    path: PageDef[PageEnum.SETTINGS_PAYMENT_METHODS].path,
    component: SettingsPaymentMethods,
  },
  settingsPaymentMethodsCreate: {
    path: PageDef[PageEnum.SETTINGS_PAYMENT_METHODS_CREATE].path,
    component: SettingsPaymentMethodsCreate,
  },
};
