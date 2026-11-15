import { Tabs, TabsContent } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { useState } from 'react';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../../shared/hooks/usePageHistoryState';
import { FeatureCard } from '../../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../../shared/layout/components/Loading';
import type { InternalEcCustomerDto } from '../../dtos/dto';
import { useEcCustomersQuery } from '../../hooks';
import { DeliveriesTabsList } from '../DeliveriesTabsList';
import type { SearchDeliveriesFormType } from '../form';
import { DEFAULT_DELIVERIES_SEARCH_CONDITION } from '../form';
import DeliveriesDataTable from './DeliveriesDataTable';
import SearchDeliveriesForm from './SearchDeliveriesForm';

const DeliveriesListSection: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const [searchCondition, setSearchCondition] = useState<SearchDeliveriesFormType>(
    DEFAULT_DELIVERIES_SEARCH_CONDITION,
  );
  const [appliedCondition, setAppliedCondition] = useState<SearchDeliveriesFormType>(
    DEFAULT_DELIVERIES_SEARCH_CONDITION,
  );

  const offset = (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT;
  const { data, isLoading, isError } = useEcCustomersQuery({
    offset,
    limit: DEFAULT_LIMIT,
    ecCustomerNameOrCode: appliedCondition.ecCustomerNameOrCode,
  });

  const ecCustomers = data?.ecCustomers ?? [];
  const totalCount = data?.totalCount ?? 0;

  const handleChangeTab = (value: string) => {
    if (value === 'new') {
      navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERIES_CREATE].path });
      return;
    }
    if (value === 'bulk') {
      navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERIES_BULK].path });
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleCreate = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERIES_CREATE].path });
  };

  const handleBulkCreate = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERIES_BULK].path });
  };

  const handleEdit = (row: InternalEcCustomerDto) => {
    if (!row.ecCustomerCode) return;
    navigate({
      to: PageDef[PageEnum.SETTINGS_DELIVERIES_EDIT].path,
      params: { ecCustomerCode: row.ecCustomerCode },
    });
  };

  const handleSearch = (nextCondition: SearchDeliveriesFormType) => {
    setAppliedCondition({
      ...nextCondition,
    });
    setCurrentPage(DEFAULT_PAGE);
  };

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.deliveries:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <FeatureCard className="max-md:mx-0">
      <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
        <Tabs value="list" onValueChange={handleChangeTab}>
          <DeliveriesTabsList active="list" />

          <TabsContent value="list" className="mt-6 max-md:mt-4">
            <div className="space-y-6 max-md:space-y-4">
              <SearchDeliveriesForm
                searchCondition={searchCondition}
                setSearchCondition={setSearchCondition}
                onSearch={handleSearch}
              />
              <DeliveriesDataTable
                data={ecCustomers}
                totalCount={totalCount}
                currentPage={currentPage}
                onPageChange={handlePageChange}
                onCreate={handleCreate}
                onBulkCreate={handleBulkCreate}
                onEdit={handleEdit}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </FeatureCard>
  );
};

export default DeliveriesListSection;
