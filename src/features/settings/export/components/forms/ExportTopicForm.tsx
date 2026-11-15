import {
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  type Modifier,
  PointerSensor,
  rectIntersection,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AddIcon,
  Badge,
  Button,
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
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { Control, UseFormGetValues } from 'react-hook-form';
import { Controller, useFieldArray, useWatch } from 'react-hook-form';
import ConfirmDialog from '../../../../../shared/parts/ConfirmDialog';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import { getExportFormatColumns } from '../../constants/exportFormatColumns';
import type { ExportFormatType } from '../../dtos/dto';
import type { ExportCreateFormType } from '../../form';
import type { SystemColumn } from '../../types';

const DRAG_START_DISTANCE_PX = 6;
const DRAG_HANDLE_DOT_INDEXES = [0, 1, 2, 3, 4, 5] as const;

interface ExportCreateTopicFormProps {
  control: Control<ExportCreateFormType>;
  getValues: UseFormGetValues<ExportCreateFormType>;
  skipInitialAutoReplace?: boolean;
}

interface SortableRowProps {
  id: string;
  index: number;
  control: Control<ExportCreateFormType>;
  onRemove: (index: number) => void;
  systemColumnOptions: Array<{ value: string; label: string }>;
}

interface RowFieldsProps {
  index: number;
  control: Control<ExportCreateFormType>;
  onRemove: (index: number) => void;
  systemColumnOptions: Array<{ value: string; label: string }>;
}

const RowFieldsComponent: React.FC<RowFieldsProps> = ({
  index,
  control,
  onRemove,
  systemColumnOptions,
}) => {
  const dbColumnName = useWatch({
    control,
    name: `formatSet.${index}.dbColumnName`,
  });
  const isFixedValue = dbColumnName === 'FixedValue';

  return (
    <>
      <div className="flex-1 p-4 max-md:p-3">
        <div
          className={`grid grid-cols-1 gap-4 ${isFixedValue ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}
        >
          <Controller
            name={`formatSet.${index}.csvColumnName`}
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label
                  htmlFor={`formatSet.${index}.csvColumnName`}
                  className="text-base flex items-center gap-1"
                >
                  <Badge size="sm">{t('common:required')}</Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('setting.export:create.form.formatSet.csvColumnName.label')}
                    <HintTooltipAuto
                      i18nKey="setting.export:create.form.formatSet.csvColumnName.label"
                      fallbackHintKey="csvColumnName"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id={`formatSet.${index}.csvColumnName`}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  placeholder={t('setting.export:create.form.formatSet.csvColumnName.placeholder')}
                  className="bg-white"
                />
                {fieldState.error?.message && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </div>
            )}
          />

          <Controller
            name={`formatSet.${index}.dbColumnName`}
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label
                  htmlFor={`formatSet.${index}.dbColumnName`}
                  className="text-base flex items-center gap-1"
                >
                  <Badge size="sm">{t('common:required')}</Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('setting.export:create.form.formatSet.dbColumnName.label')}
                    <HintTooltipAuto
                      i18nKey="setting.export:create.form.formatSet.dbColumnName.label"
                      fallbackHintKey="dbColumnName"
                    />
                  </span>
                </Label>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    aria-invalid={!!fieldState.error}
                    id={`formatSet.${index}.dbColumnName`}
                    className="bg-white"
                  >
                    <SelectValue
                      placeholder={t(
                        'setting.export:create.form.formatSet.dbColumnName.placeholder',
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {systemColumnOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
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
          {isFixedValue && (
            <Controller
              name={`formatSet.${index}.fixedValue`}
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label
                    htmlFor={`formatSet.${index}.fixedValue`}
                    className="text-base flex items-center gap-1"
                  >
                    <Badge size="sm">{t('common:required')}</Badge>
                    {t('setting.export:create.form.formatSet.fixedValue.label')}
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id={`formatSet.${index}.fixedValue`}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    placeholder={t('setting.export:create.form.formatSet.fixedValue.placeholder')}
                    className="bg-white"
                  />
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </div>
              )}
            />
          )}
        </div>
      </div>

      <div className="set-item-delete-strip max-md:w-full max-md:shrink-0 max-md:border-t max-md:border-gray-300 md:self-stretch">
        <button
          type="button"
          className="flex w-8 shrink-0 items-center justify-center self-stretch border-l hover:bg-red-50 bg-transparent border-0 max-md:w-full max-md:border-0 max-md:py-3.5 max-md:min-h-[44px] max-md:rounded-b max-md:text-center md:h-full"
          onClick={() => onRemove(index)}
          aria-label={t('setting.export:create.form.formatSet.delete')}
        >
          <span className="relative w-fit md:rotate-[90.00deg] [font-family:'FOT-UDKakugo\_Large_Pr6N-M',Helvetica] text-red-500 text-sm max-md:text-sm max-md:font-medium max-md:inline-block">
            {t('setting.export:create.form.formatSet.delete')}
          </span>
        </button>
      </div>
    </>
  );
};

const RowFields = memo(RowFieldsComponent);

const SortableRowComponent: React.FC<SortableRowProps> = ({
  id,
  index,
  control,
  onRemove,
  systemColumnOptions,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? undefined : transition,
    willChange: 'transform',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex flex-wrap md:flex-nowrap rounded bg-white border border-solid border-gray-200 transition-colors ${
        isDragging ? 'bg-sky-50 border-sky-200 shadow-sm' : ''
      }`}
      {...attributes}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="flex items-center justify-center w-10 bg-white cursor-grab touch-none select-none"
        aria-label={t('setting.export:create.form.formatSet.drag')}
        {...listeners}
      >
        <span className="grid grid-cols-2 gap-0.5">
          {DRAG_HANDLE_DOT_INDEXES.map((dotIndex) => (
            <span key={dotIndex} className="h-1 w-1 rounded-full bg-gray-400" />
          ))}
        </span>
      </button>

      <RowFields
        index={index}
        control={control}
        onRemove={onRemove}
        systemColumnOptions={systemColumnOptions}
      />
    </div>
  );
};

const SortableRow = memo(SortableRowComponent);

const restrictToVerticalAxis: Modifier = ({ transform }) => {
  if (!transform) {
    return transform;
  }
  return {
    ...transform,
    x: 0,
  };
};

const restrictToContainer: Modifier = ({ transform, containerNodeRect, draggingNodeRect }) => {
  if (!transform || !containerNodeRect || !draggingNodeRect) {
    return transform;
  }
  const nextTop = draggingNodeRect.top + transform.y;
  const nextBottom = nextTop + draggingNodeRect.height;
  let nextY = transform.y;
  if (nextTop < containerNodeRect.top) {
    nextY += containerNodeRect.top - nextTop;
  }
  if (nextBottom > containerNodeRect.bottom) {
    nextY -= nextBottom - containerNodeRect.bottom;
  }
  return {
    ...transform,
    y: nextY,
  };
};

export const ExportCreateTopicForm: React.FC<ExportCreateTopicFormProps> = ({
  control,
  getValues,
  skipInitialAutoReplace = false,
}) => {
  const { fields, append, remove, replace, move } = useFieldArray({
    control,
    name: 'formatSet',
  });
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(null);
  const skipInitialReplaceRef = useRef(skipInitialAutoReplace);
  const previousExportFormatTypeRef = useRef<ExportCreateFormType['exportFormatType'] | undefined>(
    undefined,
  );

  const exportFormatType = useWatch({
    control,
    name: 'exportFormatType',
  });
  const watchedFormatSet = useWatch({
    control,
    name: 'formatSet',
    defaultValue: [],
  });

  const systemColumns = useMemo<SystemColumn[]>(
    () => getExportFormatColumns(exportFormatType as ExportFormatType),
    [exportFormatType],
  );

  const baseSystemColumnOptions = useMemo(
    () =>
      systemColumns.map((column) => ({
        value: column.SystemName,
        label: column.RealName,
      })),
    [systemColumns],
  );
  const systemColumnOptions = useMemo(() => {
    const currentFormatSet =
      watchedFormatSet.length > 0 ? watchedFormatSet : (getValues().formatSet ?? []);
    const optionsMap = new Map(
      baseSystemColumnOptions.map((option) => [option.value, option] as const),
    );

    for (const format of currentFormatSet) {
      const dbColumnName =
        typeof format?.dbColumnName === 'string' ? format.dbColumnName.trim() : '';
      if (dbColumnName !== '' && !optionsMap.has(dbColumnName)) {
        optionsMap.set(dbColumnName, {
          value: dbColumnName,
          label: dbColumnName,
        });
      }
    }

    return [...optionsMap.values()];
  }, [baseSystemColumnOptions, getValues, watchedFormatSet]);

  const handleAddItem = () => {
    append({
      csvColumnName: '',
      dbColumnName: '',
      fixedValue: '',
    });
  };

  const handleRemoveClick = (index: number) => {
    setPendingDeleteIndex(index);
  };

  const handleConfirmRemoveItem = () => {
    if (pendingDeleteIndex === null) return;
    remove(pendingDeleteIndex);
    setPendingDeleteIndex(null);
  };

  useEffect(() => {
    if (!exportFormatType) {
      previousExportFormatTypeRef.current = exportFormatType;
      return;
    }

    if (skipInitialReplaceRef.current) {
      skipInitialReplaceRef.current = false;
      previousExportFormatTypeRef.current = exportFormatType;
      return;
    }

    if (previousExportFormatTypeRef.current === exportFormatType) {
      return;
    }

    previousExportFormatTypeRef.current = exportFormatType;

    const nextFormatSet = systemColumns.map((column) => ({
      csvColumnName: column.RealName,
      dbColumnName: column.SystemName,
      fixedValue: '',
    }));
    replace(nextFormatSet);
  }, [exportFormatType, replace, systemColumns]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: DRAG_START_DISTANCE_PX } }),
  );

  const collisionDetection: CollisionDetection = (args) => {
    const filteredContainers = args.droppableContainers.filter(
      (container) => container.id !== args.active.id,
    );
    if (filteredContainers.length === 0) {
      return [];
    }
    return rectIntersection({ ...args, droppableContainers: filteredContainers });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) {
      return;
    }

    const sortableOldIndex = active.data.current?.sortable?.index;
    const sortableNewIndex = over.data.current?.sortable?.index;
    const ids = fields.map((field) => field.id);
    const oldIndex =
      typeof sortableOldIndex === 'number' ? sortableOldIndex : ids.indexOf(String(active.id));
    const newIndex =
      typeof sortableNewIndex === 'number' ? sortableNewIndex : ids.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
      return;
    }

    move(oldIndex, newIndex);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h3 className="text-md font-semibold">
          <span className="inline-flex items-center gap-1">
            {t('setting.export:create.form.formatSet.title')}
            <HintTooltipAuto i18nKey="setting.export:create.form.formatSet.title" />
          </span>
        </h3>
      </div>

      <div className="space-y-4">
        <div className="bg-gray-50 p-4 rounded-lg space-y-4 overflow-hidden">
          <DndContext
            sensors={sensors}
            collisionDetection={collisionDetection}
            modifiers={[restrictToVerticalAxis, restrictToContainer]}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={fields.map((field) => field.id)}
              strategy={verticalListSortingStrategy}
            >
              {fields.map((field, index) => {
                return (
                  <SortableRow
                    key={field.id}
                    id={field.id}
                    index={index}
                    control={control}
                    onRemove={handleRemoveClick}
                    systemColumnOptions={systemColumnOptions}
                  />
                );
              })}
            </SortableContext>
          </DndContext>
        </div>

        <ConfirmDialog
          open={pendingDeleteIndex !== null}
          onOpenChange={(open) => !open && setPendingDeleteIndex(null)}
          title={t('setting.export:create.form.formatSet.confirmDialog.title')}
          message={t('setting.export:create.form.formatSet.confirmDialog.message')}
          onConfirm={handleConfirmRemoveItem}
          onCancel={() => setPendingDeleteIndex(null)}
          confirmText={t('setting.export:create.form.formatSet.confirmDialog.confirm')}
          cancelText={t('setting.export:create.form.formatSet.confirmDialog.cancel')}
          variant="danger"
        />

        <Button type="button" variant="outline" onClick={handleAddItem}>
          <AddIcon className="h-4 w-4 mr-2" />
          {t('setting.export:create.form.formatSet.add')}
        </Button>
      </div>
    </div>
  );
};
