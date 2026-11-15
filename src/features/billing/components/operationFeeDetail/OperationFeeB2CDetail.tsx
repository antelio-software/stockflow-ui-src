import { Button, Card, DownloadIcon } from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import Loading from '../../../../shared/layout/components/Loading';
import type { OperationFeeB2CDetailDto, OperationFeeDetailDto } from '../../dtos/invoice-dto';
import { useOperationFeeB2CDetailQuery } from '../../hooks';
import OperationFeeDataTable from './OperationFeeDataTable';

export const OperationFeeB2CDetail: React.FC = () => {
  const { yearMonth } = useParams({ strict: false }) as { yearMonth: string };
  const navigate = useNavigate();

  const { data, isLoading, isError } = useOperationFeeB2CDetailQuery({ yearMonth });

  const convertOperationFeeDetail = (detail: OperationFeeB2CDetailDto): OperationFeeDetailDto => {
    return {
      yearMonth: detail.yearMonth,
      totalCount: detail.totalCount,
      totalQuantity: detail.totalQuantity,
      items: detail.items.map((item) => ({
        date: item.dateShip,
        shipmentNumber: item.shipID,
        deliveryMethod: item.transporterName,
        size: item.cartonSize.length > 0 ? item.cartonSize.join(', ') : null,
        quantity: item.qtyOrder,
        bundledQuantity: item.qtyInclude,
        billingUnitPrice: item.amtDelivFee + item.amtOperationFee,
        additionalFee: 0,
        bundledFee: item.amtIncludeFee,
        deliveryFee: item.amtDelivFee,
        operationFee: item.amtOperationFee,
        totalBillingAmount: item.amtCharge,
      })),
    };
  };

  const handleBack = () => {
    navigate({
      to: PageDef[PageEnum.BILLING_INVOICE_DETAIL].path,
      params: { yearMonth },
    });
  };

  if (isLoading) {
    return <Loading />;
  }

  if (isError || !data) {
    return (
      <Card className="p-6 mx-6 max-md:mx-0 max-md:p-4">
        <div className="text-red-600">{t('billing.fee-detail:error.loadFailed')}</div>
      </Card>
    );
  }

  const normalizedData = convertOperationFeeDetail(data);

  return (
    <Card className="p-6 mx-6 max-md:mx-0 max-md:p-4">
      {/* Summary */}
      <div className="mb-1 flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span>
            {data.totalCount} {t('billing.fee-detail:operationFee.itemsCount')}
          </span>
          <span>
            {t('billing.fee-detail:operationFee.totalQuantity')}{' '}
            {data.totalQuantity.toLocaleString()}{' '}
            {t('billing.fee-detail:operationFee.quantityUnit')}
          </span>
        </div>
        <Button variant="outline" className="flex items-center gap-2">
          <DownloadIcon className="h-4 w-4" />
          {t('billing.fee-detail:export')}
        </Button>
      </div>

      {/* Data Table */}
      <OperationFeeDataTable data={normalizedData.items} totalCount={normalizedData.totalCount} />

      {/* Back button - fixed at bottom */}
      <div className="sticky bottom-0 left-0 right-0 z-10 bg-white border-t border-gray-200 rounded-t-2xl -mx-6 px-6 py-4 mt-6 max-md:-mx-4 max-md:px-4 max-md:py-3">
        <Button variant="outline" onClick={handleBack} className="flex items-center gap-2">
          <span>&lt;</span>
          <span>{t('billing.fee-detail:back')}</span>
        </Button>
      </div>
    </Card>
  );
};

export default OperationFeeB2CDetail;
