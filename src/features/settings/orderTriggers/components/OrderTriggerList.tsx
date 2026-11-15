import {
  AddIcon,
  Button,
  CautionCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Tabs,
  TabsContent,
  toast,
} from '@acme/design-system';
import { Link, useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import React, { useMemo, useRef, useState } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import { FeatureCard } from '../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../shared/layout/components/Loading';
import type { ApiError } from '../../../../utils/axiosUtil';
import type { SearchOrderTriggersConditionFormType } from '../form';
import {
  useCreateOrderTrigger,
  useDeleteOrderTriggers,
  useOrderTriggerDetailQuery,
  useOrderTriggersQuery,
} from '../hooks';
import { toDuplicateOrderTriggerRequestDto } from '../orderTriggerMapper';
import OrderTriggerDataTable from './OrderTriggerDataTable';
import { OrderTriggersTabsList } from './OrderTriggersTabsList';
import { SearchOrderTriggerForm } from './SearchOrderTriggerForm';

const OrderTriggerList: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
    triggerId: number;
  }>({
    open: false,
    triggerId: 0,
  });

  const initialSearchCondition = useMemo<SearchOrderTriggersConditionFormType>(() => ({}), []);

  const {
    formState: searchCondition,
    setFormState: setSearchCondition,
    appliedState: apiSearchCondition,
    commitFormState,
  } = useDeferredSearchCondition<SearchOrderTriggersConditionFormType>(initialSearchCondition);

  const offset = (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT;
  const { data, isLoading, isFetching, isError } = useOrderTriggersQuery({
    offset,
    limit: DEFAULT_LIMIT,
    custShopCode: apiSearchCondition.custShopCode,
  });

  const triggers = data?.triggers ?? [];
  const totalCount = data?.totalCount ?? 0;

  const { mutate: deleteTriggers, isPending: isDeleting } = useDeleteOrderTriggers();
  const { mutate: createTrigger } = useCreateOrderTrigger();
  const [duplicateTriggerId, setDuplicateTriggerId] = useState<number | null>(null);
  const { data: triggerDetail, isSuccess: isDetailLoaded } =
    useOrderTriggerDetailQuery(duplicateTriggerId);
  const duplicateProcessingRef = useRef<number | null>(null);

  React.useEffect(() => {
    if (
      isDetailLoaded &&
      triggerDetail &&
      duplicateTriggerId &&
      duplicateProcessingRef.current !== duplicateTriggerId
    ) {
      duplicateProcessingRef.current = duplicateTriggerId;
      const duplicateData = toDuplicateOrderTriggerRequestDto(triggerDetail);

      createTrigger(duplicateData, {
        onSuccess: () => {
          toast.success(t('setting.order-triggers:duplicate.success'));
          duplicateProcessingRef.current = null;
          setDuplicateTriggerId(null);
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.order-triggers:duplicate.error'));
          }
          duplicateProcessingRef.current = null;
          setDuplicateTriggerId(null);
        },
      });
    }
  }, [isDetailLoaded, triggerDetail, duplicateTriggerId, createTrigger]);

  const handleChangeTab = (value: string) => {
    if (value === 'create') {
      navigate({ to: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS_CREATE].path });
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSearch = (formData: SearchOrderTriggersConditionFormType) => {
    commitFormState(formData);
    setCurrentPage(DEFAULT_PAGE); // Reset to first page when searching
  };

  const handleEdit = (triggerId: number) => {
    navigate({
      to: PageDef[PageEnum.SETTINGS_ORDER_TRIGGER_EDIT].path,
      params: { triggerId: triggerId.toString() },
    });
  };

  const handleDuplicate = (triggerId: number) => {
    setDuplicateTriggerId(triggerId);
  };

  const handleDelete = (triggerId: number) => {
    setDeleteConfirmDialog({
      open: true,
      triggerId,
    });
  };

  const handleConfirmDelete = () => {
    deleteTriggers(
      { ecOrderTriggerIds: [deleteConfirmDialog.triggerId] },
      {
        onSuccess: (response) => {
          if (response && response.length > 0 && response[0].deleted) {
            toast.success(t('setting.order-triggers:delete.success'));
            setDeleteConfirmDialog({ open: false, triggerId: 0 });
          } else {
            toast.error(t('setting.order-triggers:delete.error'));
          }
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.order-triggers:delete.error'));
          }
          setDeleteConfirmDialog({ open: false, triggerId: 0 });
        },
      },
    );
  };

  if (isLoading || isFetching) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.order-triggers:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <FeatureCard className="max-md:mx-0">
      <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
        <Tabs value="list" onValueChange={handleChangeTab}>
          <OrderTriggersTabsList active="list" />

          <TabsContent value="list" className="mt-6 max-md:mt-4">
            <SearchOrderTriggerForm
              searchCondition={searchCondition}
              setSearchCondition={setSearchCondition}
              onSearch={handleSearch}
            />

            <div className="mt-6 max-md:mt-4">
              <div className="mb-4 flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="text-sm text-gray-600">
                  {t('setting.order-triggers:itemsCount', { count: totalCount })}
                </div>
                <Button
                  size="sm"
                  asChild
                  className="flex shrink-0 items-center gap-2 max-md:w-full max-md:justify-center"
                >
                  <Link to={PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS_CREATE].path} preload={false}>
                    <AddIcon className="h-4 w-4" />
                    {t('setting.order-triggers:button.create')}
                  </Link>
                </Button>
              </div>

              <OrderTriggerDataTable
                data={triggers}
                totalCount={totalCount}
                currentPage={currentPage}
                onPageChange={handlePageChange}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteConfirmDialog.open && (
        <Dialog
          open={deleteConfirmDialog.open}
          onOpenChange={() => setDeleteConfirmDialog({ open: false, triggerId: 0 })}
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <CautionCircleFilledIcon className="w-12 h-12 text-red-500" />
            </div>
            <DialogTitle>{t('setting.order-triggers:deleteConfirm.title')}</DialogTitle>
            <p className="text-sm text-gray-600 mt-2 whitespace-pre-line">
              {t('setting.order-triggers:deleteConfirm.message')}
            </p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() => setDeleteConfirmDialog({ open: false, triggerId: 0 })}
                >
                  {t('setting.order-triggers:deleteConfirm.cancel')}
                </Button>
                <Button
                  className="w-1/2"
                  variant="destructive"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                >
                  {isDeleting
                    ? t('common:deleting')
                    : t('setting.order-triggers:deleteConfirm.confirm')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </FeatureCard>
  );
};

export default OrderTriggerList;
