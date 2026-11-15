import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AddIcon,
  ArrowMergeIcon,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useState } from 'react';
import {
  type Control,
  Controller,
  type UseFormSetValue,
  useFieldArray,
  useWatch,
} from 'react-hook-form';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { usePaymentMethods } from '../../../../shared/systemMasters/hooks';
import { useTransportersAllQuery } from '../../transporters/hooks';
import { getDefaultCompareValueBySubject } from '../conditionDefaultValue';
import {
  DEFAULT_COMPARE_VALUE,
  NUMERIC_COMPARISON_NAME_SYS_SET,
  NUMERIC_ONLY_COMPARISON_NAME_SYS_SET,
  NUMERIC_STEPPER_SUBJECT_NAME_SYS_SET,
  isNumericStepperSubjectName,
} from '../constants/subjectRules';
import type { InternalTriggerConditionMasterDto, InternalTriggerSubjectDto } from '../dto';
import type { OrderTriggerEditFormType } from '../form';

interface OrderTriggerConditionsSectionProps {
  control: Control<OrderTriggerEditFormType>;
  setValue: UseFormSetValue<OrderTriggerEditFormType>;
  conditions: InternalTriggerConditionMasterDto[];
  subjects: InternalTriggerSubjectDto[];
}

const compareValueNotRequiredComparison = new Set(['stringNotEmpty']);
const compareValueNumericTypePattern = /(qty|amount|amt|price|point|fee|tax|count|num|number)/i;

const isCompareValueNotRequired = (conditionNameSys?: string, comparisonName?: string) => {
  const sys = conditionNameSys ?? '';
  const normalized = `${sys} ${comparisonName ?? ''}`.toLowerCase();
  if (compareValueNotRequiredComparison.has(sys)) {
    return true;
  }
  return normalized.includes('null') || normalized.includes('empty');
};

const OrderTriggerConditionsSection: React.FC<OrderTriggerConditionsSectionProps> = ({
  control,
  setValue,
  conditions,
  subjects,
}) => {
  const [minCountMessage, setMinCountMessage] = useState('');
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'triggerConditions',
  });
  const watchedConditions = useWatch({ control, name: 'triggerConditions' }) ?? [];
  const { data: transporters = [] } = useTransportersAllQuery();
  const { paymentMethods } = usePaymentMethods();

  useEffect(() => {
    watchedConditions.forEach((condition, index) => {
      if (condition?.subjectNameSys === 'addressError') {
        if (condition.conditionNameSys !== 'equalTo') {
          setValue(`triggerConditions.${index}.conditionNameSys`, 'equalTo');
        }
        if (condition.compareValue !== DEFAULT_COMPARE_VALUE) {
          setValue(`triggerConditions.${index}.compareValue`, DEFAULT_COMPARE_VALUE);
        }
      }
    });
  }, [setValue, watchedConditions]);

  const [pendingRemoveConditionIndex, setPendingRemoveConditionIndex] = useState<number | null>(
    null,
  );

  const handleAddCondition = () => {
    setMinCountMessage('');
    append({
      subjectNameSys: '',
      compareValue: '',
      conditionNameSys: '',
    });
  };

  const openRemoveConditionDialog = (index: number) => {
    if (fields.length <= 1) {
      setMinCountMessage(t('setting.order-triggers:form.conditions.validation.min'));
      return;
    }
    setMinCountMessage('');
    setPendingRemoveConditionIndex(index);
  };

  const confirmRemoveCondition = () => {
    if (pendingRemoveConditionIndex !== null) {
      remove(pendingRemoveConditionIndex);
      setPendingRemoveConditionIndex(null);
    }
  };

  return (
    <AccordionItem value="conditions">
      <AccordionTrigger iconPosition="end" className="text-md font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('setting.order-triggers:edit.conditions.title')}
          <HintTooltipAuto i18nKey="setting.order-triggers:edit.conditions.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-4">
          {minCountMessage && <p className="text-sm text-red-500">{minCountMessage}</p>}
          <p className="text-sm text-gray-600">
            {t('setting.order-triggers:edit.conditions.description')}
          </p>

          <div className="bg-gray-50 p-4 rounded-lg space-y-4">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="rounded bg-white flex flex-col md:flex-row w-full border border-solid border-gray-200"
              >
                <div className="flex-1 p-4">
                  <div className="flex items-start gap-4 max-md:flex-col">
                    <div className="w-full md:flex-1">
                      <Controller
                        name={`triggerConditions.${index}.subjectNameSys`}
                        control={control}
                        render={({ field: fieldController, fieldState }) => (
                          <div className="flex flex-col">
                            <Label
                              htmlFor={`triggerConditions.${index}.subjectNameSys`}
                              className="text-base flex items-center gap-1"
                            >
                              <span className="inline-flex items-center gap-1">
                                {t('setting.order-triggers:edit.conditions.subject.label')}
                                <HintTooltipAuto i18nKey="setting.order-triggers:edit.conditions.subject.label" />
                              </span>
                            </Label>
                            <Select
                              value={fieldController.value}
                              onValueChange={(value) => {
                                fieldController.onChange(value);
                                const defaultCompareValue = getDefaultCompareValueBySubject(
                                  value,
                                  subjects,
                                );
                                setValue(
                                  `triggerConditions.${index}.compareValue`,
                                  defaultCompareValue,
                                );
                                if (value === 'addressError') {
                                  setValue(
                                    `triggerConditions.${index}.conditionNameSys`,
                                    'equalTo',
                                  );
                                }
                              }}
                            >
                              <SelectTrigger
                                aria-invalid={!!fieldState.error}
                                id={`triggerConditions.${index}.subjectNameSys`}
                                className="bg-white"
                              >
                                <SelectValue
                                  placeholder={t(
                                    'setting.order-triggers:edit.conditions.subject.placeholder',
                                  )}
                                />
                              </SelectTrigger>
                              <SelectContent>
                                {subjects.map((subject) => (
                                  <SelectItem
                                    key={subject.subjectNameSys}
                                    value={subject.subjectNameSys}
                                  >
                                    {subject.subjectName}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {fieldState.error?.message && (
                              <p className="mt-1 text-sm text-red-500">
                                {fieldState.error.message}
                              </p>
                            )}
                          </div>
                        )}
                      />
                    </div>

                    <div className="flex items-center justify-center max-md:w-full max-md:py-1 md:px-2 md:pt-6">
                      <ArrowMergeIcon className="w-5 h-5 text-gray-500" />
                    </div>

                    <div className="w-full md:flex-1">
                      <Controller
                        name={`triggerConditions.${index}.compareValue`}
                        control={control}
                        render={({ field: fieldController, fieldState }) => (
                          <div className="flex flex-col">
                            <Label
                              htmlFor={`triggerConditions.${index}.compareValue`}
                              className="text-base flex items-center gap-1"
                            >
                              <span className="inline-flex items-center gap-1">
                                {t('setting.order-triggers:edit.conditions.value.label')}
                                <HintTooltipAuto i18nKey="setting.order-triggers:edit.conditions.value.label" />
                              </span>
                            </Label>
                            {(() => {
                              const current = watchedConditions[index];
                              const selectedSubject = current?.subjectNameSys;
                              const selectedCondition = current?.conditionNameSys;
                              const selectedConditionMaster = conditions.find(
                                (condition) => condition.comparisonNameSys === selectedCondition,
                              );
                              const selectedSubjectMaster = subjects.find(
                                (subject) => subject.subjectNameSys === selectedSubject,
                              );
                              const compareValueNotRequired = isCompareValueNotRequired(
                                selectedCondition,
                                selectedConditionMaster?.comparisonName,
                              );
                              const isNumericType =
                                NUMERIC_STEPPER_SUBJECT_NAME_SYS_SET.has(selectedSubject ?? '') ||
                                compareValueNumericTypePattern.test(selectedSubject ?? '') ||
                                isNumericStepperSubjectName(
                                  selectedSubjectMaster?.subjectName ?? '',
                                );

                              if (selectedSubject === 'deliveryMethod') {
                                return (
                                  <Select
                                    value={fieldController.value}
                                    onValueChange={fieldController.onChange}
                                  >
                                    <SelectTrigger
                                      aria-invalid={!!fieldState.error}
                                      id={`triggerConditions.${index}.compareValue`}
                                      className="bg-white"
                                    >
                                      <SelectValue
                                        placeholder={t(
                                          'setting.order-triggers:edit.conditions.value.deliveryMethodPlaceholder',
                                        )}
                                      />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {transporters.map((transporter) => (
                                        <SelectItem key={transporter.code} value={transporter.code}>
                                          {transporter.name}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                );
                              }

                              if (compareValueNotRequired) {
                                return (
                                  <Input
                                    aria-invalid={!!fieldState.error}
                                    id={`triggerConditions.${index}.compareValue`}
                                    value={fieldController.value}
                                    onChange={fieldController.onChange}
                                    className="bg-white"
                                    disabled
                                  />
                                );
                              }

                              if (selectedSubject === 'paymentMethodCode') {
                                return (
                                  <Select
                                    value={fieldController.value}
                                    onValueChange={fieldController.onChange}
                                  >
                                    <SelectTrigger
                                      aria-invalid={!!fieldState.error}
                                      id={`triggerConditions.${index}.compareValue`}
                                      className="bg-white"
                                    >
                                      <SelectValue
                                        placeholder={t(
                                          'setting.order-triggers:edit.conditions.value.paymentMethodPlaceholder',
                                        )}
                                      />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {paymentMethods.map((paymentMethod) => (
                                        <SelectItem
                                          key={paymentMethod.code}
                                          value={paymentMethod.code}
                                        >
                                          {paymentMethod.name}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                );
                              }

                              if (selectedSubject === 'ecOrderTypeCode') {
                                return (
                                  <Select
                                    value={fieldController.value}
                                    onValueChange={fieldController.onChange}
                                  >
                                    <SelectTrigger
                                      aria-invalid={!!fieldState.error}
                                      id={`triggerConditions.${index}.compareValue`}
                                      className="bg-white"
                                    >
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="120">
                                        {t(
                                          'setting.order-triggers:edit.conditions.value.ecOrderType.120',
                                        )}
                                      </SelectItem>
                                      <SelectItem value="121">
                                        {t(
                                          'setting.order-triggers:edit.conditions.value.ecOrderType.121',
                                        )}
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                );
                              }

                              if (selectedSubject === 'addressError') {
                                return (
                                  <Input
                                    aria-invalid={!!fieldState.error}
                                    id={`triggerConditions.${index}.compareValue`}
                                    value={fieldController.value}
                                    onChange={fieldController.onChange}
                                    className="bg-gray-100"
                                    disabled
                                  />
                                );
                              }

                              if (isNumericType) {
                                return (
                                  <Input
                                    aria-invalid={!!fieldState.error}
                                    id={`triggerConditions.${index}.compareValue`}
                                    value={fieldController.value}
                                    onChange={fieldController.onChange}
                                    placeholder={t(
                                      'setting.order-triggers:edit.conditions.value.placeholder',
                                    )}
                                    className="bg-white"
                                    type="number"
                                    step={1}
                                  />
                                );
                              }

                              return (
                                <Input
                                  aria-invalid={!!fieldState.error}
                                  id={`triggerConditions.${index}.compareValue`}
                                  value={fieldController.value}
                                  onChange={fieldController.onChange}
                                  placeholder={t(
                                    'setting.order-triggers:edit.conditions.value.placeholder',
                                  )}
                                  className="bg-white"
                                />
                              );
                            })()}
                            {fieldState.error?.message && (
                              <p className="mt-1 text-sm text-red-500">
                                {fieldState.error.message}
                              </p>
                            )}
                          </div>
                        )}
                      />
                    </div>

                    <div className="w-full md:flex-1">
                      <Controller
                        name={`triggerConditions.${index}.conditionNameSys`}
                        control={control}
                        render={({ field: fieldController, fieldState }) => {
                          const currentSubject = watchedConditions[index]?.subjectNameSys;
                          const subjectMaster = subjects.find(
                            (s) => s.subjectNameSys === currentSubject,
                          );
                          const isNumericSubject =
                            currentSubject &&
                            (NUMERIC_STEPPER_SUBJECT_NAME_SYS_SET.has(currentSubject) ||
                              compareValueNumericTypePattern.test(currentSubject) ||
                              isNumericStepperSubjectName(subjectMaster?.subjectName ?? ''));
                          const conditionsForSelect = currentSubject
                            ? conditions.filter((c) =>
                                currentSubject === 'addressError'
                                  ? c.comparisonNameSys === 'equalTo'
                                  : isNumericSubject
                                    ? NUMERIC_COMPARISON_NAME_SYS_SET.has(c.comparisonNameSys)
                                    : !NUMERIC_ONLY_COMPARISON_NAME_SYS_SET.has(
                                        c.comparisonNameSys,
                                      ),
                              )
                            : conditions;
                          return (
                            <div className="flex flex-col">
                              <Label
                                htmlFor={`triggerConditions.${index}.conditionNameSys`}
                                className="text-base flex items-center gap-1"
                              >
                                <span className="inline-flex items-center gap-1">
                                  {t('setting.order-triggers:edit.conditions.condition.label')}
                                  <HintTooltipAuto i18nKey="setting.order-triggers:edit.conditions.condition.label" />
                                </span>
                              </Label>
                              <Select
                                value={fieldController.value}
                                onValueChange={(value) => {
                                  fieldController.onChange(value);
                                  const selectedConditionMaster = conditions.find(
                                    (condition) => condition.comparisonNameSys === value,
                                  );
                                  if (
                                    isCompareValueNotRequired(
                                      value,
                                      selectedConditionMaster?.comparisonName,
                                    )
                                  ) {
                                    setValue(`triggerConditions.${index}.compareValue`, '');
                                  }
                                }}
                                disabled={
                                  watchedConditions[index]?.subjectNameSys === 'addressError'
                                }
                              >
                                <SelectTrigger
                                  aria-invalid={!!fieldState.error}
                                  id={`triggerConditions.${index}.conditionNameSys`}
                                  className="bg-white"
                                >
                                  <SelectValue
                                    placeholder={t(
                                      'setting.order-triggers:edit.conditions.condition.placeholder',
                                    )}
                                  />
                                </SelectTrigger>
                                <SelectContent>
                                  {conditionsForSelect.map((condition) => (
                                    <SelectItem
                                      key={condition.comparisonNameSys}
                                      value={condition.comparisonNameSys}
                                    >
                                      {condition.comparisonName}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {fieldState.error?.message && (
                                <p className="mt-1 text-sm text-red-500">
                                  {fieldState.error.message}
                                </p>
                              )}
                            </div>
                          );
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="set-item-delete-strip max-md:w-full max-md:shrink-0 max-md:border-t max-md:border-gray-300 md:self-stretch">
                  <button
                    type="button"
                    className="flex w-8 shrink-0 items-center justify-center self-stretch border-l hover:bg-red-50 bg-transparent border-0 max-md:w-full max-md:border-0 max-md:py-3.5 max-md:min-h-[44px] max-md:rounded-b max-md:text-center md:h-full"
                    onClick={() => openRemoveConditionDialog(index)}
                    aria-label={t('setting.order-triggers:edit.conditions.delete')}
                  >
                    <span className="relative w-fit md:rotate-[90.00deg] [font-family:'FOT-UDKakugo\\_Large_Pr6N-M',Helvetica] text-red-500 text-sm max-md:text-sm max-md:font-medium max-md:inline-block">
                      {t('setting.order-triggers:edit.conditions.delete')}
                    </span>
                  </button>
                </div>
              </div>
            ))}

            <Button type="button" variant="outline" onClick={handleAddCondition}>
              <AddIcon className="h-4 w-4 mr-2" />
              {t('setting.order-triggers:edit.conditions.add')}
            </Button>
          </div>
        </div>

        {pendingRemoveConditionIndex !== null && (
          <Dialog
            open={true}
            onOpenChange={(open) => {
              if (!open) setPendingRemoveConditionIndex(null);
            }}
          >
            <DialogContent className="w-100 text-center" showCloseButton={true}>
              <DialogTitle>{t('setting.order-triggers:rowDeleteConfirm.title')}</DialogTitle>
              <DialogFooter className="mt-4 flex justify-center">
                <div className="flex justify-center w-full gap-4">
                  <Button
                    className="w-1/2"
                    variant="outline"
                    onClick={() => setPendingRemoveConditionIndex(null)}
                  >
                    {t('setting.order-triggers:rowDeleteConfirm.cancel')}
                  </Button>
                  <Button className="w-1/2" variant="destructive" onClick={confirmRemoveCondition}>
                    {t('setting.order-triggers:rowDeleteConfirm.confirm')}
                  </Button>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </AccordionContent>
    </AccordionItem>
  );
};

export default OrderTriggerConditionsSection;
