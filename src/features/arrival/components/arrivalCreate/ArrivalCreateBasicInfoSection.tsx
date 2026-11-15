import {
  Badge,
  DatePicker,
  HintTooltip,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@acme/design-system';
import { t } from 'i18next';
import { useEffect } from 'react';
import { type Control, Controller, type UseFormSetValue, useWatch } from 'react-hook-form';
import { PO_STATE_CODE } from '../../../../shared/constants/const';
import { useArrivalTransporterTypeCodes } from '../../../../shared/systemMasters/hooks';
import { DateUtil } from '../../../../utils/dateUtil';
import type { CreateArrivalPlanFormType } from '../../form';

type BasicInfoSectionProps = {
  control: Control<CreateArrivalPlanFormType>;
  setValue: UseFormSetValue<CreateArrivalPlanFormType>;
};

const ArrivalCreateBasicInfoSection: React.FC<BasicInfoSectionProps> = ({ control, setValue }) => {
  const { arrivalTransporterTypeCodes, isArrivalTransporterTypeCodesLoading } =
    useArrivalTransporterTypeCodes();

  const currentTransporterTypeCode = useWatch({
    control,
    name: 'arrivalTransporterTypeCode',
  });

  useEffect(() => {
    if (currentTransporterTypeCode) return;
    if (isArrivalTransporterTypeCodesLoading) return;
    if (!arrivalTransporterTypeCodes.length) return;
    const hasDefaultCode = arrivalTransporterTypeCodes.some(
      (code) => code.code === PO_STATE_CODE.CANCELLED,
    );
    if (!hasDefaultCode) return;
    setValue('arrivalTransporterTypeCode', PO_STATE_CODE.CANCELLED, {
      shouldDirty: false,
    });
  }, [
    arrivalTransporterTypeCodes,
    currentTransporterTypeCode,
    isArrivalTransporterTypeCodesLoading,
    setValue,
  ]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
      <div className="col-span-1 md:col-start-1">
        <Controller
          name="dateDelivPromise"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="dateDelivPromise" className="text-base flex items-center gap-1">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('arrival.create:form.basicInfo.dateDelivPromise.label')}
                <HintTooltip
                  description={t('hint-tooltip:dateDelivPromise.description')}
                  linkLabel={t('hint-tooltip:dateDelivPromise.linkLabel')}
                  linkUrl={t('hint-tooltip:dateDelivPromise.linkUrl')}
                  linkTarget="_blank"
                />
              </Label>
              <DatePicker
                aria-invalid={!!fieldState.error}
                id="dateDelivPromise"
                className="bg-white w-full"
                placeholder={t('arrival.create:form.basicInfo.dateDelivPromise.placeholder')}
                date={field.value ? DateUtil.parseYYYYMMDDToDate(field.value) : undefined}
                onDateChange={(value) => {
                  const formatted = DateUtil.formatDateToYYYYMMDD(value);
                  field.onChange(formatted ?? '');
                }}
              />
              {fieldState.error?.message && (
                <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />
      </div>
      <div className="col-span-1 md:col-start-2">
        <Controller
          name="arrivalTransInvNo"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="arrivalTransInvNo" className="text-base flex items-center gap-1">
                {t('arrival.create:form.basicInfo.arrivalTransInvNo.label')}
                <HintTooltip
                  description={t('hint-tooltip:arrivalTransInvNo.description')}
                  linkTarget="_blank"
                />
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="arrivalTransInvNo"
                placeholder={t('arrival.create:form.basicInfo.arrivalTransInvNo.placeholder')}
                value={field.value}
                onChange={field.onChange}
              />
              {fieldState.error?.message && (
                <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />
      </div>
      <div className="col-span-1 md:col-start-3">
        <Controller
          name="arrivalTransporterTypeCode"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label
                htmlFor="arrivalTransporterTypeCode"
                className="text-base flex items-center gap-1"
              >
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('arrival.create:form.basicInfo.arrivalTransporterTypeCode.label')}
                <HintTooltip
                  description={t('hint-tooltip:arrivalTransporterTypeCode.description')}
                  linkTarget="_blank"
                />
              </Label>
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={isArrivalTransporterTypeCodesLoading}
              >
                <SelectTrigger
                  aria-invalid={!!fieldState.error}
                  id="arrivalTransporterTypeCode"
                  className="bg-white w-full"
                >
                  <SelectValue
                    placeholder={t(
                      'arrival.create:form.basicInfo.arrivalTransporterTypeCode.placeholder',
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {arrivalTransporterTypeCodes.map((option) => (
                    <SelectItem key={option.code} value={option.code}>
                      {option.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.error?.message && (
                <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />
      </div>
    </div>
  );
};

export default ArrivalCreateBasicInfoSection;
