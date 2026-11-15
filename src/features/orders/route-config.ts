import * as yup from 'yup';
import { ORDER_STATE_CODE_FOR_SEARCH, ORDER_TRANSPORTER_CODE } from '../../shared/constants/const';
import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import OrderCreate from './routes/create';
import OrderImportCreate from './routes/import/create';
import OrderImportHistory from './routes/import/history';
import OrderImportResult from './routes/importResult';
import OrderIncludingCreate from './routes/including/create';
import OrdersIndex from './routes/index';
import OrderShippedDetail from './routes/shipped.$custShopCode.$orderNo';
import OrderShippedList from './routes/shippedList';
import OrderUpdate from './routes/update.$custShopCode.$orderNo';

const orderSearchValidation = (search: Record<string, unknown>) => {
  return yup
    .object({
      orderNo: yup.string().optional(),
      orderStateCode: yup
        .mixed<(typeof ORDER_STATE_CODE_FOR_SEARCH)[keyof typeof ORDER_STATE_CODE_FOR_SEARCH]>()
        .oneOf(Object.values(ORDER_STATE_CODE_FOR_SEARCH))
        .optional(),
      custShopCode: yup.string().optional(),
      mallId: yup.string().optional(),
      shippingName: yup.string().optional(),
      itemCode: yup.string().optional(),
      gtinCode: yup.string().optional(),
      paymentMethodCode: yup.string().optional(),
      transporterCode: yup
        .mixed<(typeof ORDER_TRANSPORTER_CODE)[keyof typeof ORDER_TRANSPORTER_CODE]>()
        .oneOf(Object.values(ORDER_TRANSPORTER_CODE))
        .optional(),
      dateOrderTo: yup.string().optional(),
      dateOrderFrom: yup.string().optional(),
      isOrderError: yup.string().optional(),
      limit: yup.string().optional(),
      offset: yup.string().optional(),
    })
    .validateSync(search);
};

const orderParamsValidation = (params: Record<string, unknown>) => ({
  custShopCode: yup.string().required().validateSync(params.custShopCode),
  orderNo: yup.string().required().validateSync(params.orderNo),
});

const orderImportResultParamsValidation = (params: Record<string, unknown>) => ({
  batchNo: yup.string().required().validateSync(params.batchNo),
});

const shippedOrderSearchValidation = (search: Record<string, unknown>) => {
  return yup
    .object({
      shipId: yup.string().optional(),
      transInvNo: yup.string().optional(),
      orderNo: yup.string().optional(),
      custShopCode: yup.string().optional(),
      mallOrderNo: yup.string().optional(),
      paymentMethodCode: yup.string().optional(),
      shippingName: yup.string().optional(),
      transporterCode: yup.string().optional(),
      itemNo: yup.string().optional(),
      gtinCode: yup.string().optional(),
      dateShipFrom: yup.string().optional(),
      dateShipTo: yup.string().optional(),
      limit: yup.string().optional(),
      offset: yup.string().optional(),
    })
    .validateSync(search);
};

export const orderRoutesConfig = {
  orders: {
    path: PageDef[PageEnum.ORDERS].path,
    component: OrdersIndex,
    validateSearch: orderSearchValidation,
  },
  orderCreate: {
    path: PageDef[PageEnum.ORDER_CREATE].path,
    component: OrderCreate,
  },
  orderUpdate: {
    path: PageDef[PageEnum.ORDER_UPDATE].path,
    component: OrderUpdate,
    parseParams: orderParamsValidation,
    stringifyParams: ({ custShopCode, orderNo }: { custShopCode: string; orderNo: string }) => ({
      custShopCode,
      orderNo,
    }),
  },
  orderImportCreate: {
    path: PageDef[PageEnum.ORDER_IMPORT_CREATE].path,
    component: OrderImportCreate,
  },
  orderImportHistory: {
    path: PageDef[PageEnum.ORDER_IMPORT_HISTORY].path,
    component: OrderImportHistory,
  },
  orderImportResult: {
    path: PageDef[PageEnum.ORDER_IMPORT_RESULT].path,
    component: OrderImportResult,
    parseParams: orderImportResultParamsValidation,
    stringifyParams: ({ batchNo }: { batchNo: string }) => ({ batchNo }),
  },
  orderIncludingCreate: {
    path: PageDef[PageEnum.ORDER_INCLUDING_CREATE].path,
    component: OrderIncludingCreate,
  },
  orderShippedList: {
    path: PageDef[PageEnum.ORDER_SHIPPED_LIST].path,
    component: OrderShippedList,
    validateSearch: shippedOrderSearchValidation,
  },
  orderShippedDetail: {
    path: PageDef[PageEnum.ORDER_SHIPPED_DETAIL].path,
    component: OrderShippedDetail,
    parseParams: orderParamsValidation,
    stringifyParams: ({ custShopCode, orderNo }: { custShopCode: string; orderNo: string }) => ({
      custShopCode,
      orderNo,
    }),
  },
};
