import * as yup from 'yup';
import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import ItemMapIndex from './routes';
import ItemMapCreate from './routes/create';
import ItemMapShopifyIndex from './routes/shopify';
import ItemMapShopifyV2Index from './routes/shopify-v2';
import ItemMapShopifyV2Create from './routes/shopify-v2/create';
import ItemMapShopifyCreate from './routes/shopify/create';
const itemMapSearchValidation = (search: Record<string, unknown>) => {
  return yup
    .object({
      custShopCode: yup.string().optional(),
      itemNo: yup.string().optional(),
      ecItemNo: yup.string().optional(),
      gtinCode: yup.string().optional(),
      offset: yup.string().optional(),
      limit: yup.string().optional(),
    })
    .validateSync(search);
};
export const itemMapRoutesConfig = {
  itemMapList: {
    path: PageDef[PageEnum.ITEM_MAP_LIST].path,
    component: ItemMapIndex,
    validateSearch: itemMapSearchValidation,
  },
  itemMapCreate: {
    path: PageDef[PageEnum.ITEM_MAP_CREATE].path,
    component: ItemMapCreate,
  },
  itemMapShopifyList: {
    path: PageDef[PageEnum.ITEM_MAP_LIST_SHOPIFY].path,
    component: ItemMapShopifyIndex,
    validateSearch: itemMapSearchValidation,
  },
  itemMapShopifyCreate: {
    path: PageDef[PageEnum.ITEM_MAP_CREATE_SHOPIFY].path,
    component: ItemMapShopifyCreate,
  },
  itemMapShopifyV2List: {
    path: PageDef[PageEnum.ITEM_MAP_LIST_SHOPIFY_V2].path,
    component: ItemMapShopifyV2Index,
    validateSearch: itemMapSearchValidation,
  },
  itemMapShopifyV2Create: {
    path: PageDef[PageEnum.ITEM_MAP_CREATE_SHOPIFY_V2].path,
    component: ItemMapShopifyV2Create,
  },
};
