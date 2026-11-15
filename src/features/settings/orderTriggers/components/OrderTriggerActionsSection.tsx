import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AddIcon,
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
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
import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  type Control,
  Controller,
  type UseFormSetValue,
  useFieldArray,
  useWatch,
} from 'react-hook-form';
import { useItemSearch } from '../../../../shared/hooks/useItemSearch';
import { ComboboxWithResolvedValue } from '../../../../shared/parts/ComboboxWithResolvedValue';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import {
  useDelivSlipIssueMethods,
  useOptionWrappingCodes,
  usePaymentMethods,
} from '../../../../shared/systemMasters/hooks';
import { toDelivSlipIssueMethodOptions } from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import { useTransportersAllQuery } from '../../transporters/hooks';
import {
  isAddDetailLineAction,
  isDelivSlipIssueMethodAction,
  isDeliveryMethodAction,
  isEcOrderTypeAction,
  isPaymentMethodAction,
  isShippingHoldAction,
  isSpecialPackingAction,
  isUpdateValueNotRequiredAction,
} from '../constants/actionRules';
import type { InternalTriggerActionMasterDto } from '../dto';
import type { OrderTriggerEditFormType } from '../form';

interface OrderTriggerActionsSectionProps {
  control: Control<OrderTriggerEditFormType>;
  setValue: UseFormSetValue<OrderTriggerEditFormType>;
  actions: InternalTriggerActionMasterDto[];
}

const numericTypePattern = /(qty|amount|amt|price|point|fee|tax|count|num|number)/i;
const detailLineDesktopGridClass =
  'md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.8fr)_minmax(0,1.8fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_80px_80px]';

interface DetailLineValue {
  id: string;
  productCode: string;
  productName: string;
  detailNote: string;
  quantity: string;
  unitPrice: string;
}

const createDetailLineId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const createEmptyDetailLine = (): DetailLineValue => ({
  id: createDetailLineId(),
  productCode: '',
  productName: '',
  detailNote: '',
  quantity: '0',
  unitPrice: '0',
});

const parseDelimitedDetailLines = (rawValue: string): DetailLineValue[] => {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return [createEmptyDetailLine()];
  }

  const segments = trimmed.split(',');

  const lines: DetailLineValue[] = segments
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0)
    .map((segment) => {
      const parts = segment.split(':');
      const [productCode = '', productName = '', detailNote = '', fourth = '', fifth = ''] = parts;

      let quantity = '0';
      let unitPrice = '0';

      if (fourth === 'LINE_QTY') {
        quantity = fifth || '0';
      } else {
        if (fourth) {
          quantity = fourth || '0';
        }
        if (fifth) {
          unitPrice = fifth || '0';
        }
      }

      return {
        id: createDetailLineId(),
        productCode,
        productName,
        detailNote,
        quantity,
        unitPrice,
      };
    });

  return lines.length > 0 ? lines : [createEmptyDetailLine()];
};

const parseDetailLines = (updateValue?: string): DetailLineValue[] => {
  if (!updateValue) {
    return [createEmptyDetailLine()];
  }

  const trimmed = updateValue.trim();
  if (!trimmed) {
    return [createEmptyDetailLine()];
  }

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      const normalized = items.map((item) => ({
        id: typeof item?.id === 'string' ? item.id : createDetailLineId(),
        productCode: String(item?.productCode ?? ''),
        productName: String(item?.productName ?? ''),
        detailNote: String(item?.detailNote ?? ''),
        quantity: String(item?.quantity ?? '0'),
        unitPrice: String(item?.unitPrice ?? '0'),
      }));
      return normalized.length > 0 ? normalized : [createEmptyDetailLine()];
    } catch {
    }
  }

  const delimited = parseDelimitedDetailLines(trimmed);
  return delimited.length > 0 ? delimited : [createEmptyDetailLine()];
};

const serializeDetailLines = (lines: DetailLineValue[]) =>
  (lines.length > 0 ? lines : [createEmptyDetailLine()])
    .map((line) =>
      [
        line.productCode ?? '',
        line.productName ?? '',
        line.detailNote ?? '',
        line.quantity ?? '0',
        line.unitPrice ?? '0',
      ].join(':'),
    )
    .join(',');

interface DetailLineEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRemoveAction: () => void;
}

const DetailLineEditor: React.FC<DetailLineEditorProps> = ({ value, onChange, onRemoveAction }) => {
  const [detailLines, setDetailLines] = useState<DetailLineValue[]>(() => parseDetailLines(value));
  const valueRef = useRef(value);

  useEffect(() => {
    if (value !== valueRef.current) {
      const parsed = parseDetailLines(value);
      setDetailLines(parsed);
      valueRef.current = value;
    }
  }, [value]);
  const {
    itemNoList,
    displayList,
    isLoading,
    isSearching,
    handleItemNoSearchChange,
    handleItemNameSearchChange,
  } = useItemSearch();

  const itemNoOptions = useMemo(
    () =>
      displayList
        .filter((item) => !!item.code)
        .map((item) => ({
          value: item.code,
          label: item.code,
        })),
    [displayList],
  );

  const itemNameOptions = useMemo(
    () =>
      displayList
        .filter((item) => !!item.code && !!item.name)
        .map((item) => ({
          value: item.code,
          label: item.name ?? '',
        })),
    [displayList],
  );

  const updateLine = (lineIndex: number, patch: Partial<DetailLineValue>) => {
    setDetailLines((prevLines) => {
      const nextLines = [...prevLines];
      nextLines[lineIndex] = { ...nextLines[lineIndex], ...patch };
      const nextValue = serializeDetailLines(nextLines);
      valueRef.current = nextValue;
      onChange(nextValue);
      return nextLines;
    });
  };

  const addLineAfter = (lineIndex: number) => {
    setDetailLines((prevLines) => {
      const nextLines = [...prevLines];
      nextLines.splice(lineIndex + 1, 0, createEmptyDetailLine());
      const nextValue = serializeDetailLines(nextLines);
      valueRef.current = nextValue;
      onChange(nextValue);
      return nextLines;
    });
  };

  const removeLine = (lineIndex: number) => {
    setDetailLines((prevLines) => {
      if (prevLines.length <= 1) {
        onRemoveAction();
        return prevLines;
      }
      const nextLines = [...prevLines];
      nextLines.splice(lineIndex, 1);
      const nextValue = serializeDetailLines(nextLines);
      valueRef.current = nextValue;
      onChange(nextValue);
      return nextLines;
    });
  };

  return (
    <div className="space-y-0">
      {/* Keep desktop column header only; mobile uses per-field labels below. */}
      <div
        className={`grid max-md:hidden grid-cols-1 ${detailLineDesktopGridClass} md:gap-1 items-center text-sm text-gray-700 font-medium`}
      >
        <p className="justify-self-start">
          {t('setting.order-triggers:edit.actions.detailLine.header.productCode')}
        </p>
        <p className="justify-self-start">
          {t('setting.order-triggers:edit.actions.detailLine.header.productName')}
        </p>
        <p className="justify-self-start">
          {t('setting.order-triggers:edit.actions.detailLine.header.detailNote')}
        </p>
        <p className="justify-self-start">
          {t('setting.order-triggers:edit.actions.detailLine.header.quantity')}
        </p>
        <p className="justify-self-start">
          {t('setting.order-triggers:edit.actions.detailLine.header.unitPrice')}
        </p>
        <div />
        <div />
      </div>

      <div className="space-y-3">
        {detailLines.map((line, lineIndex) => (
          <div
            key={line.id}
            className={`grid grid-cols-1 gap-3 md:gap-1 md:items-start ${detailLineDesktopGridClass}`}
          >
            <div>
              <p className="mb-1 text-sm text-gray-700 md:hidden">
                {t('setting.order-triggers:edit.actions.detailLine.header.productCode')}
              </p>
              <ComboboxWithResolvedValue
                name={`detailLines.${lineIndex}.productCode`}
                placeholder={t(
                  'setting.order-triggers:edit.actions.detailLine.productCode.placeholder',
                )}
                value={line.productCode}
                onValueChange={(code) => {
                  if (!code) {
                    updateLine(lineIndex, { productCode: '', productName: '' });
                    return;
                  }
                  const selectedFromList = itemNoList.find((item) => item.code === code);
                  updateLine(lineIndex, {
                    productCode: code,
                    productName: selectedFromList?.name ?? line.productName ?? '',
                  });
                }}
                options={itemNoOptions}
                onSearchChange={handleItemNoSearchChange}
                isLoading={isLoading || isSearching}
                className="w-full"
              />
            </div>
            <div>
              <p className="mb-1 text-sm text-gray-700 md:hidden">
                {t('setting.order-triggers:edit.actions.detailLine.header.productName')}
              </p>
              <ComboboxWithResolvedValue
                name={`detailLines.${lineIndex}.productName`}
                placeholder={t(
                  'setting.order-triggers:edit.actions.detailLine.productName.placeholder',
                )}
                value={line.productCode}
                onValueChange={(code) => {
                  if (!code) {
                    updateLine(lineIndex, { productCode: '', productName: '' });
                    return;
                  }
                  const selectedFromList = itemNoList.find((item) => item.code === code);
                  updateLine(lineIndex, {
                    productCode: selectedFromList?.code ?? code,
                    productName: selectedFromList?.name ?? '',
                  });
                }}
                options={itemNameOptions}
                onSearchChange={handleItemNameSearchChange}
                isLoading={isLoading || isSearching}
                className="w-full"
              />
            </div>
            <div>
              <p className="mb-1 text-sm text-gray-700 md:hidden">
                {t('setting.order-triggers:edit.actions.detailLine.header.detailNote')}
              </p>
              <Input
                value={line.detailNote}
                className="bg-white w-full"
                onChange={(event) => updateLine(lineIndex, { detailNote: event.target.value })}
              />
            </div>
            <div>
              <p className="mb-1 text-sm text-gray-700 md:hidden">
                {t('setting.order-triggers:edit.actions.detailLine.header.quantity')}
              </p>
              <Input
                value={line.quantity}
                className="bg-white w-full"
                type="number"
                step={1}
                onChange={(event) => updateLine(lineIndex, { quantity: event.target.value })}
              />
            </div>
            <div>
              <p className="mb-1 text-sm text-gray-700 md:hidden">
                {t('setting.order-triggers:edit.actions.detailLine.header.unitPrice')}
              </p>
              <Input
                value={line.unitPrice}
                className="bg-white w-full"
                type="number"
                step={1}
                onChange={(event) => updateLine(lineIndex, { unitPrice: event.target.value })}
              />
            </div>
            <Button
              type="button"
              className="whitespace-nowrap w-full"
              onClick={() => addLineAfter(lineIndex)}
            >
              {t('setting.order-triggers:edit.actions.detailLine.add')}
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="whitespace-nowrap w-full"
              onClick={() => removeLine(lineIndex)}
            >
              {t('setting.order-triggers:edit.actions.detailLine.delete')}
            </Button>
          </div>
        ))}
      </div>

      <p className="mt-3 text-sm text-red-500">
        {t('setting.order-triggers:edit.actions.detailLine.hint')}
      </p>
    </div>
  );
};

interface ActionNameFieldProps {
  actions: InternalTriggerActionMasterDto[];
  control: Control<OrderTriggerEditFormType>;
  index: number;
  setValue: UseFormSetValue<OrderTriggerEditFormType>;
}

const ActionNameField: React.FC<ActionNameFieldProps> = ({ actions, control, index, setValue }) => {
  return (
    <Controller
      name={`triggerActions.${index}.actionNameSys`}
      control={control}
      render={({ field: fieldController, fieldState }) => (
        <div className="flex flex-col">
          <Label
            htmlFor={`triggerActions.${index}.actionNameSys`}
            className="text-base flex items-center gap-1"
          >
            <span className="inline-flex items-center gap-1">
              {t('setting.order-triggers:edit.actions.action.label')}
              <HintTooltipAuto i18nKey="setting.order-triggers:edit.actions.action.label" />
            </span>
          </Label>
          <Select
            value={fieldController.value}
            onValueChange={(value) => {
              fieldController.onChange(value);
              const selectedAction = actions.find((action) => action.actionNameSys === value);
              setValue(
                `triggerActions.${index}.updateValue`,
                isAddDetailLineAction(value, selectedAction?.actionName)
                  ? serializeDetailLines([createEmptyDetailLine()])
                  : '',
              );
            }}
          >
            <SelectTrigger
              aria-invalid={!!fieldState.error}
              id={`triggerActions.${index}.actionNameSys`}
              className="bg-white"
            >
              <SelectValue
                placeholder={t('setting.order-triggers:edit.actions.action.placeholder')}
              />
            </SelectTrigger>
            <SelectContent>
              {actions.map((action) => (
                <SelectItem key={action.actionNameSys} value={action.actionNameSys}>
                  {action.actionName}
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
  );
};

interface UpdateValueFieldProps {
  actions: InternalTriggerActionMasterDto[];
  control: Control<OrderTriggerEditFormType>;
  optionWrappingCodes: Array<{ code: string; name: string }>;
  index: number;
  isAddDetailLine: boolean;
  onRemoveAction: () => void;
  paymentMethods: Array<{ code: string; name: string }>;
  selectedAction: string;
  transporters: Array<{ code: string; name: string }>;
  delivSlipIssueMethodOptions: Array<{ code: string; label: string }>;
}

const UpdateValueField: React.FC<UpdateValueFieldProps> = ({
  actions,
  control,
  optionWrappingCodes,
  index,
  isAddDetailLine,
  onRemoveAction,
  paymentMethods,
  selectedAction,
  transporters,
  delivSlipIssueMethodOptions,
}) => {
  const selectedActionMaster = actions.find((action) => action.actionNameSys === selectedAction);
  const disabledUpdateValue = isShippingHoldAction(
    selectedAction,
    selectedActionMaster?.actionName,
  );
  const isUpdateValueRequired =
    selectedAction !== '' &&
    !isUpdateValueNotRequiredAction(selectedAction, selectedActionMaster?.actionName);
  const isDelivSlipIssueMethod = isDelivSlipIssueMethodAction(
    selectedAction,
    selectedActionMaster?.actionName,
  );
  const isSpecialPacking = isSpecialPackingAction(selectedAction, selectedActionMaster?.actionName);
  const isNumericType = numericTypePattern.test(selectedAction ?? '');

  return (
    <Controller
      name={`triggerActions.${index}.updateValue`}
      control={control}
      render={({ field: fieldController, fieldState }) => {
        const updateValueField = (() => {
          if (isAddDetailLine) {
            return (
              <DetailLineEditor
                value={fieldController.value}
                onChange={fieldController.onChange}
                onRemoveAction={onRemoveAction}
              />
            );
          }
          if (isDeliveryMethodAction(selectedAction)) {
            return (
              <Select
                value={fieldController.value}
                onValueChange={fieldController.onChange}
                disabled={disabledUpdateValue}
              >
                <SelectTrigger
                  aria-invalid={!!fieldState.error}
                  id={`triggerActions.${index}.updateValue`}
                  className={disabledUpdateValue ? 'bg-gray-100' : 'bg-white'}
                >
                  <SelectValue
                    placeholder={t('setting.order-triggers:edit.actions.updateValue.placeholder')}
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
          if (isDelivSlipIssueMethod) {
            return (
              <Select
                value={fieldController.value}
                onValueChange={fieldController.onChange}
                disabled={disabledUpdateValue}
              >
                <SelectTrigger
                  aria-invalid={!!fieldState.error}
                  id={`triggerActions.${index}.updateValue`}
                  className={disabledUpdateValue ? 'bg-gray-100' : 'bg-white'}
                >
                  <SelectValue
                    placeholder={t(
                      'setting.order-triggers:edit.actions.delivSlipIssueMethod.placeholder',
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {delivSlipIssueMethodOptions.map((option) => (
                    <SelectItem key={option.code} value={option.code}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            );
          }
          if (isPaymentMethodAction(selectedAction)) {
            return (
              <Select
                value={fieldController.value}
                onValueChange={fieldController.onChange}
                disabled={disabledUpdateValue}
              >
                <SelectTrigger
                  aria-invalid={!!fieldState.error}
                  id={`triggerActions.${index}.updateValue`}
                  className={disabledUpdateValue ? 'bg-gray-100' : 'bg-white'}
                >
                  <SelectValue
                    placeholder={t('setting.order-triggers:edit.actions.updateValue.placeholder')}
                  />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((paymentMethod) => (
                    <SelectItem key={paymentMethod.code} value={paymentMethod.code}>
                      {paymentMethod.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            );
          }
          if (isEcOrderTypeAction(selectedAction)) {
            return (
              <Select
                value={fieldController.value}
                onValueChange={fieldController.onChange}
                disabled={disabledUpdateValue}
              >
                <SelectTrigger
                  aria-invalid={!!fieldState.error}
                  id={`triggerActions.${index}.updateValue`}
                  className={disabledUpdateValue ? 'bg-gray-100' : 'bg-white'}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="120">
                    {t('setting.order-triggers:edit.actions.ecOrderType.120')}
                  </SelectItem>
                  <SelectItem value="121">
                    {t('setting.order-triggers:edit.actions.ecOrderType.121')}
                  </SelectItem>
                </SelectContent>
              </Select>
            );
          }
          if (isSpecialPacking) {
            const selectedValue =
              typeof fieldController.value === 'string' ? fieldController.value : '';
            const selectedOptionExists =
              selectedValue.length > 0 &&
              optionWrappingCodes.some((option) => option.code === selectedValue);
            const specialPackingOptions = selectedOptionExists
              ? optionWrappingCodes
              : selectedValue
                ? [{ code: selectedValue, name: selectedValue }, ...optionWrappingCodes]
                : optionWrappingCodes;

            return (
              <Select
                value={fieldController.value}
                onValueChange={fieldController.onChange}
                disabled={disabledUpdateValue}
              >
                <SelectTrigger
                  aria-invalid={!!fieldState.error}
                  id={`triggerActions.${index}.updateValue`}
                  className={disabledUpdateValue ? 'bg-gray-100' : 'bg-white'}
                >
                  <SelectValue
                    placeholder={t('setting.order-triggers:edit.actions.specialPacking.select')}
                  />
                </SelectTrigger>
                <SelectContent>
                  {specialPackingOptions.map((option) => (
                    <SelectItem key={option.code} value={option.code}>
                      {option.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            );
          }
          return (
            <Input
              aria-invalid={!!fieldState.error}
              id={`triggerActions.${index}.updateValue`}
              value={fieldController.value}
              onChange={fieldController.onChange}
              placeholder={t('setting.order-triggers:edit.actions.updateValue.placeholder')}
              className={disabledUpdateValue ? 'bg-gray-100' : 'bg-white'}
              type={isNumericType ? 'number' : 'text'}
              disabled={disabledUpdateValue}
            />
          );
        })();

        return (
          <div className="flex flex-col">
            <Label
              htmlFor={`triggerActions.${index}.updateValue`}
              className="text-base flex items-center gap-1"
            >
              {isUpdateValueRequired && (
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
              )}
              {isAddDetailLine ? (
                t('setting.order-triggers:edit.actions.detailLine.label')
              ) : (
                <>
                  {t('setting.order-triggers:edit.actions.updateValue.label')}
                  <HintTooltip
                    description={t('hint-tooltip:updateValue.description')}
                    linkLabel={t('hint-tooltip:updateValue.linkLabel')}
                    linkUrl={t('hint-tooltip:updateValue.linkUrl')}
                    linkTarget="_blank"
                  />
                </>
              )}
            </Label>

            <div className={isAddDetailLine ? 'mt-1' : ''}>{updateValueField}</div>

            {fieldState.error?.message && (
              <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
            )}
          </div>
        );
      }}
    />
  );
};

interface TriggerActionRowProps {
  actions: InternalTriggerActionMasterDto[];
  control: Control<OrderTriggerEditFormType>;
  index: number;
  optionWrappingCodes: Array<{ code: string; name: string }>;
  onRemoveAction: () => void;
  paymentMethods: Array<{ code: string; name: string }>;
  selectedAction: string;
  setValue: UseFormSetValue<OrderTriggerEditFormType>;
  transporters: Array<{ code: string; name: string }>;
  delivSlipIssueMethodOptions: Array<{ code: string; label: string }>;
}

const TriggerActionRow: React.FC<TriggerActionRowProps> = ({
  actions,
  control,
  index,
  optionWrappingCodes,
  onRemoveAction,
  paymentMethods,
  selectedAction,
  setValue,
  transporters,
  delivSlipIssueMethodOptions,
}) => {
  const selectedActionMaster = actions.find((action) => action.actionNameSys === selectedAction);
  const isAddDetailLine = isAddDetailLineAction(selectedAction, selectedActionMaster?.actionName);

  return (
    <div className="rounded bg-white flex flex-col md:flex-row w-full border border-solid border-gray-200">
      <div className="grow p-4">
        <div
          className={
            isAddDetailLine ? 'space-y-4' : 'flex flex-col gap-4 md:flex-row md:items-start'
          }
        >
          <div className={isAddDetailLine ? 'w-full' : 'w-full md:w-[30%]'}>
            <ActionNameField
              actions={actions}
              control={control}
              index={index}
              setValue={setValue}
            />
          </div>

          <div className={isAddDetailLine ? 'w-full' : 'w-full md:w-[70%]'}>
            <UpdateValueField
              actions={actions}
              control={control}
              index={index}
              isAddDetailLine={isAddDetailLine}
              optionWrappingCodes={optionWrappingCodes}
              onRemoveAction={onRemoveAction}
              paymentMethods={paymentMethods}
              selectedAction={selectedAction}
              transporters={transporters}
              delivSlipIssueMethodOptions={delivSlipIssueMethodOptions}
            />
          </div>
        </div>
      </div>

      <div className="set-item-delete-strip max-md:w-full max-md:shrink-0 max-md:border-t max-md:border-gray-300 md:self-stretch">
        <button
          type="button"
          className="flex w-8 shrink-0 items-center justify-center self-stretch border-l hover:bg-red-50 bg-transparent border-0 max-md:w-full max-md:border-0 max-md:py-3.5 max-md:min-h-[44px] max-md:rounded-b max-md:text-center md:h-full"
          onClick={onRemoveAction}
          aria-label={t('setting.order-triggers:edit.actions.delete')}
        >
          <span className="relative w-fit md:rotate-[90.00deg] [font-family:'FOT-UDKakugo\\_Large_Pr6N-M',Helvetica] text-red-500 text-sm max-md:text-sm max-md:font-medium max-md:inline-block">
            {t('setting.order-triggers:edit.actions.delete')}
          </span>
        </button>
      </div>
    </div>
  );
};

const OrderTriggerActionsSection: React.FC<OrderTriggerActionsSectionProps> = ({
  control,
  setValue,
  actions,
}) => {
  const [minCountMessage, setMinCountMessage] = useState('');
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'triggerActions',
  });
  const watchedActions = useWatch({ control, name: 'triggerActions' }) ?? [];
  const { data: transporters = [] } = useTransportersAllQuery();
  const { paymentMethods } = usePaymentMethods();
  const { delivSlipIssueMethods } = useDelivSlipIssueMethods();
  const { optionWrappingCodes } = useOptionWrappingCodes();
  const delivSlipIssueMethodOptions = useMemo(
    () =>
      toDelivSlipIssueMethodOptions({
        methods: delivSlipIssueMethods,
        t,
        translationPrefix: 'setting.order-triggers:edit.actions.delivSlipIssueMethod',
      }),
    [delivSlipIssueMethods],
  );

  const [pendingRemoveActionIndex, setPendingRemoveActionIndex] = useState<number | null>(null);

  const handleAddAction = () => {
    setMinCountMessage('');
    append({
      actionNameSys: '',
      updateValue: '',
    });
  };

  const openRemoveActionDialog = (index: number) => {
    if (fields.length <= 1) {
      setMinCountMessage(t('setting.order-triggers:form.actions.validation.min'));
      return;
    }
    setMinCountMessage('');
    setPendingRemoveActionIndex(index);
  };

  const confirmRemoveAction = () => {
    if (pendingRemoveActionIndex !== null) {
      remove(pendingRemoveActionIndex);
      setPendingRemoveActionIndex(null);
    }
  };

  return (
    <AccordionItem value="actions">
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('setting.order-triggers:edit.actions.title')}
          <HintTooltipAuto i18nKey="setting.order-triggers:edit.actions.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-4">
          {minCountMessage && <p className="text-sm text-red-500">{minCountMessage}</p>}
          <p className="text-sm text-gray-600">
            {t('setting.order-triggers:edit.actions.description')}
          </p>

          <div className="bg-gray-50 p-4 rounded-lg space-y-4">
            {fields.map((field, index) => (
              <TriggerActionRow
                key={field.id}
                actions={actions}
                control={control}
                index={index}
                onRemoveAction={() => openRemoveActionDialog(index)}
                optionWrappingCodes={optionWrappingCodes}
                paymentMethods={paymentMethods}
                selectedAction={watchedActions[index]?.actionNameSys ?? ''}
                setValue={setValue}
                transporters={transporters}
                delivSlipIssueMethodOptions={delivSlipIssueMethodOptions}
              />
            ))}

            <Button type="button" variant="outline" onClick={handleAddAction}>
              <AddIcon className="h-4 w-4 mr-2" />
              {t('setting.order-triggers:edit.actions.add')}
            </Button>
          </div>
        </div>

        {pendingRemoveActionIndex !== null && (
          <Dialog
            open={true}
            onOpenChange={(open) => {
              if (!open) setPendingRemoveActionIndex(null);
            }}
          >
            <DialogContent className="w-100 text-center" showCloseButton={true}>
              <DialogTitle>{t('setting.order-triggers:rowDeleteConfirm.title')}</DialogTitle>
              <DialogFooter className="mt-4 flex justify-center">
                <div className="flex justify-center w-full gap-4">
                  <Button
                    className="w-1/2"
                    variant="outline"
                    onClick={() => setPendingRemoveActionIndex(null)}
                  >
                    {t('setting.order-triggers:rowDeleteConfirm.cancel')}
                  </Button>
                  <Button className="w-1/2" variant="destructive" onClick={confirmRemoveAction}>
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

export default OrderTriggerActionsSection;
