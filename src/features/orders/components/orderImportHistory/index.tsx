import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Input,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { useMemo, useState } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import { FeatureCard } from '../../../../shared/layout/components/FeatureCard';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { useOrderImportHistoryQuery } from '../../hooks';
import { OrderImportDataTable, type OrderImportHistoryRow } from './OrderImportDataTable';

export const OrderImportHistory = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const [batchNoInput, setBatchNoInput] = useState<string>('');
  const [appliedBatchNo, setAppliedBatchNo] = useState<string | undefined>(undefined);

  const handleChangeTab = (value: string) => {
    if (value === 'create') {
      navigate({ to: PageDef[PageEnum.ORDER_IMPORT_CREATE].path });
    }
  };

  const requestParams = useMemo(
    () => ({
      batchNo: appliedBatchNo,
      limit: DEFAULT_LIMIT,
      offset: (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT,
    }),
    [appliedBatchNo, currentPage],
  );

  const { data, isLoading, isFetching } = useOrderImportHistoryQuery(requestParams);

  const tableRows = useMemo<OrderImportHistoryRow[]>(
    () =>
      (data?.results ?? []).map((result) => ({
        batchNo: result.batchNo,
        status: result.status,
        custShopName: result.custShopName || '',
        ecSiteCode: result.ecSiteCode,
        ecSiteName: result.ecSiteName,
        importFormatName: result.importFormatName || '',
        importFileName: result.importFileName || '',
        importDateTime: result.importDateTime || '',
        orderCount: Number.isFinite(result.orderCount) ? Number(result.orderCount) : 0,
        csvRecordCount: Number.isFinite(result.csvRecordCount) ? Number(result.csvRecordCount) : 0,
      })),
    [data?.results],
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSearch = () => {
    const trimmed = batchNoInput.trim();
    setCurrentPage(DEFAULT_PAGE);
    setAppliedBatchNo(trimmed.length > 0 ? trimmed : undefined);
  };

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    handleSearch();
  };

  return (
    <FeatureCard className="max-md:mx-0">
      <div className="p-6 max-md:p-4 flex-1 flex flex-col gap-6">
        <Tabs value="history" onValueChange={handleChangeTab}>
          <TabsList>
            <TabsTrigger value="create">{t('order.import-history:tabs.create')}</TabsTrigger>
            <TabsTrigger value="history">{t('order.import-history:tabs.history')}</TabsTrigger>
          </TabsList>
          <TabsContent value="history">
            <div className="mt-6 flex flex-col gap-6">
              <Accordion
                type="single"
                collapsible
                defaultValue="filter"
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 max-md:px-3"
              >
                <AccordionItem value="filter">
                  <AccordionTrigger size="lg">
                    <span className="inline-flex items-center gap-1">
                      {t('order.import-history:filter.title')}
                      <HintTooltipAuto i18nKey="order.import-history:filter.title" />
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <form
                      onSubmit={handleSubmit}
                      className="grid gap-6 py-4 max-lg:gap-4 lg:grid-cols-4"
                    >
                      <div className="w-full md:col-span-1">
                        <Label
                          htmlFor="orderReceptionNo"
                          className="text-base font-medium text-gray-700"
                        >
                          <span className="inline-flex items-center gap-1">
                            {t('order.import-history:filter.orderReceptionNo.label')}
                            <HintTooltipAuto i18nKey="order.import-history:filter.orderReceptionNo.label" />
                          </span>
                        </Label>
                        <Input
                          id="orderReceptionNo"
                          value={batchNoInput}
                          onChange={(event) => setBatchNoInput(event.target.value)}
                          placeholder={t(
                            'order.import-history:filter.orderReceptionNo.placeholder',
                          )}
                          className="mt-2 bg-white"
                        />
                      </div>
                      <div className="flex items-end w-full max-lg:justify-center">
                        <Button type="submit" disabled={isFetching}>
                          {t('order.import-history:filter.search')}
                        </Button>
                      </div>
                    </form>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
              <OrderImportDataTable
                rows={tableRows}
                totalCount={Math.trunc(data?.totalCount ?? 0)}
                pageSize={DEFAULT_LIMIT}
                currentPage={currentPage}
                onPageChange={handlePageChange}
                isLoading={isLoading}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </FeatureCard>
  );
};
