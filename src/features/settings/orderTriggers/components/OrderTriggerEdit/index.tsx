import { yupResolver } from '@hookform/resolvers/yup';
import {
  Accordion,
  Button,
  CautionCircleFilledIcon,
  CloseIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  NavigateDownwardIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  toast,
} from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect, useRef, useState } from 'react';
import { type Resolver, useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../../shared/layout/components/Loading';
import type { ApiError } from '../../../../../utils/axiosUtil';
import { isApiError } from '../../../../../utils/axiosUtil';
import { useAllShops } from '../../../shops/hooks';
import type { OrderTriggerEditFormType } from '../../form';
import { defaultOrderTriggerEditFormValues, orderTriggerEditSchema } from '../../form';
import {
  useActionsQuery,
  useConditionConcatTypesQuery,
  useConditionsQuery,
  useCreateOrderTrigger,
  useDeleteOrderTriggers,
  useOrderTriggerDetailQuery,
  useSubjectsQuery,
  useUpdateOrderTrigger,
} from '../../hooks';
import {
  toDuplicateOrderTriggerRequestDto,
  toOrderTriggerFormValues,
  toOrderTriggerRequestDto,
} from '../../orderTriggerMapper';
import OrderTriggerEditActionsSection from './OrderTriggerEditActionsSection';
import OrderTriggerEditBasicInfoSection from './OrderTriggerEditBasicInfoSection';
import OrderTriggerEditConditionsSection from './OrderTriggerEditConditionsSection';
import OrderTriggerEditEffectivePeriodSection from './OrderTriggerEditEffectivePeriodSection';

const OrderTriggerEdit: React.FC = () => {
  const navigate = useNavigate();
  const { triggerId } = useParams({ strict: false }) as { triggerId: string };
  const triggerIdNum = Number.parseInt(triggerId, 10);

  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
    triggerId: number;
  }>({
    open: false,
    triggerId: 0,
  });
  const [duplicateTriggerId, setDuplicateTriggerId] = useState<number | null>(null);
  const duplicateProcessingRef = useRef<number | null>(null);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const previousTriggerIdRef = useRef<number | null>(null);

  const {
    data: triggerDetail,
    isLoading: isLoadingTrigger,
    error: triggerError,
    isSuccess: isTriggerDetailSuccess,
  } = useOrderTriggerDetailQuery(triggerIdNum);

  const { shops, isLoading: isLoadingShops } = useAllShops();

  const { data: conditionConcatTypes } = useConditionConcatTypesQuery();
  const { data: conditions } = useConditionsQuery();
  const { data: subjects } = useSubjectsQuery();
  const { data: actions } = useActionsQuery();

  const { control, handleSubmit, reset, setValue, watch } = useForm<OrderTriggerEditFormType>({
    resolver: yupResolver(
      orderTriggerEditSchema(t),
    ) as unknown as Resolver<OrderTriggerEditFormType>,
    defaultValues: defaultOrderTriggerEditFormValues,
    mode: 'onSubmit',
  });

  const enableEffectivePeriod = watch('enableEffectivePeriod');

  const { mutate: updateTrigger, isPending: isUpdating } = useUpdateOrderTrigger();
  const { mutate: deleteTriggers, isPending: isDeleting } = useDeleteOrderTriggers();
  const { mutate: createTrigger } = useCreateOrderTrigger();
  const { data: duplicateTriggerDetail, isSuccess: isDuplicateDetailLoaded } =
    useOrderTriggerDetailQuery(duplicateTriggerId);

  // Reset form to default values when triggerId changes
  useEffect(() => {
    const triggerIdChanged =
      previousTriggerIdRef.current !== null && previousTriggerIdRef.current !== triggerIdNum;
    if (triggerIdChanged) {
      // Trigger ID changed, reset to defaults immediately
      reset(defaultOrderTriggerEditFormValues, {
        keepDefaultValues: false,
        keepValues: false,
        keepDirty: false,
        keepErrors: false,
        keepIsSubmitted: false,
        keepTouched: false,
        keepIsValid: false,
        keepSubmitCount: false,
      });
    }
    previousTriggerIdRef.current = triggerIdNum;
  }, [triggerIdNum, reset]);

  // Populate form when data is ready
  useEffect(() => {
    if (
      triggerDetail &&
      isTriggerDetailSuccess &&
      shops.length > 0 &&
      conditionConcatTypes &&
      previousTriggerIdRef.current === triggerIdNum
    ) {
      const formData = toOrderTriggerFormValues(triggerDetail);
      reset(formData, {
        keepDefaultValues: false,
        keepValues: false,
        keepDirty: false,
        keepErrors: false,
        keepIsSubmitted: false,
        keepTouched: false,
        keepIsValid: false,
        keepSubmitCount: false,
      });
      // Use requestAnimationFrame to ensure DOM is ready for Select components
      requestAnimationFrame(() => {
        // Explicitly set Select values to ensure they update
        if (formData.custShopCode) {
          setValue('custShopCode', formData.custShopCode, {
            shouldValidate: false,
            shouldDirty: false,
            shouldTouch: false,
          });
        }
        if (formData.triggerComparisonConcatTypeCode) {
          setValue('triggerComparisonConcatTypeCode', formData.triggerComparisonConcatTypeCode, {
            shouldValidate: false,
            shouldDirty: false,
            shouldTouch: false,
          });
        }
      });
    }
  }, [
    triggerDetail,
    isTriggerDetailSuccess,
    reset,
    setValue,
    triggerIdNum,
    shops.length,
    conditionConcatTypes,
  ]);

  // Handle duplicate trigger creation
  useEffect(() => {
    if (
      isDuplicateDetailLoaded &&
      duplicateTriggerDetail &&
      duplicateTriggerId &&
      duplicateProcessingRef.current !== duplicateTriggerId
    ) {
      duplicateProcessingRef.current = duplicateTriggerId;
      const duplicateData = toDuplicateOrderTriggerRequestDto(duplicateTriggerDetail);

      createTrigger(duplicateData, {
        onSuccess: () => {
          toast.success(t('setting.order-triggers:duplicate.success'));
          duplicateProcessingRef.current = null;
          setDuplicateTriggerId(null);
          navigate({ to: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS].path });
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
  }, [
    isDuplicateDetailLoaded,
    duplicateTriggerDetail,
    duplicateTriggerId,
    createTrigger,
    navigate,
  ]);

  const onSubmit = async (formData: OrderTriggerEditFormType) => {
    const requestBody = toOrderTriggerRequestDto(formData);

    updateTrigger(
      { triggerId: triggerIdNum, params: requestBody },
      {
        onSuccess: () => {
          toast.success(t('setting.order-triggers:edit.success'));
          navigate({ to: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS].path });
        },
        onError: (error) => {
          if (isApiError(error) && error.errors && error.errors.length > 0) {
            const detailedMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(detailedMessage);
            return;
          }
          toast.error(t('setting.order-triggers:edit.error'));
        },
      },
    );
  };

  const handleCancel = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS].path });
  };

  const handleDuplicate = () => {
    setDuplicateTriggerId(triggerIdNum);
  };

  const handleDelete = () => {
    setDeleteConfirmDialog({
      open: true,
      triggerId: triggerIdNum,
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
            navigate({ to: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS].path });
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

  if (isLoadingTrigger || isLoadingShops) {
    return <Loading />;
  }

  if (triggerError || !triggerDetail) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.order-triggers:edit.loadFailed')}</p>
      </div>
    );
  }

  if (!conditionConcatTypes || !conditions || !subjects || !actions) {
    return <Loading />;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-md:mb-24">
      <FeatureCard className="max-md:mx-0" key={`trigger-edit-${triggerIdNum}`}>
        <div className="p-6 max-md:p-4">
          <div className="space-y-0">
            <OrderTriggerEditBasicInfoSection
              control={control}
              shops={shops}
              conditionConcatTypes={conditionConcatTypes}
            />

            <div className="border-t border-gray-200 my-6" />

            <OrderTriggerEditEffectivePeriodSection
              control={control}
              enableEffectivePeriod={enableEffectivePeriod}
              onToggleSwitch={(checked) => {
                setValue('enableEffectivePeriod', checked);
              }}
            />

            <div className="border-t border-gray-200 my-6" />

            <Accordion type="multiple" defaultValue={['conditions', 'actions']}>
              <OrderTriggerEditConditionsSection
                control={control}
                setValue={setValue}
                conditions={conditions}
                subjects={subjects}
              />

              <OrderTriggerEditActionsSection
                control={control}
                setValue={setValue}
                actions={actions}
              />
            </Accordion>
          </div>
        </div>
        <FeatureCardFooter className="mt-0 justify-between gap-3 border-t border-gray-200 bg-white p-4 max-md:flex-col">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            className="font-semibold text-gray-600 max-md:w-full"
          >
            &lt; {t('common:back')}
          </Button>
          <div className="flex items-center gap-0 max-md:w-full">
            <Button
              type="submit"
              size="lg"
              disabled={isUpdating}
              className="rounded-r-none border-r-0 max-md:flex-1"
            >
              {isUpdating ? t('common:saving') : t('common:save')}
            </Button>
            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  size="lg"
                  disabled={isUpdating}
                  className={`rounded-l-none px-2 border-l border-white/20 ${
                    isPopoverOpen ? 'bg-teal-600' : ''
                  }`}
                >
                  {isPopoverOpen ? (
                    <CloseIcon className="h-4 w-4 text-white" />
                  ) : (
                    <NavigateDownwardIcon className="h-4 w-4 text-white" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-1 w-auto min-w-[120px]" side="top" align="end">
                <div className="space-y-1">
                  <Button
                    variant="ghost"
                    className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
                    onClick={handleDuplicate}
                  >
                    <div className="flex gap-2 items-center">
                      <span className="whitespace-nowrap">
                        {t('setting.order-triggers:table.action.duplicate')}
                      </span>
                    </div>
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full py-1.5 hover:bg-red-50 text-red-600 rounded text-left justify-start hover:text-red-600"
                    onClick={handleDelete}
                  >
                    <div className="flex gap-2 items-center">
                      <span className="whitespace-nowrap text-red-600">
                        {t('setting.order-triggers:table.action.delete')}
                      </span>
                    </div>
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </FeatureCardFooter>
      </FeatureCard>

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
    </form>
  );
};

export default OrderTriggerEdit;
