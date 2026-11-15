import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DownloadIcon,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { FEE_TYPE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import type { FeeType, InvoiceFeeDto } from '../../dtos/invoice-dto';
import {
  useExportInboundFeeDetail,
  useExportOperationFeeB2BDetail,
  useExportOperationFeeB2CDetail,
  useExportOptionFeeDetail,
  useExportOtherFeeDetail,
  useExportReturnFeeDetail,
  useExportStorageFeeDetail,
} from '../../hooks';

interface InvoiceFeeCardProps {
  fee: InvoiceFeeDto;
  yearMonth: string;
}

const getFeeTypeLabel = (feeType: FeeType): string => {
  const labels: Record<FeeType, string> = {
    [FEE_TYPE.OPERATION_FEE_TOC]: t('billing.invoice-detail:feeTypes.operationFeeToc'),
    [FEE_TYPE.OPERATION_FEE_TOB]: t('billing.invoice-detail:feeTypes.operationFeeTob'),
    [FEE_TYPE.STORAGE_FEE]: t('billing.invoice-detail:feeTypes.storageFee'),
    [FEE_TYPE.INBOUND_FEE]: t('billing.invoice-detail:feeTypes.inboundFee'),
    [FEE_TYPE.OPTION_FEE]: t('billing.invoice-detail:feeTypes.optionFee'),
    [FEE_TYPE.RETURN_FEE]: t('billing.invoice-detail:feeTypes.returnFee'),
    [FEE_TYPE.OTHER_FEE]: t('billing.invoice-detail:feeTypes.otherFee'),
  };
  return labels[feeType] || feeType;
};

const getFeeTypeBadge = (feeType: FeeType): { text: string; color: string } | null => {
  if (feeType === FEE_TYPE.OPERATION_FEE_TOC) return { text: 'toC', color: '#00ACCF' };
  if (feeType === FEE_TYPE.OPERATION_FEE_TOB) return { text: 'toB', color: '#3A8BD5' };
  return null;
};

const getFeeTypeMainLabel = (feeType: FeeType): string => {
  if (feeType === FEE_TYPE.OPERATION_FEE_TOC || feeType === FEE_TYPE.OPERATION_FEE_TOB) {
    return 'Operation Fee';
  }
  return getFeeTypeLabel(feeType);
};

const isLargeCard = (feeType: FeeType): boolean => {
  return (
    feeType === FEE_TYPE.OPERATION_FEE_TOC ||
    feeType === FEE_TYPE.OPERATION_FEE_TOB ||
    feeType === FEE_TYPE.OTHER_FEE
  );
};

const LARGE_VALUE_TEXT_CLASS = 'text-xl sm:text-[32px] md:text-[48px] leading-none';
const SMALL_CARD_VALUE_TEXT_CLASS = 'text-lg sm:text-[30px] md:text-[48px] leading-none';
const DETAIL_VALUE_TEXT_CLASS = 'text-xs sm:text-[14px] md:text-[18px] leading-none';
const DETAIL_LABEL_TEXT_CLASS = 'text-xs sm:text-sm text-gray-600';
const CURRENCY_SYMBOL_STYLE = { fontSize: '0.55em' } as const;
const UNIT_TEXT_STYLE = { fontSize: '0.5em' } as const;

export const InvoiceFeeCard: React.FC<InvoiceFeeCardProps> = ({ fee, yearMonth }) => {
  const navigate = useNavigate();
  const exportOperationFeeB2CDetailMutation = useExportOperationFeeB2CDetail();
  const exportOperationFeeB2BDetailMutation = useExportOperationFeeB2BDetail();
  const exportStorageFeeDetailMutation = useExportStorageFeeDetail();
  const exportInboundFeeDetailMutation = useExportInboundFeeDetail();
  const exportOptionFeeDetailMutation = useExportOptionFeeDetail();
  const exportReturnFeeDetailMutation = useExportReturnFeeDetail();
  const exportOtherFeeDetailMutation = useExportOtherFeeDetail();

  const handleClickDetails = () => {
    if (fee.feeType === FEE_TYPE.OPERATION_FEE_TOC) {
      navigate({
        to: PageDef[PageEnum.BILLING_OPERATION_FEE_B2C_DETAIL].path,
        params: { yearMonth },
      });
    } else if (fee.feeType === FEE_TYPE.OPERATION_FEE_TOB) {
      navigate({
        to: PageDef[PageEnum.BILLING_OPERATION_FEE_B2B_DETAIL].path,
        params: { yearMonth },
      });
    } else if (fee.feeType === FEE_TYPE.STORAGE_FEE) {
      navigate({
        to: PageDef[PageEnum.BILLING_STORAGE_FEE_DETAIL].path,
        params: { yearMonth },
      });
    } else if (fee.feeType === FEE_TYPE.INBOUND_FEE) {
      navigate({
        to: PageDef[PageEnum.BILLING_INBOUND_FEE_DETAIL].path,
        params: { yearMonth },
      });
    } else if (fee.feeType === FEE_TYPE.OPTION_FEE) {
      navigate({
        to: PageDef[PageEnum.BILLING_OPTION_FEE_DETAIL].path,
        params: { yearMonth },
      });
    } else if (fee.feeType === FEE_TYPE.RETURN_FEE) {
      navigate({
        to: PageDef[PageEnum.BILLING_RETURN_FEE_DETAIL].path,
        params: { yearMonth },
      });
    } else if (fee.feeType === FEE_TYPE.OTHER_FEE) {
      navigate({
        to: PageDef[PageEnum.BILLING_OTHER_FEE_DETAIL].path,
        params: { yearMonth },
      });
    }
  };

  const handleDownload = () => {
    if (fee.feeType === FEE_TYPE.OPERATION_FEE_TOC) {
      exportOperationFeeB2CDetailMutation.mutate(yearMonth);
    } else if (fee.feeType === FEE_TYPE.OPERATION_FEE_TOB) {
      exportOperationFeeB2BDetailMutation.mutate(yearMonth);
    } else if (fee.feeType === FEE_TYPE.STORAGE_FEE) {
      exportStorageFeeDetailMutation.mutate(yearMonth);
    } else if (fee.feeType === FEE_TYPE.INBOUND_FEE) {
      exportInboundFeeDetailMutation.mutate(yearMonth);
    } else if (fee.feeType === FEE_TYPE.OPTION_FEE) {
      exportOptionFeeDetailMutation.mutate(yearMonth);
    } else if (fee.feeType === FEE_TYPE.RETURN_FEE) {
      exportReturnFeeDetailMutation.mutate(yearMonth);
    } else if (fee.feeType === FEE_TYPE.OTHER_FEE) {
      exportOtherFeeDetailMutation.mutate(yearMonth);
    }
  };

  const isDownloading =
    (fee.feeType === FEE_TYPE.OPERATION_FEE_TOC && exportOperationFeeB2CDetailMutation.isPending) ||
    (fee.feeType === FEE_TYPE.OPERATION_FEE_TOB && exportOperationFeeB2BDetailMutation.isPending) ||
    (fee.feeType === FEE_TYPE.STORAGE_FEE && exportStorageFeeDetailMutation.isPending) ||
    (fee.feeType === FEE_TYPE.INBOUND_FEE && exportInboundFeeDetailMutation.isPending) ||
    (fee.feeType === FEE_TYPE.OPTION_FEE && exportOptionFeeDetailMutation.isPending) ||
    (fee.feeType === FEE_TYPE.RETURN_FEE && exportReturnFeeDetailMutation.isPending) ||
    (fee.feeType === FEE_TYPE.OTHER_FEE && exportOtherFeeDetailMutation.isPending);

  const isLarge = isLargeCard(fee.feeType);

  const badgeText = getFeeTypeBadge(fee.feeType);
  const mainLabel = getFeeTypeMainLabel(fee.feeType);
  const displayFeeAmount = CurrencyUtil.formatParts(fee.amount);
  const displayItemCount = fee.itemCount ?? 0;

  // For operation fees, ensure all breakdown items are displayed with 0 if not in API response
  const getBreakdownValue = (
    breakdown: InvoiceFeeDto['breakdown'],
    key: keyof NonNullable<InvoiceFeeDto['breakdown']>,
  ): number => {
    if (!breakdown) return 0;
    const value = breakdown[key];
    return value !== null && value !== undefined ? value : 0;
  };

  // For other fee, ensure all tax breakdown items are displayed with 0 if not in API response
  const getTaxBreakdownValue = (
    taxBreakdown: InvoiceFeeDto['taxBreakdown'],
    key: keyof NonNullable<InvoiceFeeDto['taxBreakdown']>,
  ): number => {
    if (!taxBreakdown) return 0;
    const value = taxBreakdown[key];
    return value !== null && value !== undefined ? value : 0;
  };

  return (
    <Card
      className={`rounded-3xl border-0 shadow-none py-8 ${isLarge ? 'col-span-full md:col-span-2' : ''}`}
    >
      <CardHeader className="px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {badgeText && (
              <div
                className="inline-flex items-center justify-center px-2 py-0.5 border-2 rounded text-sm font-bold"
                style={{ borderColor: badgeText.color, color: badgeText.color }}
              >
                {badgeText.text}
              </div>
            )}
            <CardTitle className="text-base font-medium">{mainLabel}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleClickDetails}>
              {t('billing.invoice-detail:details')}
            </Button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 transition-colors hover:bg-gray-100"
              aria-label={t('billing.invoice-detail:download')}
            >
              <DownloadIcon className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 px-4 md:px-8">
        {fee.feeType === FEE_TYPE.OPERATION_FEE_TOC ||
        fee.feeType === FEE_TYPE.OPERATION_FEE_TOB ? (
          <>
            {/* Top row: Amount & Item Count */}
            <div className="grid grid-cols-2 divide-x divide-gray-200">
              <div className="min-w-0 pr-4">
                <div className="text-sm text-gray-600">{t('billing.invoice-detail:feeAmount')}</div>
                <div className="mt-1 min-w-0 overflow-hidden">
                  <div
                    className={`flex items-baseline whitespace-nowrap ${LARGE_VALUE_TEXT_CLASS}`}
                  >
                    <span className="mr-2" style={CURRENCY_SYMBOL_STYLE}>
                      {displayFeeAmount.symbol}
                    </span>
                    <span>{displayFeeAmount.value}</span>
                  </div>
                </div>
              </div>
              <div className="min-w-0 pl-4">
                <div className="text-sm text-gray-600">{t('billing.invoice-detail:itemCount')}</div>
                <div className="mt-1 min-w-0 overflow-hidden">
                  <div
                    className={`flex items-baseline whitespace-nowrap ${LARGE_VALUE_TEXT_CLASS}`}
                  >
                    <span>{displayItemCount.toLocaleString()}</span>
                    <span className="ml-2" style={UNIT_TEXT_STYLE}>
                      {t('billing.invoice-detail:itemUnit')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom row: Breakdown (horizontal layout) */}
            {fee.feeType === FEE_TYPE.OPERATION_FEE_TOC && (
              <div className="grid grid-cols-4 divide-x divide-gray-200 pt-4 border-t border-gray-200">
                <div className="min-w-0 px-3">
                  <div className={DETAIL_LABEL_TEXT_CLASS}>
                    {t('billing.invoice-detail:breakdown.shippingFee')}
                  </div>
                  <div className="mt-1 min-w-0 overflow-hidden">
                    <div className={`whitespace-nowrap font-semibold ${DETAIL_VALUE_TEXT_CLASS}`}>
                      {CurrencyUtil.format(getBreakdownValue(fee.breakdown, 'shippingFee'))}
                    </div>
                  </div>
                </div>
                <div className="min-w-0 px-3">
                  <div className={DETAIL_LABEL_TEXT_CLASS}>
                    {t('billing.invoice-detail:breakdown.additionalFee')}
                  </div>
                  <div className="mt-1 min-w-0 overflow-hidden">
                    <div className={`whitespace-nowrap font-semibold ${DETAIL_VALUE_TEXT_CLASS}`}>
                      {CurrencyUtil.format(getBreakdownValue(fee.breakdown, 'additionalFee'))}
                    </div>
                  </div>
                </div>
                <div className="min-w-0 px-3">
                  <div className={DETAIL_LABEL_TEXT_CLASS}>
                    {t('billing.invoice-detail:breakdown.bundlingFee')}
                  </div>
                  <div className="mt-1 min-w-0 overflow-hidden">
                    <div className={`whitespace-nowrap font-semibold ${DETAIL_VALUE_TEXT_CLASS}`}>
                      {CurrencyUtil.format(getBreakdownValue(fee.breakdown, 'bundlingFee'))}
                    </div>
                  </div>
                </div>
                <div className="min-w-0 px-3">
                  <div className={DETAIL_LABEL_TEXT_CLASS}>
                    {t('billing.invoice-detail:breakdown.itemCountDiscount')}
                  </div>
                  <div className="mt-1 min-w-0 overflow-hidden">
                    <div className={`whitespace-nowrap font-semibold ${DETAIL_VALUE_TEXT_CLASS}`}>
                      {CurrencyUtil.format(getBreakdownValue(fee.breakdown, 'itemCountDiscount'))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {fee.feeType === FEE_TYPE.OPERATION_FEE_TOB && (
              <div className="grid grid-cols-2 divide-x divide-gray-200 pt-4 border-t border-gray-200">
                <div className="min-w-0 pr-4">
                  <div className={DETAIL_LABEL_TEXT_CLASS}>
                    {t('billing.invoice-detail:breakdown.deliveryFee')}
                  </div>
                  <div className="mt-1 min-w-0 overflow-hidden">
                    <div className={`whitespace-nowrap font-semibold ${DETAIL_VALUE_TEXT_CLASS}`}>
                      {CurrencyUtil.format(getBreakdownValue(fee.breakdown, 'deliveryFee'))}
                    </div>
                  </div>
                </div>
                <div className="min-w-0 pl-4">
                  <div className={DETAIL_LABEL_TEXT_CLASS}>
                    {t('billing.invoice-detail:breakdown.operationFee')}
                  </div>
                  <div className="mt-1 min-w-0 overflow-hidden">
                    <div className={`whitespace-nowrap font-semibold ${DETAIL_VALUE_TEXT_CLASS}`}>
                      {CurrencyUtil.format(getBreakdownValue(fee.breakdown, 'operationFee'))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : fee.feeType === FEE_TYPE.OTHER_FEE ? (
          <>
            {/* Top row: Amount */}
            <div className="min-w-0">
              <div className="text-sm text-gray-600">{t('billing.invoice-detail:feeAmount')}</div>
              <div className="mt-1 min-w-0 overflow-hidden">
                <div className={`flex items-baseline whitespace-nowrap ${LARGE_VALUE_TEXT_CLASS}`}>
                  <span className="mr-2" style={CURRENCY_SYMBOL_STYLE}>
                    {displayFeeAmount.symbol}
                  </span>
                  <span>{displayFeeAmount.value}</span>
                </div>
              </div>
            </div>

            {/* Bottom row: Tax breakdown (horizontal layout) */}
            {fee.taxBreakdown && (
              <div className="grid grid-cols-3 divide-x divide-gray-200 pt-4 border-t border-gray-200">
                <div className="min-w-0 px-3">
                  <div className={DETAIL_LABEL_TEXT_CLASS}>
                    {t('billing.invoice-detail:taxBreakdown.taxable')}
                  </div>
                  <div className="mt-1 min-w-0 overflow-hidden">
                    <div className={`whitespace-nowrap font-semibold ${DETAIL_VALUE_TEXT_CLASS}`}>
                      {CurrencyUtil.format(getTaxBreakdownValue(fee.taxBreakdown, 'taxable'))}
                    </div>
                  </div>
                </div>
                <div className="min-w-0 px-3">
                  <div className={DETAIL_LABEL_TEXT_CLASS}>
                    {t('billing.invoice-detail:taxBreakdown.nonTaxable')}
                  </div>
                  <div className="mt-1 min-w-0 overflow-hidden">
                    <div className={`whitespace-nowrap font-semibold ${DETAIL_VALUE_TEXT_CLASS}`}>
                      {CurrencyUtil.format(getTaxBreakdownValue(fee.taxBreakdown, 'nonTaxable'))}
                    </div>
                  </div>
                </div>
                <div className="min-w-0 px-3">
                  <div className={DETAIL_LABEL_TEXT_CLASS}>
                    {t('billing.invoice-detail:taxBreakdown.exempt')}
                  </div>
                  <div className="mt-1 min-w-0 overflow-hidden">
                    <div className={`whitespace-nowrap font-semibold ${DETAIL_VALUE_TEXT_CLASS}`}>
                      {CurrencyUtil.format(getTaxBreakdownValue(fee.taxBreakdown, 'exempt'))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="min-w-0">
            <div className="text-sm text-gray-600">{t('billing.invoice-detail:feeAmount')}</div>
            <div className="mt-1 min-w-0 overflow-hidden">
              <div
                className={`flex items-baseline whitespace-nowrap ${SMALL_CARD_VALUE_TEXT_CLASS}`}
              >
                <span className="mr-2" style={CURRENCY_SYMBOL_STYLE}>
                  {displayFeeAmount.symbol}
                </span>
                <span>{displayFeeAmount.value}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
