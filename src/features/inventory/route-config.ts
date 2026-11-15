import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import InventoryIndex from './routes/index';
import inventorySpecificTime from './routes/specificTime';

export const inventoryRoutesConfig = {
  inventory: {
    path: PageDef[PageEnum.INVENTORY].path,
    component: InventoryIndex,
  },
  inventorySpecificTime: {
    path: PageDef[PageEnum.INVENTORY_SPECIFIC_TIME].path,
    component: inventorySpecificTime,
  },
};
