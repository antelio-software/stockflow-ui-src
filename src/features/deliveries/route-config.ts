import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import DeliveryCreate from './routes/create';
import DeliveryImportCreate from './routes/import/create';
import DeliveriesIndex from './routes/index';
import DeliveryInstructionDetail from './routes/update.$custShopCode.$orderNo';

export const deliveryRoutesConfig = {
  deliveries: {
    path: PageDef[PageEnum.DELIVERIES].path,
    component: DeliveriesIndex,
  },
  deliveryCreate: {
    path: PageDef[PageEnum.DELIVERY_CREATE].path,
    component: DeliveryCreate,
  },
  deliveryUpdate: {
    path: PageDef[PageEnum.DELIVERY_UPDATE].path,
    component: DeliveryInstructionDetail,
  },
  deliveryImportCreate: {
    path: PageDef[PageEnum.DELIVERY_IMPORT_CREATE].path,
    component: DeliveryImportCreate,
  },
};
