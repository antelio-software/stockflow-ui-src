import {
  Button,
  Card,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { INVOICE_STATUS_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { ALLIANCE_NO_HIDE_INVOICE_DOWNLOAD } from '../../../../shared/constants/ui';
import { DateUtil } from '../../../../utils/dateUtil';
import { useAuthStore } from '../../../auth/store';
import type { InvoiceStatusCode } from '../../dtos/invoice-dto';
import { useDownloadInvoice, useInvoiceListQuery } from '../../hooks';

interface InvoiceHeaderProps {
  invoiceMonth: string;
  statusCode: InvoiceStatusCode;
}

export const InvoiceHeader: React.FC<InvoiceHeaderProps> = ({ invoiceMonth, statusCode }) => {
  const navigate = useNavigate();
  const downloadInvoiceMutation = useDownloadInvoice();
  const companyCode = useAuthStore((state) => state.companyCode);
  const companyName = useAuthStore((state) => state.companyName);
  const allianceNo = useAuthStore((state) => state.allianceNo);
  const canDownload = allianceNo !== ALLIANCE_NO_HIDE_INVOICE_DOWNLOAD;
  const isScheduled = statusCode === INVOICE_STATUS_CODE.SCHEDULED;

  const { data: invoiceList } = useInvoiceListQuery({ limit: 1000 });
  const availableMonths = useMemo(() => {
    if (!invoiceList) return [];
    const months = invoiceList.map((invoice) => invoice.invoiceMonth);
    return Array.from(new Set(months)).sort().reverse();
  }, [invoiceList]);

  const monthStatusMap = useMemo(() => {
    if (!invoiceList) return new Map();
    const map = new Map<string, { code: string; label: string }>();
    for (const invoice of invoiceList) {
      const statusLabels: Record<string, string> = {
        [INVOICE_STATUS_CODE.SCHEDULED]: t('billing.invoice-detail:status.scheduled'),
        [INVOICE_STATUS_CODE.CONFIRMED]: t('billing.invoice-detail:status.confirmed'),
        [INVOICE_STATUS_CODE.CANCELLED]: t('billing.invoice-detail:status.cancelled'),
      };
      map.set(invoice.invoiceMonth, {
        code: invoice.statusCode,
        label: statusLabels[invoice.statusCode] || invoice.statusCode,
      });
    }
    return map;
  }, [invoiceList]);

  const [selectedMonth, setSelectedMonth] = useState(invoiceMonth);

  useEffect(() => {
    setSelectedMonth(invoiceMonth);
  }, [invoiceMonth]);

  const handleMonthChange = (newYearMonth: string) => {
    setSelectedMonth(newYearMonth);
    navigate({
      to: PageDef[PageEnum.BILLING_INVOICE_DETAIL].path,
      params: { yearMonth: newYearMonth },
    });
  };

  const currentInvoice = invoiceList?.find((inv) => inv.invoiceMonth === invoiceMonth);

  const handleDownload = () => {
    downloadInvoiceMutation.mutate({
      yearMonth: invoiceMonth,
      companyCode: companyCode ?? '',
      companyName: companyName ?? '',
      invoiceNumber: currentInvoice?.invoiceNumber ?? '',
    });
  };

  const getStatusDotColor = (statusCode: string): string => {
    const colorMap: Record<string, string> = {
      [INVOICE_STATUS_CODE.SCHEDULED]: '#9CA3AF',
      [INVOICE_STATUS_CODE.CONFIRMED]: '#4ADE80',
      [INVOICE_STATUS_CODE.CANCELLED]: '#FACC15',
    };
    return colorMap[statusCode] || '#9CA3AF';
  };

  const monthSelect = (
    <Select value={selectedMonth} onValueChange={handleMonthChange}>
      <SelectTrigger className="w-full md:w-auto md:min-w-[200px] bg-white flex items-center gap-2 h-auto">
        <SelectValue className="text-base">
          {DateUtil.formatYearMonth(invoiceMonth) || invoiceMonth}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {availableMonths.map((month) => {
          const monthStatus = monthStatusMap.get(month);
          return (
            <SelectItem
              key={month}
              value={month}
              className="text-base"
              badge={
                monthStatus
                  ? {
                      label: monthStatus.label,
                      dotColor: getStatusDotColor(monthStatus.code),
                    }
                  : undefined
              }
            >
              {DateUtil.formatYearMonth(month) || month}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );

  return (
    <Card className="flex flex-col md:h-24 md:flex-row md:items-center md:justify-between gap-3 rounded-3xl border-0 bg-white px-4 py-4 md:px-6 shadow-none">
      <div className="flex items-center gap-4">{monthSelect}</div>
      {canDownload && (
        <div className="w-auto max-md:w-full flex items-center max-md:justify-stretch">
          <Button
            variant="default"
            onClick={handleDownload}
            disabled={isScheduled || downloadInvoiceMutation.isPending}
            className="w-auto min-w-[170px] max-md:w-full whitespace-nowrap"
          >
            {t('billing.invoice-detail:download')}
          </Button>
        </div>
      )}
    </Card>
  );
};
