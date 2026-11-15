import {
  Badge,
  BarcodeIcon,
  DatePicker,
  HintTooltip,
  Input,
  Label,
  Separator,
  Switch,
} from '@acme/design-system';
import { t } from 'i18next';
import { type Control, Controller, type UseFormSetValue, useWatch } from 'react-hook-form';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { ItemThumbnail } from '../../../../shared/parts/ItemImage';
import { DateUtil } from '../../../../utils/dateUtil';
import type { InternalGetItemInfoResponseDto } from '../../../items/dtos/item-dto';
import type { ItemPOPlanDto } from '../../dtos/arrival-plan-dto';
import type { UpdateArrivalPlanFormType } from '../../form';

type ItemSectionProps = {
  control: Control<UpdateArrivalPlanFormType>;
  setValue: UseFormSetValue<UpdateArrivalPlanFormType>;
  plan: ItemPOPlanDto;
  itemDetail?: InternalGetItemInfoResponseDto;
  readOnly?: boolean;
};

const ArrivalPlanUpdateItemSection: React.FC<ItemSectionProps> = ({
  control,
  setValue,
  plan,
  itemDetail,
  readOnly = false,
}) => {
  const daysBeforeShippingDeadline = itemDetail?.daysBeforeShippingDeadline ?? undefined;
  const watchedShippingDeadline = useWatch({
    control,
    name: 'item.dateShippingDeadline',
  }) as string | undefined;

  return (
    <div className="space-y-6">
      <div className="text-base font-semibold mb-4">{t('arrival.create:form.items.title')}</div>

      <div className="grid gap-4">
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="grid min-w-0 gap-4">
            {/* Item Code / Logistics ID */}
            <div className="grid min-w-0 grid-cols-1 items-start gap-2 md:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)] md:items-center">
              <Label className="text-base flex items-center whitespace-nowrap justify-start text-left">
                <span className="inline-flex items-center gap-1">
                  {t('arrival.create:form.items.itemNo.label')}
                  <HintTooltipAuto i18nKey="arrival.create:form.items.itemNo.label" />
                </span>
              </Label>
              <div className="w-full min-w-0">
                <Controller
                  name="item.itemNo"
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="item.itemNo"
                      placeholder={t('arrival.create:form.items.itemNo.placeholder')}
                      value={field.value || ''}
                      disabled
                      className="w-full bg-gray-100 text-gray-600 cursor-not-allowed"
                    />
                  )}
                />
              </div>
              <div className="relative w-full min-w-0">
                <Input
                  value={plan.gtinCode || ''}
                  disabled
                  className="w-full bg-gray-100 text-gray-600 cursor-not-allowed pl-8"
                  style={{ paddingLeft: '2rem' }}
                />
                <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none">
                  <BarcodeIcon className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Item Name */}
            <div className="grid min-w-0 grid-cols-1 items-start gap-2 md:grid-cols-[8rem_minmax(0,1fr)] md:items-center">
              <Label className="text-base flex items-center whitespace-nowrap justify-start text-left">
                <span className="inline-flex items-center gap-1">
                  {t('arrival.create:form.items.itemName.label')}
                  <HintTooltipAuto i18nKey="arrival.create:form.items.itemName.label" />
                </span>
              </Label>
              <div className="w-full min-w-0">
                <Controller
                  name="item.itemName"
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="item.itemName"
                      placeholder={t('arrival.create:form.items.itemName.placeholder')}
                      value={field.value || ''}
                      disabled
                      className="w-full bg-gray-100 text-gray-600 cursor-not-allowed"
                    />
                  )}
                />
              </div>
            </div>
          </div>

          {/* Image */}
          <div className="w-24 shrink-0 md:justify-self-end">
            <ItemThumbnail
              salesPageURL={plan.salesPageURL}
              itemTypeCode={undefined}
              displayItemName={plan.itemName || plan.itemNo}
            />
          </div>
        </div>

        {/* Qty + Lot + PackageId */}
        <div className="grid grid-cols-1 gap-4 mt-2 md:grid-cols-4">
          <div>
            <Label className="text-base flex items-center gap-1">
              {t('arrival.create:form.items.qtyPOOrigin.label')}
              <HintTooltip
                description={t('hint-tooltip:qtyPOOrigin.description')}
                linkTarget="_blank"
              />
            </Label>
            <Controller
              name="item.qtyPOOrigin"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="item.qtyPOOrigin"
                    type="number"
                    min={1}
                    placeholder={t('arrival.create:form.items.qtyPOOrigin.placeholder')}
                    value={field.value?.toString() ?? ''}
                    onChange={(event) => {
                      const value = event.target.value;
                      field.onChange(value === '' ? '' : Number(value));
                    }}
                    disabled={readOnly}
                    className={readOnly ? 'bg-gray-100 cursor-not-allowed' : undefined}
                  />
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </>
              )}
            />
          </div>
          <div>
            <Label className="text-base flex items-center gap-1">
              {itemDetail?.idManageFlag && (
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
              )}
              <span className="inline-flex items-center gap-1">
                {t('arrival.create:form.items.lotNo.label')}
                <HintTooltipAuto i18nKey="arrival.create:form.items.lotNo.label" />
              </span>
            </Label>
            <Controller
              name="item.lotNo"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="item.lotNo"
                    placeholder={t('arrival.create:form.items.lotNo.placeholder')}
                    value={field.value || ''}
                    onChange={field.onChange}
                    disabled={readOnly}
                    className={readOnly ? 'bg-gray-100 cursor-not-allowed' : undefined}
                  />
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </>
              )}
            />
          </div>
          <div>
            <Label className="text-base flex items-center gap-1">
              <span className="inline-flex items-center gap-1">
                {t('arrival.plan-update:form.item.packageId.label')}
                <HintTooltipAuto i18nKey="arrival.plan-update:form.item.packageId.label" />
              </span>
            </Label>
            <Controller
              name="item.packageId"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="item.packageId"
                    placeholder={t('arrival.plan-update:form.item.packageId.placeholder')}
                    value={field.value || ''}
                    // Package ID cannot be edited on the arrival edit page; always read-only.
                    disabled
                    className="bg-gray-100 cursor-not-allowed"
                  />
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </>
              )}
            />
          </div>
        </div>

        <Separator />
        {/* Expiration Date and Shipping Deadline */}
        <div className="text-base font-bold">
          {t('arrival.plan-update:form.expirationInfo.title')}
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <Label className="text-base flex items-center gap-1">
              {t('arrival.create:form.items.dateExpiration.label')}
              <HintTooltip
                description={t('hint-tooltip:dateExpiration.description')}
                linkLabel={t('hint-tooltip:dateExpiration.linkLabel')}
                linkUrl={t('hint-tooltip:dateExpiration.linkUrl')}
                linkTarget="_blank"
              />
            </Label>
            <Controller
              name="item.dateExpiration"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <DatePicker
                    aria-invalid={!!fieldState.error}
                    id="item.dateExpiration"
                    className={readOnly ? 'bg-gray-100 w-full' : 'bg-white w-full'}
                    placeholder="YYYY/MM/DD"
                    date={field.value ? DateUtil.parseYYYYMMDDToDate(field.value) : undefined}
                    onDateChange={(value) => {
                      const formatted = DateUtil.formatDateToYYYYMMDD(value);
                      field.onChange(formatted ?? '');

                      if (readOnly) return;
                      if (!formatted) return;
                      if (watchedShippingDeadline) return;
                      if (
                        typeof daysBeforeShippingDeadline !== 'number' ||
                        daysBeforeShippingDeadline <= 0
                      )
                        return;

                      setValue(
                        'item.dateShippingDeadline',
                        DateUtil.subtractDays(formatted, daysBeforeShippingDeadline) ?? '',
                        { shouldDirty: true },
                      );
                    }}
                    disabled={readOnly}
                  />
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </>
              )}
            />
          </div>
          <div>
            <Label className="text-base flex items-center gap-1">
              {t('arrival.create:form.items.dateShippingDeadline.label')}
              <HintTooltip
                description={t('hint-tooltip:dateShippingDeadline.description')}
                linkLabel={t('hint-tooltip:dateShippingDeadline.linkLabel')}
                linkUrl={t('hint-tooltip:dateShippingDeadline.linkUrl')}
                linkTarget="_blank"
              />
            </Label>
            <Controller
              name="item.dateShippingDeadline"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <DatePicker
                    id="item.dateShippingDeadline"
                    className={readOnly ? 'w-full' : 'bg-white w-full'}
                    placeholder="YYYY/MM/DD"
                    date={DateUtil.parseYYYYMMDDToDate(field.value)}
                    onDateChange={(date) => {
                      field.onChange(DateUtil.formatDateToYYYYMMDD(date) ?? '');
                    }}
                    disabled={readOnly}
                  />
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                  <p className="mt-1 text-sm text-gray-500">
                    {t('arrival.create:form.items.dateShippingDeadline.note')}
                  </p>
                </>
              )}
            />
          </div>
        </div>

        {/* Processing Instructions */}
        <div className="text-base font-semibold mb-4 mt-4">
          {t('arrival.plan-update:form.processingInstructions.title')}
        </div>

        {/* Toggle Switches - 3 columns */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[290px_290px_290px] md:justify-between md:gap-x-0 md:gap-y-6">
          {/* Column 1 */}
          <div className="space-y-4">
            <Controller
              name="item.enableMixedSorting"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between w-full">
                  <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                    <HintTooltip
                      description={t('hint-tooltip:enableMixedSorting.description')}
                      linkLabel={t('hint-tooltip:enableMixedSorting.linkLabel')}
                      linkUrl={t('hint-tooltip:enableMixedSorting.linkUrl')}
                      linkTarget="_blank"
                    />
                    {t('arrival.create:form.items.enableMixedSorting.label')}
                  </Label>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly}
                    className="flex-shrink-0"
                  />
                </div>
              )}
            />
            <Controller
              name="item.enableBubbleWrap"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between w-full">
                  <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                    <HintTooltip
                      description={t('hint-tooltip:enableBubbleWrap.description')}
                      linkLabel={t('hint-tooltip:enableBubbleWrap.linkLabel')}
                      linkUrl={t('hint-tooltip:enableBubbleWrap.linkUrl')}
                      linkTarget="_blank"
                    />
                    {t('arrival.create:form.items.enableBubbleWrap.label')}
                  </Label>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly}
                    className="flex-shrink-0"
                  />
                </div>
              )}
            />
            <Controller
              name="item.enableFlyerPrinting"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between w-full">
                  <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                    <HintTooltip
                      description={t('hint-tooltip:enableFlyerPrinting.description')}
                      linkLabel={t('hint-tooltip:enableFlyerPrinting.linkLabel')}
                      linkUrl={t('hint-tooltip:enableFlyerPrinting.linkUrl')}
                      linkTarget="_blank"
                    />
                    {t('arrival.create:form.items.enableFlyerPrinting.label')}
                  </Label>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly}
                    className="flex-shrink-0"
                  />
                </div>
              )}
            />
            <Controller
              name="item.enableSpecialIncidentalWork"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between w-full">
                  <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                    <HintTooltip
                      description={t('hint-tooltip:enableSpecialIncidentalWork.description')}
                      linkTarget="_blank"
                    />
                    {t('arrival.create:form.items.enableSpecialIncidentalWork.label')}
                  </Label>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly}
                    className="flex-shrink-0"
                  />
                </div>
              )}
            />
          </div>

          {/* Column 2 */}
          <div className="space-y-4">
            <Controller
              name="item.enableBarcodeAttachment"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between w-full">
                  <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                    <HintTooltip
                      description={t('hint-tooltip:enableBarcodeAttachment.description')}
                      linkLabel={t('hint-tooltip:enableBarcodeAttachment.linkLabel')}
                      linkUrl={t('hint-tooltip:enableBarcodeAttachment.linkUrl')}
                      linkTarget="_blank"
                    />
                    {t('arrival.create:form.items.enableBarcodeAttachment.label')}
                  </Label>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly}
                    className="flex-shrink-0"
                  />
                </div>
              )}
            />
            <Controller
              name="item.enableDoubleBubbleWrap"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between w-full">
                  <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                    <HintTooltip
                      description={t('hint-tooltip:enableDoubleBubbleWrap.description')}
                      linkLabel={t('hint-tooltip:enableDoubleBubbleWrap.linkLabel')}
                      linkUrl={t('hint-tooltip:enableDoubleBubbleWrap.linkUrl')}
                      linkTarget="_blank"
                    />
                    {t('arrival.create:form.items.enableDoubleBubbleWrap.label')}
                  </Label>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly}
                    className="flex-shrink-0"
                  />
                </div>
              )}
            />
            <Controller
              name="item.enableAdvancePayment"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between w-full">
                  <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                    <HintTooltip
                      description={t('hint-tooltip:enableAdvancePayment.description')}
                      linkLabel={t('hint-tooltip:enableAdvancePayment.linkLabel')}
                      linkUrl={t('hint-tooltip:enableAdvancePayment.linkUrl')}
                      linkTarget="_blank"
                    />
                    {t('arrival.create:form.items.enableAdvancePayment.label')}
                  </Label>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly}
                    className="flex-shrink-0"
                  />
                </div>
              )}
            />
            <Controller
              name="item.enableCheckExpirationDate"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex items-center justify-between w-full">
                    <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                      <span className="inline-flex items-center gap-1">
                        <HintTooltipAuto
                          i18nKey="arrival.create:form.items.enableCheckExpirationDate.label"
                          fallbackHintKey="enableCheckExpirationDate"
                        />
                        {t('arrival.create:form.items.enableCheckExpirationDate.label')}
                      </span>
                    </Label>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={readOnly}
                      className="flex-shrink-0"
                    />
                  </div>
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </div>
              )}
            />
          </div>

          {/* Column 3 */}
          <div className="space-y-4">
            <Controller
              name="item.enableQuantityInspection"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between w-full">
                  <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                    <HintTooltip
                      description={t('hint-tooltip:enableQuantityInspection.description')}
                      linkLabel={t('hint-tooltip:enableQuantityInspection.linkLabel')}
                      linkUrl={t('hint-tooltip:enableQuantityInspection.linkUrl')}
                      linkTarget="_blank"
                    />
                    {t('arrival.create:form.items.enableQuantityInspection.label')}
                  </Label>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly}
                    className="flex-shrink-0"
                  />
                </div>
              )}
            />
            <Controller
              name="item.enablePutInBag"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between w-full">
                  <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                    <HintTooltip
                      description={t('hint-tooltip:enablePutInBag.description')}
                      linkLabel={t('hint-tooltip:enablePutInBag.linkLabel')}
                      linkUrl={t('hint-tooltip:enablePutInBag.linkUrl')}
                      linkTarget="_blank"
                    />
                    {t('arrival.create:form.items.enablePutInBag.label')}
                  </Label>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly}
                    className="flex-shrink-0"
                  />
                </div>
              )}
            />
            <Controller
              name="item.enableBtoBReturn"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between w-full">
                  <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                    <HintTooltip
                      description={t('hint-tooltip:enableBtoBReturn.description')}
                      linkTarget="_blank"
                    />
                    {t('arrival.create:form.items.enableBtoBReturn.label')}
                  </Label>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly}
                    className="flex-shrink-0"
                  />
                </div>
              )}
            />
            <Controller
              name="item.enableRegisterItemSize"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between w-full">
                  <Label className="text-base flex-1 min-w-0 mr-3 flex items-center gap-1">
                    <HintTooltip
                      description={t('hint-tooltip:enableRegisterItemSize.description')}
                      linkTarget="_blank"
                    />
                    {t('arrival.create:form.items.enableRegisterItemSize.label')}
                  </Label>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly}
                    className="flex-shrink-0"
                  />
                </div>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArrivalPlanUpdateItemSection;
