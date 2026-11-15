import { toast } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useCallback } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { useAuthStore } from '../../../auth/store';
import { useDownloadInvoice } from '../../hooks';
import InvoiceListDataTable from './InvoiceListDataTable';

export const InvoiceList: React.FC = () => {
  const navigate = useNavigate();
  const { mutate: downloadInvoice } = useDownloadInvoice();
  const companyCode = useAuthStore((state) => state.companyCode);
  const companyName = useAuthStore((state) => state.companyName);

  const handleClickInvoiceNumber = (yearMonth: string) => {
    navigate({
      to: PageDef[PageEnum.BILLING_INVOICE_DETAIL].path,
      params: { yearMonth },
    });
  };

  const handleClickDetail = (yearMonth: string) => {
    navigate({
      to: PageDef[PageEnum.BILLING_INVOICE_DETAIL].path,
      params: { yearMonth },
    });
  };

  const handleDownload = useCallback(
    (yearMonth: string, invoiceNumber: string) => {
      toast.info(t('billing.list:toast.downloading'));
      downloadInvoice({
        yearMonth,
        companyCode: companyCode ?? '',
        companyName: companyName ?? '',
        invoiceNumber,
      });
    },
    [downloadInvoice, companyCode, companyName],
  );

  return (
    <div className="shadow-none border-none mx-6 max-md:mx-0">
      <div className="bg-white rounded-2xl shadow-none border-none">
        <div className="p-6 max-md:p-4">
          <InvoiceListDataTable
            onClickInvoiceNumber={handleClickInvoiceNumber}
            onClickDetail={handleClickDetail}
            onClickDownload={handleDownload}
          />
        </div>
      </div>
    </div>
  );
};
