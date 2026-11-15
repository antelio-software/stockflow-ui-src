import { yupResolver } from '@hookform/resolvers/yup';
import {
  Accordion,
  Button,
  CautionCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import React from 'react';
import { type Resolver, useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import { isApiError } from '../../../../utils/axiosUtil';
import { convertCreateArrivalPlanFormToRequest } from '../../dtos/arrival-plan-create-dto';
import type { CreateArrivalPlanFormType } from '../../form';
import {
  createArrivalPlanSchema,
  defaultCreateArrivalPlanFormValues,
  hasExpirationWithoutShippingDeadline,
} from '../../form';
import { useArrivalPlanMutation } from '../../hooks';
import ArrivalCreateBasicInfoSection from './ArrivalCreateBasicInfoSection';
import ArrivalCreateItemsSection from './ArrivalCreateItemsSection';

export enum ArrivalCreateSectionId {
  BASIC_INFO = 'arrival-basic-info',
  ITEMS = 'arrival-items',
}

export const ArrivalCreate: React.FC = () => {
  const [accordionValues, setAccordionValues] = React.useState<ArrivalCreateSectionId[]>([
    ArrivalCreateSectionId.ITEMS,
  ]);

  const navigate = useNavigate();
  const { createArrivalPlan, isCreating } = useArrivalPlanMutation();

  const [expirationWarningDialog, setExpirationWarningDialog] = React.useState<{
    open: boolean;
    message: string;
    title?: string;
  }>({ open: false, message: '' });

  const { control, handleSubmit, reset, setValue } = useForm<CreateArrivalPlanFormType>({
    resolver: yupResolver(
      createArrivalPlanSchema(t),
    ) as unknown as Resolver<CreateArrivalPlanFormType>,
    defaultValues: defaultCreateArrivalPlanFormValues,
    mode: 'onSubmit',
  });

  const onSubmit = async (formData: CreateArrivalPlanFormType) => {
    const hasInvalidItem = formData.items?.some(hasExpirationWithoutShippingDeadline);
    if (hasInvalidItem) {
      setExpirationWarningDialog({
        open: true,
        title: t('arrival.plan-update:form.warningDialog.changeFailedTitle'),
        message: t('arrival.plan-update:form.warningDialog.shippingDeadlineRequiredWhenExpiration'),
      });
      return;
    }
    try {
      const requestBody = convertCreateArrivalPlanFormToRequest(formData);
      await createArrivalPlan(requestBody);
      toast.success(t('arrival.create:form.success'));
      reset(defaultCreateArrivalPlanFormValues);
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
          toast.error(error.message ?? t('arrival.create:form.error.default'));
        }
      } else {
        toast.error(t('arrival.create:form.error.default'));
      }
    }
  };

  const handleCancel = () => {
    navigate({ to: PageDef[PageEnum.ARRIVALS_PLAN].path });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-sm:mb-24">
      <div className="bg-white rounded-2xl mx-6 max-sm:mx-0 mt-6 shadow-none border border-gray-100">
        <div className="px-6 max-sm:px-4 w-full pb-4 pt-6">
          <ArrivalCreateBasicInfoSection control={control} setValue={setValue} />
          <Accordion
            type="multiple"
            value={accordionValues}
            onValueChange={(values) => setAccordionValues(values as ArrivalCreateSectionId[])}
            className="w-full pb-4"
          >
            <ArrivalCreateItemsSection control={control} setValue={setValue} />
          </Accordion>
        </div>
        <FeatureCardFooter className="mt-6 max-sm:flex-col max-sm:gap-3 max-sm:p-3">
          <Button variant="outline" type="button" onClick={handleCancel} className="max-sm:w-full">
            {t('common:cancel')}
          </Button>
          <Button type="submit" size="lg" disabled={isCreating} className="max-sm:w-full">
            {t('arrival.create:form.submit')}
          </Button>
        </FeatureCardFooter>
      </div>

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

export default ArrivalCreate;
