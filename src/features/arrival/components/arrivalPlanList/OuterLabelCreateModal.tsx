import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Input,
  Label,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';

interface OuterLabelCreateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scheduledQuantity: number;
  onConfirm: (boxCount: number, boxQuantities: number[]) => void;
}

const OuterLabelCreateModal: React.FC<OuterLabelCreateModalProps> = ({
  open,
  onOpenChange,
  scheduledQuantity,
  onConfirm,
}) => {
  const [boxCount, setBoxCount] = useState<number>(2);
  const [boxQuantities, setBoxQuantities] = useState<number[]>([]);

  // Initialize box quantities when box count changes
  useEffect(() => {
    if (open) {
      const initialQuantities = Array.from({ length: boxCount }, () => 1);
      setBoxQuantities(initialQuantities);
    }
  }, [boxCount, open]);

  // Reset when modal closes
  useEffect(() => {
    if (!open) {
      setBoxCount(2);
      setBoxQuantities([]);
    }
  }, [open]);

  const totalQuantity = useMemo(
    () => boxQuantities.reduce((sum, qty) => sum + qty, 0),
    [boxQuantities],
  );

  const isValid = useMemo(
    () => totalQuantity === scheduledQuantity,
    [totalQuantity, scheduledQuantity],
  );

  const handleBoxCountChange = (value: string) => {
    const count = Number.parseInt(value, 10) || 0;
    if (count > 0 && count <= 100) {
      setBoxCount(count);
      const newQuantities = Array.from({ length: count }, (_, index) =>
        index < boxQuantities.length ? boxQuantities[index] : 1,
      );
      setBoxQuantities(newQuantities.slice(0, count));
    }
  };

  const handleBoxQuantityChange = (index: number, value: string) => {
    const qty = Number.parseInt(value, 10) || 0;
    const newQuantities = [...boxQuantities];
    newQuantities[index] = qty;
    setBoxQuantities(newQuantities);
  };

  const handleDistributeEvenly = () => {
    if (boxCount > 0 && scheduledQuantity > 0) {
      const baseQty = Math.floor(scheduledQuantity / boxCount);
      const remainder = scheduledQuantity % boxCount;
      const newQuantities = Array.from({ length: boxCount }, (_, index) =>
        index < remainder ? baseQty + 1 : baseQty,
      );
      setBoxQuantities(newQuantities);
    }
  };

  const handleConfirm = () => {
    if (isValid) {
      onConfirm(boxCount, boxQuantities);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[min(90dvh,56rem)] w-full max-w-4xl flex-col overflow-hidden overflow-x-hidden"
        showCloseButton={true}
      >
        <DialogTitle className="shrink-0">{t('arrival.plan:outerLabelCreate.title')}</DialogTitle>

        <div className="-mx-6 shrink-0 border-t border-gray-200" />

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="shrink-0 space-y-6">
            {/* Scheduled Quantity (Read-only) */}
            <div className="flex items-center">
              <Label className="w-44 shrink-0 text-base">
                <span className="inline-flex items-center gap-1">
                  {t('arrival.plan:outerLabelCreate.scheduledQuantity.label')}
                  <HintTooltipAuto i18nKey="arrival.plan:outerLabelCreate.scheduledQuantity.label" />
                </span>
              </Label>
              <div className="flex-1 min-w-0 relative">
                <Input
                  type="text"
                  value={scheduledQuantity.toLocaleString()}
                  disabled
                  readOnly
                  className="bg-gray-100 w-full min-w-0 pr-10"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  {t('arrival.plan:table.unit')}
                </span>
              </div>
            </div>

            {/* Number of Boxes */}
            <div className="flex items-center">
              <Label htmlFor="boxCount" className="mb-0 w-44 shrink-0 text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('arrival.plan:outerLabelCreate.boxCount.label')}
              </Label>
              <div className="flex-1 min-w-0">
                <Input
                  id="boxCount"
                  type="number"
                  min="1"
                  max="100"
                  value={boxCount}
                  onChange={(e) => handleBoxCountChange(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>

            <div className="border-t border-gray-200" />

            {/* Instruction */}
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-gray-600">
                {t('arrival.plan:outerLabelCreate.instruction')}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDistributeEvenly}
                className="text-sm shrink-0"
              >
                {t('arrival.plan:outerLabelCreate.distributeEvenly')}
              </Button>
            </div>
          </div>

          {/* Box Quantity Inputs (scroll when many boxes) */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-2">
            <div className="space-y-4">
              {Array.from({ length: boxCount }, (_, index) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: Boxes are created in fixed order and don't reorder
                  key={`box-${index}`}
                  className="flex items-center"
                >
                  <Label htmlFor={`boxQuantity-${index}`} className="mb-0 w-44 shrink-0 text-base">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    {t('arrival.plan:outerLabelCreate.boxQuantity.label', { boxNumber: index + 1 })}
                  </Label>
                  <div className="flex-1 min-w-0">
                    <Input
                      id={`boxQuantity-${index}`}
                      type="number"
                      min="0"
                      value={boxQuantities[index] || 0}
                      onChange={(e) => handleBoxQuantityChange(index, e.target.value)}
                      className="w-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="shrink-0 space-y-4 border-t border-gray-200 pt-4">
            {/* Input Hint and Counter */}
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-gray-500">
                {t('arrival.plan:outerLabelCreate.inputHint')}
              </p>
              <div className="text-sm text-gray-600 shrink-0 tabular-nums">
                {totalQuantity} / {scheduledQuantity}
              </div>
            </div>

            {/* Validation Status */}
            <div className="flex items-center gap-2">
              {isValid ? (
                <>
                  <span className="text-green-600 text-lg">✓</span>
                  <span className="text-sm text-green-600">
                    {t('arrival.plan:outerLabelCreate.validation.valid')}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-red-600 text-lg">!</span>
                  <span className="text-sm text-red-600">
                    {t('arrival.plan:outerLabelCreate.validation.invalid')}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="-mx-6 shrink-0 border-t border-gray-200" />

        <DialogFooter className="flex shrink-0">
          <div className="ml-auto flex gap-4">
            <Button variant="outline" onClick={handleCancel}>
              {t('arrival.plan:outerLabelCreate.cancel')}
            </Button>
            <Button variant="default" onClick={handleConfirm} disabled={!isValid}>
              {t('arrival.plan:outerLabelCreate.create')}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OuterLabelCreateModal;
