import { redirect } from '@tanstack/react-router';
import * as yup from 'yup';
import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import { ALLIANCE_NO_BILLING_ACCESS_DENIED } from '../../shared/constants/ui';
import { useAuthStore } from '../auth/store';
import BillingsIndex from './routes/index';
import InvoiceDetailPage from './routes/invoice.$yearMonth';
import InboundFeeDetailPage from './routes/invoice.$yearMonth.inbound-fee';
import OperationFeeB2BDetailPage from './routes/invoice.$yearMonth.operation-fee-b2b';
import OperationFeeB2CDetailPage from './routes/invoice.$yearMonth.operation-fee-b2c';
import OptionFeeDetailPage from './routes/invoice.$yearMonth.option-fee';
import OtherFeeDetailPage from './routes/invoice.$yearMonth.other-fee';
import ReturnFeeDetailPage from './routes/invoice.$yearMonth.return-fee';
import StorageFeeDetailPage from './routes/invoice.$yearMonth.storage-fee';
import BillingOnDelivery from './routes/onDelivery';
import OnDeliveryDetailPage from './routes/onDelivery.$yearMonth';

const yearMonthParamsValidation = (params: Record<string, unknown>) => ({
  yearMonth: yup.string().required().validateSync(params.yearMonth),
});

const billingBeforeLoad = async () => {
  const { allianceNo } = useAuthStore.getState();
  if (allianceNo === ALLIANCE_NO_BILLING_ACCESS_DENIED) {
    throw redirect({
      to: PageDef[PageEnum.DASHBOARD].path,
    });
  }
  return {};
};

export const billingRoutesConfig = {
  billings: {
    path: PageDef[PageEnum.BILLINGS].path,
    component: BillingsIndex,
    beforeLoad: billingBeforeLoad,
  },
  billingOnDelivery: {
    path: PageDef[PageEnum.BILLING_ON_DELIVERY].path,
    component: BillingOnDelivery,
    beforeLoad: billingBeforeLoad,
  },
  billingOnDeliveryDetail: {
    path: PageDef[PageEnum.BILLING_ON_DELIVERY_DETAIL].path,
    component: OnDeliveryDetailPage,
    beforeLoad: billingBeforeLoad,
    parseParams: yearMonthParamsValidation,
    stringifyParams: ({ yearMonth }: { yearMonth: string }) => ({ yearMonth }),
  },
  billingInvoiceDetail: {
    path: PageDef[PageEnum.BILLING_INVOICE_DETAIL].path,
    component: InvoiceDetailPage,
    beforeLoad: billingBeforeLoad,
    parseParams: yearMonthParamsValidation,
    stringifyParams: ({ yearMonth }: { yearMonth: string }) => ({ yearMonth }),
  },
  billingOperationFeeB2CDetail: {
    path: PageDef[PageEnum.BILLING_OPERATION_FEE_B2C_DETAIL].path,
    component: OperationFeeB2CDetailPage,
    beforeLoad: billingBeforeLoad,
    parseParams: yearMonthParamsValidation,
    stringifyParams: ({ yearMonth }: { yearMonth: string }) => ({ yearMonth }),
  },
  billingOperationFeeB2BDetail: {
    path: PageDef[PageEnum.BILLING_OPERATION_FEE_B2B_DETAIL].path,
    component: OperationFeeB2BDetailPage,
    beforeLoad: billingBeforeLoad,
    parseParams: yearMonthParamsValidation,
    stringifyParams: ({ yearMonth }: { yearMonth: string }) => ({ yearMonth }),
  },
  billingStorageFeeDetail: {
    path: PageDef[PageEnum.BILLING_STORAGE_FEE_DETAIL].path,
    component: StorageFeeDetailPage,
    beforeLoad: billingBeforeLoad,
    parseParams: yearMonthParamsValidation,
    stringifyParams: ({ yearMonth }: { yearMonth: string }) => ({ yearMonth }),
  },
  billingInboundFeeDetail: {
    path: PageDef[PageEnum.BILLING_INBOUND_FEE_DETAIL].path,
    component: InboundFeeDetailPage,
    beforeLoad: billingBeforeLoad,
    parseParams: yearMonthParamsValidation,
    stringifyParams: ({ yearMonth }: { yearMonth: string }) => ({ yearMonth }),
  },
  billingOptionFeeDetail: {
    path: PageDef[PageEnum.BILLING_OPTION_FEE_DETAIL].path,
    component: OptionFeeDetailPage,
    beforeLoad: billingBeforeLoad,
    parseParams: yearMonthParamsValidation,
    stringifyParams: ({ yearMonth }: { yearMonth: string }) => ({ yearMonth }),
  },
  billingReturnFeeDetail: {
    path: PageDef[PageEnum.BILLING_RETURN_FEE_DETAIL].path,
    component: ReturnFeeDetailPage,
    beforeLoad: billingBeforeLoad,
    parseParams: yearMonthParamsValidation,
    stringifyParams: ({ yearMonth }: { yearMonth: string }) => ({ yearMonth }),
  },
  billingOtherFeeDetail: {
    path: PageDef[PageEnum.BILLING_OTHER_FEE_DETAIL].path,
    component: OtherFeeDetailPage,
    beforeLoad: billingBeforeLoad,
    parseParams: yearMonthParamsValidation,
    stringifyParams: ({ yearMonth }: { yearMonth: string }) => ({ yearMonth }),
  },
};
