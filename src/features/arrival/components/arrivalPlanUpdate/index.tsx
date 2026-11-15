import { yupResolver } from '@hookform/resolvers/yup';
import {
  Button,
  CautionCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Input,
  Label,
  NavigatePreviousIcon,
  toast,
} from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { type Resolver, useForm } from 'react-hook-form';
import { PO_STATE_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../../shared/constants/ui';
import { FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../shared/layout/components/Loading';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { useArrivalTransporterTypeCodes } from '../../../../shared/systemMasters/hooks';
import { isApiError } from '../../../../utils/axiosUtil';
import { useItemQuery } from '../../../items/hooks';
import {
  convertItemPOPlanDtoToUpdateForm,
  convertUpdateArrivalPlanFormToRequest,
} from '../../dtos/arrival-plan-update-dto';
import type { UpdateArrivalPlanFormType } from '../../form';
import { hasExpirationWithoutShippingDeadline, updateArrivalPlanSchema } from '../../form';
import { useArrivalPlanMutation, useArrivalPlansQueryWithOptions } from '../../hooks';
import ArrivalPlanUpdateBasicInfoSection from './ArrivalPlanUpdateBasicInfoSection';
import ArrivalPlanUpdateItemSection from './ArrivalPlanUpdateItemSection';

export const ArrivalPlanUpdate: React.FC = () => {
  // @ts-ignore - see context
  const { itemPONo } = useParams({ from: '/arrivals/plan/update/$itemPONo' });
  const navigate = useNavigate();
  const { updateArrivalPlanAsync, isUpdating, cancelArrivalPlans, isCanceling } =
    useArrivalPlanMutation();
  const { arrivalTransporterTypeCodes, isArrivalTransporterTypeCodesLoading } =
    useArrivalTransporterTypeCodes();

  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
  }>({
    open: false,
  });
  const [expirationWarningDialog, setExpirationWarningDialog] = useState<{
    open: boolean;
    message: string;
    title?: string;
  }>({ open: false, message: '' });

  // Fetch the specific plan
  const {
    data: plansData,
    isLoading: isLoadingPlan,
    isError: isPlanError,
  } = useArrivalPlansQueryWithOptions(
    {
      itemPONo,
      limit: DEFAULT_LIMIT,
      offset: DEFAULT_OFFSET,
    },
    {
      // Ensure latest packingID is reflected when navigating from list/detail screens.
      staleTime: 0,
      refetchOnMount: 'always',
    },
  );

  const plan = useMemo(() => {
    return plansData?.itemPOPlans?.find((p) => p.itemPONo === itemPONo);
  }, [plansData, itemPONo]);
  const { data: itemDetail, isLoading: isLoadingItemDetail } = useItemQuery(plan?.itemNo ?? '');

  const poStateCode = Number.parseInt(plan?.poStateCode ?? '');
  const canEditAllFields =
    Number.isFinite(poStateCode) && poStateCode < 150 && plan?.packingID == null;
  const canEditArrivalCoreFields =
    plan?.poStateCode === PO_STATE_CODE.RECEIVED || canEditAllFields || Boolean(plan?.packingID);

  // Find the transporter type code from name
  const initialTransporterTypeCode = useMemo(() => {
    if (!plan?.arrivalTransporterTypeName || !arrivalTransporterTypeCodes.length) {
      return '';
    }
    const normalizedName = plan.arrivalTransporterTypeName.trim();
    const matched = arrivalTransporterTypeCodes.find((code) => code.name.trim() === normalizedName);
    return matched?.code || '';
  }, [plan, arrivalTransporterTypeCodes]);

  const defaultFormValues: UpdateArrivalPlanFormType = useMemo(() => {
    if (!plan) {
      return {
        dateDelivPromise: '',
        arrivalTransInvNo: '',
        arrivalTransporterTypeCode: '',
        item: {
          itemNo: '',
          itemName: '',
          idManageFlag: false,
          qtyPOOrigin: 0,
          lotNo: '',
          packingID: '',
          dateExpiration: '',
          dateShippingDeadline: '',
          enableMixedSorting: false,
          enableBarcodeAttachment: false,
          enableQuantityInspection: false,
          enableBubbleWrap: false,
          enableDoubleBubbleWrap: false,
          enablePutInBag: false,
          enableFlyerPrinting: false,
          enableAdvancePayment: false,
          enableBtoBReturn: false,
          enableSpecialIncidentalWork: false,
          enableCheckExpirationDate: false,
          enableRegisterItemSize: false,
        },
      };
    }
    const formValues = convertItemPOPlanDtoToUpdateForm(plan, initialTransporterTypeCode || '');
    formValues.item.idManageFlag = Boolean(itemDetail?.idManageFlag);
    return formValues;
  }, [plan, initialTransporterTypeCode, itemDetail?.idManageFlag]);

  const { control, handleSubmit, reset, setValue } = useForm<UpdateArrivalPlanFormType>({
    resolver: yupResolver(
      updateArrivalPlanSchema(t),
    ) as unknown as Resolver<UpdateArrivalPlanFormType>,
    defaultValues: defaultFormValues,
    mode: 'onSubmit',
  });

  // Reset form when plan data is loaded
  useEffect(() => {
    if (defaultFormValues && plan) {
      reset(defaultFormValues);
    }
  }, [defaultFormValues, plan, reset]);

  const onSubmit = async (formData: UpdateArrivalPlanFormType) => {
    if (!canEditArrivalCoreFields || !itemPONo) {
      if (!itemPONo) toast.error(t('arrival.plan-update:form.error.default'));
      return;
    }
    if (hasExpirationWithoutShippingDeadline(formData.item)) {
      setExpirationWarningDialog({
        open: true,
        title: t('arrival.plan-update:form.warningDialog.changeFailedTitle'),
        message: t('arrival.plan-update:form.warningDialog.shippingDeadlineRequiredWhenExpiration'),
      });
      return;
    }
    try {
      const requestBody = convertUpdateArrivalPlanFormToRequest(formData, plan?.updateDateTime);
      await updateArrivalPlanAsync({ itemPONo, requestBody });
      toast.success(t('arrival.plan-update:form.success'));
      navigate({ to: PageDef[PageEnum.ARRIVALS_PLAN].path });
    } catch (error) {
      if (isApiError(error)) {
        const apiError = error as typeof error & {
          originalError?: { response?: { data?: { errorId?: string } } };
        };
        const errorId = apiError.originalError?.response?.data?.errorId;
        if (errorId === 'ITEM_PO_INBOUND_001') {
          setExpirationWarningDialog({
            open: true,
            message:
              error.message || t('arrival.plan-update:form.warningDialog.expirationRequiredTitle'),
            title: undefined,
          });
        } else {
          toast.error(error.message ?? t('arrival.plan-update:form.error.default'));
        }
      } else {
        toast.error(t('arrival.plan-update:form.error.default'));
      }
    }
  };

  const handleCancel = () => {
    navigate({ to: PageDef[PageEnum.ARRIVALS_PLAN].path });
  };

  const handleDelete = () => {
    const hasOuterLabelCreated = plan?.packingID != null && plan.packingID !== '';
    if (hasOuterLabelCreated) {
      toast.error(t('arrival.plan:deleteConfirmDialog.outerLabelCreated'));
      return;
    }
    setDeleteConfirmDialog({ open: true });
  };

  const handleConfirmDelete = () => {
    if (!itemPONo) return;

    cancelArrivalPlans(
      { itemPONos: [itemPONo] },
      {
        onSuccess: () => {
          toast.success(t('arrival.plan:deleteConfirmDialog.success', { count: 1 }));
          navigate({ to: PageDef[PageEnum.ARRIVALS_PLAN].path });
        },
        onError: () => {
          toast.error(t('arrival.plan:deleteConfirmDialog.error'));
          setDeleteConfirmDialog({ open: false });
        },
      },
    );
  };

  if (
    isLoadingPlan ||
    isArrivalTransporterTypeCodesLoading ||
    (plan != null && isLoadingItemDetail)
  ) {
    return <Loading />;
  }

  if (isPlanError || !plan) {
    return (
      <div className="p-6">
        <p className="text-red-500">{t('arrival.plan-update:form.error.notFound')}</p>
        <Button variant="outline" onClick={handleCancel} className="mt-4">
          {t('common:cancel')}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-md:mb-24">
      <div className="bg-white rounded-2xl mx-6 max-md:mx-0 mt-6 shadow-none border border-gray-100">
        <div className="px-6 w-full pb-4 pt-6 max-md:px-4">
          {/* ItemPONo (read-only) */}
          <div className="mb-6">
            <div className="flex flex-col">
              <Label htmlFor="itemPONo" className="text-base flex items-center gap-1">
                {t('arrival.plan-update:form.basicInfo.itemPONo.label')}
                <HintTooltipAuto
                  i18nKey="arrival.plan-update:form.basicInfo.itemPONo.label"
                  fallbackHintKey="itemPONo"
                />
              </Label>
              <Input id="itemPONo" value={plan.itemPONo} disabled className="w-56 max-w-full" />
            </div>
          </div>

          <ArrivalPlanUpdateBasicInfoSection
            control={control}
            setValue={setValue}
            initialTransporterTypeCode={initialTransporterTypeCode}
            readOnly={!canEditAllFields}
            allowArrivalCoreFieldsEdit={canEditArrivalCoreFields}
          />
          <ArrivalPlanUpdateItemSection
            control={control}
            setValue={setValue}
            plan={plan}
            itemDetail={itemDetail}
            readOnly={!canEditAllFields}
          />
        </div>
        <FeatureCardFooter className="mt-6 max-md:flex-col max-md:gap-3 max-md:p-3">
          <Button variant="outline" type="button" onClick={handleCancel} className="max-md:w-full">
            <NavigatePreviousIcon className="mr-2 h-4 w-4" />
            {t('common:back')}
          </Button>
          {canEditAllFields ? (
            <div className="flex gap-2 max-md:flex-col max-md:w-full max-md:gap-3">
              <div className="max-md:hidden">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isUpdating}
                  dropdownMenu={
                    <Button
                      variant="ghost"
                      className="py-1.5 hover:bg-red-50 text-red-600 rounded hover:text-red-600"
                      onClick={handleDelete}
                    >
                      <span className="ml-2">{t('arrival.plan-update:form.delete')}</span>
                    </Button>
                  }
                >
                  {t('arrival.plan-update:form.submit')}
                </Button>
              </div>
              <div className="max-md:flex max-md:flex-col max-md:gap-3 md:hidden">
                <Button type="submit" size="lg" disabled={isUpdating} className="w-full">
                  {t('arrival.plan-update:form.submit')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                  onClick={handleDelete}
                >
                  {t('arrival.plan-update:form.delete')}
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="submit"
              size="lg"
              disabled={!canEditArrivalCoreFields}
              className="max-md:w-full"
            >
              {t('arrival.plan-update:form.submit')}
            </Button>
          )}
        </FeatureCardFooter>
      </div>

      {deleteConfirmDialog.open && (
        <Dialog
          open={deleteConfirmDialog.open}
          onOpenChange={(open) => setDeleteConfirmDialog({ open })}
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <CautionCircleFilledIcon className="w-12 h-12 text-red-500" />
            </div>
            <DialogTitle>{t('arrival.plan:deleteConfirmDialog.title')}</DialogTitle>
            <p className="text-sm text-gray-600">
              {t('arrival.plan:deleteConfirmDialog.singleMessage', {
                itemPONo: itemPONo,
              })}
            </p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() => setDeleteConfirmDialog({ open: false })}
                >
                  {t('arrival.plan:deleteConfirmDialog.cancel')}
                </Button>
                <Button
                  className="w-1/2"
                  variant="destructive"
                  onClick={handleConfirmDelete}
                  disabled={isCanceling}
                >
                  {isCanceling
                    ? t('common:deleting')
                    : t('arrival.plan:deleteConfirmDialog.confirm')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {expirationWarningDialog.open && (
        <Dialog
          open={expirationWarningDialog.open}
          onOpenChange={(open) => setExpirationWarningDialog((prev) => ({ ...prev, open }))}
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <CautionCircleFilledIcon className="w-12 h-12 text-amber-500" />
            </div>
            <DialogTitle>
              {expirationWarningDialog.title ??
                t('arrival.plan-update:form.warningDialog.expirationRequiredTitle')}
            </DialogTitle>
            <p className="text-sm text-gray-600 whitespace-pre-line">
              {expirationWarningDialog.message}
            </p>
            <DialogFooter className="mt-4 flex justify-center w-full">
              <Button
                onClick={() =>
                  setExpirationWarningDialog({ open: false, message: '', title: undefined })
                }
              >
                {t('arrival.plan-update:form.warningDialog.close')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </form>
  );
};

export default ArrivalPlanUpdate;
