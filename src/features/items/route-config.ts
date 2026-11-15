import * as yup from 'yup';
import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import ItemCreate from './routes/create';
import ItemImportCreate from './routes/import/create';
import ItemImportUpdate from './routes/import/update';
import ItemsIndex from './routes/index';
import ItemUpdate from './routes/update';

const itemSearchValidation = (search: Record<string, unknown>) => {
  return yup
    .object({
      itemNo: yup.string().optional(),
      gtinCode: yup.string().optional(),
      itemName: yup.string().optional(),
      supplierCode: yup.string().optional(),
      itemTypeCode: yup.string().optional(),
      setItemFlag: yup.string().optional(),
      limit: yup.string().optional(),
      offset: yup.string().optional(),
    })
    .validateSync(search);
};

const itemParamsValidation = (params: Record<string, unknown>) => ({
  itemNo: yup.string().required().validateSync(params.itemNo),
});

export const itemRoutesConfig = {
  items: {
    path: PageDef[PageEnum.ITEMS].path,
    component: ItemsIndex,
    validateSearch: itemSearchValidation,
  },
  itemCreate: {
    path: PageDef[PageEnum.ITEM_CREATE].path,
    component: ItemCreate,
  },
  itemImportCreate: {
    path: PageDef[PageEnum.ITEM_IMPORT_CREATE].path,
    component: ItemImportCreate,
  },
  itemImportUpdate: {
    path: PageDef[PageEnum.ITEM_IMPORT_UPDATE].path,
    component: ItemImportUpdate,
  },
  itemUpdate: {
    path: '/items/update/$itemNo', // TODO PageDef[PageEnum.ITEM_UPDATE].path,
    component: ItemUpdate,
    parseParams: itemParamsValidation,
    stringifyParams: ({ itemNo }: { itemNo: string }) => ({ itemNo }),
  },
};
