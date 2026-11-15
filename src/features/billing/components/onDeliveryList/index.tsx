import { toast } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useCallback } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { useAuthStore } from '../../../auth/store';
import { useDownloadCodInvoice } from '../../hooks';
import OnDeliveryListDataTable from './OnDeliveryListDataTable';

export const OnDeliveryList: React.FC = () => {
  const navigate = useNavigate();
  const downloadCodInvoiceMutation = useDownloadCodInvoice();
  const companyCode = useAuthStore((state) => state.companyCode);
  const companyName = useAuthStore((state) => state.companyName);

  const handleClickDetail = (yearMonth: string) => {
    navigate({
      to: PageDef[PageEnum.BILLING_ON_DELIVERY_DETAIL].path,
      params: { yearMonth },
    });
  };

  const handleDownload = useCallback(
    (yearMonth: string) => {
      toast.info(t('billing.on-delivery:toast.downloading'));
      downloadCodInvoiceMutation.mutate({
        yearMonth,
        companyCode: companyCode ?? '',
        companyName: companyName ?? '',
      });
    },
    [downloadCodInvoiceMutation, companyCode, companyName],
  );

  return (
    <div className="shadow-none border-none mx-6 max-md:mx-0">
      <div className="bg-white rounded-2xl shadow-none border-none">
        <div className="p-6 max-md:p-4">
          <OnDeliveryListDataTable onClickDetail={handleClickDetail} onDownload={handleDownload} />
        </div>
      </div>
    </div>
  );
};
