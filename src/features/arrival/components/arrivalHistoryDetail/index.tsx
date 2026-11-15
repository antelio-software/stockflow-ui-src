import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Input, Label, NavigatePreviousIcon } from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useMemo } from 'react';
import type { Resolver } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../../shared/constants/ui';
import { FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../shared/layout/components/Loading';
import { useArrivalTransporterTypeCodes } from '../../../../shared/systemMasters/hooks';
import { convertArrivalToPlanLike } from '../../dtos/arrival-history-dto';
import { convertItemPOPlanDtoToUpdateForm } from '../../dtos/arrival-plan-update-dto';
import type { UpdateArrivalPlanFormType } from '../../form';
import { updateArrivalPlanSchema } from '../../form';
import { useArrivalHistoryQuery } from '../../hooks';
import ArrivalPlanUpdateBasicInfoSection from '../arrivalPlanUpdate/ArrivalPlanUpdateBasicInfoSection';
import ArrivalPlanUpdateItemSection from '../arrivalPlanUpdate/ArrivalPlanUpdateItemSection';

const emptyFormValues: UpdateArrivalPlanFormType = {
  dateDelivPromise: '',
  arrivalTransInvNo: '',
  arrivalTransporterTypeCode: '',
  item: {
    itemNo: '',
    itemName: '',
    idManageFlag: false,
    qtyPOOrigin: 0,
    lotNo: '',
    packageId: '',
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

export const ArrivalHistoryDetail: React.FC = () => {
  const { itemPONo } = useParams({ strict: false }) as { itemPONo: string };
  const navigate = useNavigate();
  const { arrivalTransporterTypeCodes, isArrivalTransporterTypeCodesLoading } =
    useArrivalTransporterTypeCodes();

  const { data, isLoading, isError } = useArrivalHistoryQuery({
    itemPONo,
    showCancelPOFlag: true,
    limit: DEFAULT_LIMIT,
    offset: DEFAULT_OFFSET,
  });

  const arrival = useMemo(() => {
    return data?.itemPOArrivals?.find((a) => a.itemPONo === itemPONo);
  }, [data, itemPONo]);

  const planLike = useMemo(() => (arrival ? convertArrivalToPlanLike(arrival) : null), [arrival]);

  const initialTransporterTypeCode = useMemo(() => {
    if (!planLike?.arrivalTransporterTypeName || !arrivalTransporterTypeCodes.length) return '';
    const name = planLike.arrivalTransporterTypeName.trim();
    const match = arrivalTransporterTypeCodes.find((c) => c.name.trim() === name);
    return match?.code ?? '';
  }, [planLike, arrivalTransporterTypeCodes]);

  const defaultFormValues: UpdateArrivalPlanFormType = useMemo(() => {
    if (!planLike) return emptyFormValues;
    return convertItemPOPlanDtoToUpdateForm(planLike, initialTransporterTypeCode);
  }, [planLike, initialTransporterTypeCode]);

  const { control, setValue, reset } = useForm<UpdateArrivalPlanFormType>({
    resolver: yupResolver(
      updateArrivalPlanSchema(t),
    ) as unknown as Resolver<UpdateArrivalPlanFormType>,
    defaultValues: emptyFormValues,
    mode: 'onSubmit',
  });

  useEffect(() => {
    if (planLike && defaultFormValues) {
      reset(defaultFormValues);
    }
  }, [defaultFormValues, planLike, reset]);

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.ARRIVALS_HISTORY].path });
  };

  if (isLoading || isArrivalTransporterTypeCodesLoading) {
    return <Loading />;
  }

  if (isError || !arrival || !planLike) {
    return (
      <div className="p-6">
        <p className="text-red-500">{t('arrival.plan-update:form.error.notFound')}</p>
        <Button variant="outline" onClick={handleBack} className="mt-4">
          {t('common:back')}
        </Button>
      </div>
    );
  }

  return (
    <div className="max-md:mb-24">
      <div className="bg-white rounded-2xl mx-6 max-md:mx-0 mt-6 shadow-none border border-gray-100">
        <div className="px-6 max-md:px-4 w-full pb-4 pt-6">
          {}
          <div className="mb-6">
            <div className="flex flex-col">
              <Label htmlFor="itemPONo" className="text-base flex items-center gap-1">
                {t('arrival.plan-update:form.basicInfo.itemPONo.label')}
              </Label>
              <Input id="itemPONo" value={planLike.itemPONo} disabled className="w-56 max-w-full" />
            </div>
          </div>

          <ArrivalPlanUpdateBasicInfoSection
            control={control}
            setValue={setValue}
            initialTransporterTypeCode={initialTransporterTypeCode}
            readOnly={true}
          />
          <ArrivalPlanUpdateItemSection
            control={control}
            setValue={setValue}
            plan={planLike}
            readOnly={true}
          />
        </div>
        <FeatureCardFooter className="mt-6 max-md:flex-col max-md:gap-3 max-md:p-3">
          <Button variant="outline" type="button" onClick={handleBack} className="max-md:w-full">
            <NavigatePreviousIcon className="mr-2 h-4 w-4" />
            {t('common:back')}
          </Button>
        </FeatureCardFooter>
      </div>
    </div>
  );
};

export default ArrivalHistoryDetail;
