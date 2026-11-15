import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import SettingsDeliveries from '../routes/deliveries';
import SettingsDeliveriesBulk from '../routes/deliveriesBulk';
import SettingsDeliveriesCreate from '../routes/deliveriesCreate';
import SettingsDeliveriesEdit from '../routes/deliveriesEdit';

export const deliveriesRoutesConfig = {
  settingsDeliveries: {
    path: PageDef[PageEnum.SETTINGS_DELIVERIES].path,
    component: SettingsDeliveries,
  },
  settingsDeliveriesCreate: {
    path: PageDef[PageEnum.SETTINGS_DELIVERIES_CREATE].path,
    component: SettingsDeliveriesCreate,
  },
  settingsDeliveriesEdit: {
    path: PageDef[PageEnum.SETTINGS_DELIVERIES_EDIT].path,
    component: SettingsDeliveriesEdit,
    parseParams: (params: Record<string, unknown>) => {
      const ecCustomerCode = params.ecCustomerCode;
      if (typeof ecCustomerCode !== 'string') {
        throw new Error('ecCustomerCode is required');
      }
      return { ecCustomerCode };
    },
    stringifyParams: ({ ecCustomerCode }: { ecCustomerCode: string }) => ({ ecCustomerCode }),
  },
  settingsDeliveriesBulk: {
    path: PageDef[PageEnum.SETTINGS_DELIVERIES_BULK].path,
    component: SettingsDeliveriesBulk,
  },
};
