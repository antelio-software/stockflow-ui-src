import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import SettingsDeliveryMethods from '../routes/deliveryMethods';
import SettingsDeliveryMethodsCreate from '../routes/deliveryMethodsCreate';

export const deliveryMethodsRoutesConfig = {
  settingsDeliveryMethods: {
    path: PageDef[PageEnum.SETTINGS_DELIVERY_METHODS].path,
    component: SettingsDeliveryMethods,
  },
  settingsDeliveryMethodsCreate: {
    path: PageDef[PageEnum.SETTINGS_DELIVERY_METHODS_CREATE].path,
    component: SettingsDeliveryMethodsCreate,
  },
};
