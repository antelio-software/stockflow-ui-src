import * as yup from 'yup';
import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import ArrivalsCreate from './routes/create';
import ArrivalsHistory from './routes/history';
import ArrivalsHistoryDetail from './routes/historyDetail';
import ArrivalsImportCreate from './routes/importCreate';
import ArrivalsPlan from './routes/plan';
import ArrivalsPlanUpdate from './routes/planUpdate';

const arrivalPlanUpdateParamsValidation = (params: Record<string, unknown>) => ({
  itemPONo: yup.string().required().validateSync(params.itemPONo),
});

const arrivalHistoryDetailParamsValidation = (params: Record<string, unknown>) => ({
  itemPONo: yup.string().required().validateSync(params.itemPONo),
});

export const arrivalRoutesConfig = {
  arrivalsPlan: {
    path: PageDef[PageEnum.ARRIVALS_PLAN].path,
    component: ArrivalsPlan,
  },
  arrivalsPlanUpdate: {
    path: PageDef[PageEnum.ARRIVALS_PLAN_UPDATE].path,
    component: ArrivalsPlanUpdate,
    parseParams: arrivalPlanUpdateParamsValidation,
    stringifyParams: ({ itemPONo }: { itemPONo: string }) => ({ itemPONo }),
  },
  arrivalsHistory: {
    path: PageDef[PageEnum.ARRIVALS_HISTORY].path,
    component: ArrivalsHistory,
  },
  arrivalsHistoryDetail: {
    path: PageDef[PageEnum.ARRIVALS_HISTORY_DETAIL].path,
    component: ArrivalsHistoryDetail,
    parseParams: arrivalHistoryDetailParamsValidation,
    stringifyParams: ({ itemPONo }: { itemPONo: string }) => ({ itemPONo }),
  },
  arrivalsCreate: {
    path: PageDef[PageEnum.ARRIVALS_CREATE].path,
    component: ArrivalsCreate,
  },
  arrivalsImportCreate: {
    path: PageDef[PageEnum.ARRIVALS_IMPORT_CREATE].path,
    component: ArrivalsImportCreate,
  },
};
