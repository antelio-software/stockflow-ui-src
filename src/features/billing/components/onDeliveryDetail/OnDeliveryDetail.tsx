import { Button, Card, DownloadIcon } from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { useCodDetailQuery, useExportCodDetail } from '../../hooks';
import OnDeliveryDetailDataTable from './OnDeliveryDetailDataTable';

export const OnDeliveryDetail: React.FC = () => {
  const { yearMonth } = useParams({ strict: false }) as { yearMonth: string };
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = usePageHistoryState();

  const apiParams = {
    yearMonth,
    offset: (currentPage - 1) * DEFAULT_LIMIT,
    limit: DEFAULT_LIMIT,
  };

  const { data, isLoading, isError } = useCodDetailQuery(apiParams);
  const exportCodDetailMutation = useExportCodDetail();

  const handleExport = () => {
    exportCodDetailMutation.mutate(yearMonth);
  };

  const handleBack = () => {
    navigate({
      to: PageDef[PageEnum.BILLING_ON_DELIVERY].path,
    });
  };

  if (isLoading) {
    return <Loading />;
  }

  if (isError || !data) {
    return (
      <Card className="p-6 mx-6 max-md:mx-0 max-md:p-4">
        <div className="text-red-600">{t('billing.on-delivery-detail:error.loadFailed')}</div>
      </Card>
    );
  }

  return (
    <Card className="p-6 mx-6 max-md:mx-0 max-md:p-4">
      {/* Summary */}
      <div className="mb-3 md:mb-1 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span>
            {data.totalCount.toLocaleString()} {t('billing.on-delivery-detail:itemsCount')}
          </span>
        </div>
        <Button
          variant="outline"
          onClick={handleExport}
          disabled={exportCodDetailMutation.isPending}
          className="w-full md:w-auto flex items-center justify-center md:justify-start gap-2"
        >
          <DownloadIcon className="h-4 w-4" />
          {t('billing.on-delivery-detail:export')}
        </Button>
      </div>

      {/* Data Table */}
      <OnDeliveryDetailDataTable
        data={data.items}
        totalCount={data.totalCount}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />

      {/* Back button - fixed at bottom */}
      <div className="sticky bottom-0 left-0 right-0 z-10 bg-white border-t border-gray-200 rounded-t-2xl -mx-6 px-6 py-4 mt-6 max-md:-mx-4 max-md:px-4 max-md:py-3">
        <Button variant="outline" onClick={handleBack} className="flex items-center gap-2">
          <span>&lt;</span>
          <span>{t('billing.on-delivery-detail:back')}</span>
        </Button>
      </div>
    </Card>
  );
};

export default OnDeliveryDetail;
