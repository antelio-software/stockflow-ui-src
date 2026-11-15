import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import SettingsDeliveryTimes from '../routes/deliveryTimes';
import SettingsDeliveryTimesCreate from '../routes/deliveryTimesCreate';

export const deliveryTimesRoutesConfig = {
  settingsDeliveryTimes: {
    path: PageDef[PageEnum.SETTINGS_DELIVERY_TIMES].path,
    component: SettingsDeliveryTimes,
  },
  settingsDeliveryTimesCreate: {
    path: PageDef[PageEnum.SETTINGS_DELIVERY_TIMES_CREATE].path,
    component: SettingsDeliveryTimesCreate,
  },
};
