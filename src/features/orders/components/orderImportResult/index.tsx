import {
  Badge,
  Button,
  CancelCircleFilledIcon,
  CheckCircleFilledIcon,
  InlineNotification,
  Input,
  Label,
  NavigatePreviousIcon,
  Separator,
} from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import { useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { FeatureCard, FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../shared/layout/components/Loading';
import { getECMallBadge } from '../../../../shared/parts/ECMallBadge';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { EcOrderBatchStatus } from '../../dtos/ec-order-dto';
import { useOrderImportResultQuery } from '../../hooks';

const STATUS_COLOR_CLASS: Record<EcOrderBatchStatus, string> = {
  success: 'bg-emerald-500',
  failure: 'bg-red-500',
  processing: 'bg-yellow-400',
} as const;

const getStatusLabel = (status: EcOrderBatchStatus) => {
  switch (status) {
    case 'success':
      return t('order.import-result:status.success');
    case 'failure':
      return t('order.import-result:status.failure');
    case 'processing':
      return t('order.import-result:status.processing');
    default:
      return status;
  }
};

export const OrderImportResult = () => {
  const navigate = useNavigate();
  // @ts-ignore - see context
  const { batchNo } = useParams({ from: PageDef[PageEnum.ORDER_IMPORT_RESULT].path });

  const { data, isLoading, isError } = useOrderImportResultQuery(batchNo);

  const errors = useMemo(() => data?.importErrors ?? [], [data?.importErrors]);

  if (isLoading) {
    return <Loading />;
  }

  if (isError || !data) {
    return (
      <div className="p-6 max-md:p-4">
        <InlineNotification
          variant="warning"
          title={t('order.import-result:errors.title')}
          message={t('order.import-result:errors.fetchFailed')}
        />
        <div className="mt-6">
          <Button
            variant="outline"
            onClick={() => navigate({ to: PageDef[PageEnum.ORDER_IMPORT_HISTORY].path })}
          >
            {t('order.import-result:actions.back')}
          </Button>
        </div>
      </div>
    );
  }

  const statusLabel = getStatusLabel(data.status);
  const handleNavigateToSettings = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_IMPORT].path });
  };

  return (
    <FeatureCard tone="bordered" className="max-md:mx-0">
      <div className="p-6 max-md:p-4">
        <div className="grid gap-6 md:grid-cols-8">
          <div className="md:col-span-2">
            <Label htmlFor="batchNo" className="text-base font-medium text-gray-700">
              <span className="inline-flex items-center gap-1">
                {t('order.import-result:summary.batchNo')}
                <HintTooltipAuto i18nKey="order.import-result:summary.batchNo" />
              </span>
            </Label>
            <Input id="batchNo" value={data.batchNo} readOnly className="bg-gray-50" />
          </div>
          <div className="md:col-span-2">
            <Label className="text-base font-medium text-gray-700">
              <span className="inline-flex items-center gap-1">
                {t('order.import-result:summary.status')}
                <HintTooltipAuto i18nKey="order.import-result:summary.status" />
              </span>
            </Label>
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  STATUS_COLOR_CLASS[data.status] ?? 'bg-gray-300'
                }`}
              />
              <span className="text-sm text-gray-900">{statusLabel}</span>
            </div>
          </div>
          <div className="md:col-span-8">
            <Label className="text-base font-medium text-gray-700">
              <span className="inline-flex items-center gap-1">
                {t('order.import-result:summary.shop')}
                <HintTooltipAuto i18nKey="order.import-result:summary.shop" />
              </span>
            </Label>
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
              {data.ecSiteCode && getECMallBadge(data.ecSiteCode)}
              <span className="text-sm text-gray-900">{data.custShopName || '-'}</span>
            </div>
          </div>
          <div className="md:col-span-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <div className="min-w-0">
              <Label className="text-base font-medium text-gray-700">
                <span className="inline-flex items-center gap-1">
                  {t('order.import-result:summary.format')}
                  <HintTooltipAuto i18nKey="order.import-result:summary.format" />
                </span>
              </Label>
              <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900">
                {data.importFormatName || '-'}
              </div>
            </div>
            <div className="flex items-end max-md:items-stretch max-md:w-full">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleNavigateToSettings}
                className="max-md:w-full"
              >
                {t('order.import-create:form.toImportSttings')}
              </Button>
            </div>
          </div>
          <div className="md:col-span-8">
            <Label className="text-base font-medium text-gray-700">
              <span className="inline-flex items-center gap-1">
                {t('order.import-result:summary.file')}
                <HintTooltipAuto i18nKey="order.import-result:summary.file" />
              </span>
            </Label>
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900">
              {data.importFileName || '-'}
            </div>
          </div>
          <div className="md:col-span-8 my-4">
            <Separator />
          </div>
        </div>
      </div>
      <div className="px-6 pb-8 max-md:px-4 max-md:pb-6">
        {data.status === 'success' ? (
          <h3 className="font-semibold">
            {t('order.import-result:success.title')}
            <Badge
              variant="default"
              className="ml-2 px-3 py-1.5 text-sm border-none rounded-full bg-emerald-500 text-white"
            >
              {data.orderCount || 0}
            </Badge>
          </h3>
        ) : (
          <h3 className="font-semibold">
            {t('order.import-result:errors.title')}
            <Badge
              variant="default"
              className="ml-2 px-3 py-1.5 text-sm border-none rounded-full bg-red-500 text-white"
            >
              {errors.length}
            </Badge>
          </h3>
        )}

        {data.status === 'failure' && (
          <div className="mt-1 text-sm text-gray-500">
            {t('order.import-create:result.error.description')}
          </div>
        )}

        <div className="mt-2 rounded-xl bg-gray-50 p-6">
          {data.status === 'success' && (
            <div className="mt-6 flex flex-col items-center justify-center rounded-lg px-6 py-12 text-center">
              <CheckCircleFilledIcon className="h-14 w-14 text-emerald-500" />
              <p className="mt-4">
                {t('order.import-create:result.success.description', {
                  count: data.orderCount || 0,
                })}
              </p>
              <Button
                className="mt-6"
                variant="outline"
                type="button"
                onClick={() => navigate({ to: PageDef[PageEnum.ORDER_IMPORT_HISTORY].path })}
              >
                {t('order.import-create:result.success.button')}
              </Button>
            </div>
          )}

          {/* {status === 'error' && errorDetails.length > 0 && ( */}
          {errors.length > 0 && (
            <div className="grid grid-cols-12 text-sm gap-4 rounded-t-lg px-2">
              <div className="col-span-1">
                {t('item.import-create:result.error.header.rowNumber')}
              </div>
              <div className="col-span-11">
                {t('item.import-create:result.error.header.message')}
              </div>
              <div className="col-span-12">
                {errors.map((error, index) => (
                  <div
                    key={`${error.rowNo ?? 'unknown'}-${index}`}
                    className="rounded-lg border border-red-200 bg-red-50 grid grid-cols-12 p-3 mb-2"
                  >
                    <div className="text-sm font-semibold text-red-800 col-span-1">
                      {t('item.import-create:result.error.rowLabel', {
                        rowNumber: error.rowNo ?? '-',
                      })}
                    </div>
                    <div className="flex text-sm font-semibold text-red-800 col-span-11">
                      {error.errorMessage}
                      <div className="flex flex-1 justify-end">
                        <CancelCircleFilledIcon
                          className="h-5 w-5 bg-red-50 text-red-300"
                          aria-hidden
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <FeatureCardFooter>
        <Button
          variant="outline"
          type="button"
          onClick={() => navigate({ to: PageDef[PageEnum.ORDER_IMPORT_HISTORY].path })}
        >
          <NavigatePreviousIcon className="text-gray-500" />
          {t('order.import-result:actions.back')}
        </Button>
      </FeatureCardFooter>
    </FeatureCard>
  );
};
