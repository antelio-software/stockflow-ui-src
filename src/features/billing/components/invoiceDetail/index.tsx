import { Button, Card } from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { FEE_TYPE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import Loading from '../../../../shared/layout/components/Loading';
import { useInvoiceDetailQuery } from '../../hooks';
import { InvoiceFeeCard } from './InvoiceFeeCard';
import { InvoiceHeader } from './InvoiceHeader';

export const InvoiceDetail: React.FC = () => {
  const { yearMonth } = useParams({ strict: false }) as { yearMonth: string };
  const navigate = useNavigate();

  const { data: invoiceDetail, isLoading, isError } = useInvoiceDetailQuery({ yearMonth });

  const handleBackToList = () => {
    navigate({
      to: PageDef[PageEnum.BILLINGS].path,
    });
  };

  if (isLoading) {
    return <Loading />;
  }

  if (isError || !invoiceDetail) {
    return (
      <Card className="mx-6 p-6 max-md:mx-0 max-md:p-4">
        <div className="text-red-600">{t('billing.invoice-detail:error.loadFailed')}</div>
      </Card>
    );
  }

  // Separate fees into large cards (operation fees and other fee) and small cards
  // Maintain the order from API response
  const operationFees = invoiceDetail.fees.filter(
    (fee) =>
      fee.feeType === FEE_TYPE.OPERATION_FEE_TOC || fee.feeType === FEE_TYPE.OPERATION_FEE_TOB,
  );
  const otherFees = invoiceDetail.fees.filter(
    (fee) =>
      fee.feeType !== FEE_TYPE.OPERATION_FEE_TOC &&
      fee.feeType !== FEE_TYPE.OPERATION_FEE_TOB &&
      fee.feeType !== FEE_TYPE.OTHER_FEE,
  );
  const otherFee = invoiceDetail.fees.find((fee) => fee.feeType === FEE_TYPE.OTHER_FEE);

  return (
    <div className="mx-6 space-y-4 pb-8 max-md:mx-0">
      <InvoiceHeader
        invoiceMonth={invoiceDetail.invoiceMonth}
        statusCode={invoiceDetail.statusCode}
      />

      {/* Large cards for operation fees */}
      {operationFees.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {operationFees.map((fee) => (
            <InvoiceFeeCard key={fee.feeType} fee={fee} yearMonth={yearMonth} />
          ))}
        </div>
      )}

      {/* Small cards for other fees */}
      {otherFees.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          {otherFees.map((fee) => (
            <InvoiceFeeCard key={fee.feeType} fee={fee} yearMonth={yearMonth} />
          ))}
        </div>
      )}

      {/* Large card for other fee */}
      {otherFee && (
        <div className="grid grid-cols-1 gap-4">
          <InvoiceFeeCard fee={otherFee} yearMonth={yearMonth} />
        </div>
      )}

      <div className="fixed bottom-0 left-4 right-4 z-10 md:left-20">
        <div className="mx-auto max-w-[1920px] px-0 md:px-6">
          <div className="rounded-t-2xl border-t border-gray-200 bg-white px-6 py-4 max-md:px-4 max-md:py-3">
            <Button
              variant="outline"
              onClick={handleBackToList}
              className="flex items-center gap-2"
            >
              <span>&lt;</span>
              <span>{t('billing.invoice-detail:backToList')}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetail;
