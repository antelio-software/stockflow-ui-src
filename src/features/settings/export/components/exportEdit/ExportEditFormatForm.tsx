import { yupResolver } from '@hookform/resolvers/yup';
import {
  Button,
  CloseIcon,
  NavigateDownwardIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  toast,
} from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect, useState } from 'react';
import { type Resolver, type SubmitHandler, useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../../shared/layout/components/Loading';
import ConfirmDialog from '../../../../../shared/parts/ConfirmDialog';
import { getErrorMessage } from '../../../../../utils/axiosUtil';
import { type ExportCreateFormType, exportCreateSchema } from '../../form';
import {
  useDeleteExportSettingsMutation,
  useExportSettingDetailQuery,
  useUpdateExportSettingsMutation,
} from '../../hooks';
import {
  buildExportUpdatePayloadFromForm,
  isExportSettingDetailSyncedWithPayload,
  normalizeExportSettingDetailToForm,
} from '../form';
import ExportEditTopicForm from '../forms/ExportEditTopicForm';
import { ExportCreateFormatForm } from '../forms/ExportFormatForm';

const FORM_RESET_OPTIONS = {
  keepDefaultValues: false,
  keepValues: false,
  keepDirty: false,
  keepErrors: false,
  keepIsSubmitted: false,
  keepTouched: false,
  keepIsValid: false,
  keepSubmitCount: false,
} as const;

const FORM_SET_VALUE_OPTIONS = {
  shouldValidate: false,
  shouldDirty: false,
  shouldTouch: false,
} as const;

const ExportEditFormatForm: React.FC = () => {
  const navigate = useNavigate();
  const routeParams = useParams({ strict: false });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const rawExportFormatID =
    typeof routeParams === 'object' &&
    routeParams !== null &&
    'exportFormatID' in routeParams &&
    typeof routeParams.exportFormatID === 'string'
      ? routeParams.exportFormatID
      : undefined;
  const normalizedExportFormatID = rawExportFormatID?.trim() ?? '';

  const safeExportFormatID =
    normalizedExportFormatID.length > 0 ? normalizedExportFormatID : undefined;
  const { data, isLoading, isFetching, isError, refetch } =
    useExportSettingDetailQuery(safeExportFormatID);
  const { mutateAsync: updateExportSetting, isPending } = useUpdateExportSettingsMutation();
  const deleteExportSettingsMutation = useDeleteExportSettingsMutation();

  const exportCreateFormSchema = exportCreateSchema(t);

  const { control, handleSubmit, getValues, reset, setValue } = useForm<ExportCreateFormType>({
    resolver: yupResolver(exportCreateFormSchema) as Resolver<ExportCreateFormType>,
    defaultValues: {
      exportFormatType: '',
      exportFormatName: '',
      systemMemo: '',
      characterEncoding: 'utf-8',
      csvSeparateType: 'c',
      formatSet: [],
    },
    mode: 'onSubmit',
  });

  useEffect(() => {
    if (!data) {
      return;
    }

    const normalizedData = normalizeExportSettingDetailToForm(data);
    reset(normalizedData, FORM_RESET_OPTIONS);

    requestAnimationFrame(() => {
      if (getValues('exportFormatType') !== normalizedData.exportFormatType) {
        setValue('exportFormatType', normalizedData.exportFormatType, FORM_SET_VALUE_OPTIONS);
      }

      const baseFields = [
        ['characterEncoding', normalizedData.characterEncoding],
        ['csvSeparateType', normalizedData.csvSeparateType],
      ] as const;

      for (const [fieldName, fieldValue] of baseFields) {
        setValue(fieldName, fieldValue, FORM_SET_VALUE_OPTIONS);
      }

      for (const [index, format] of normalizedData.formatSet.entries()) {
        const dbColumnNameField = `formatSet.${index}.dbColumnName` as const;
        setValue(dbColumnNameField, format.dbColumnName, FORM_SET_VALUE_OPTIONS);

        if (format.dbColumnName === 'FixedValue') {
          const fixedValueField = `formatSet.${index}.fixedValue` as const;
          setValue(fixedValueField, format.fixedValue ?? '', FORM_SET_VALUE_OPTIONS);
        }
      }
    });
  }, [data, getValues, reset, setValue]);

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_EXPORT].path });
  };

  const handleOpenDelete = () => {
    setIsPopoverOpen(false);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!safeExportFormatID) {
      setDeleteDialogOpen(false);
      return;
    }
    try {
      const response = await deleteExportSettingsMutation.mutateAsync({
        exportFormatIDs: [safeExportFormatID],
      });
      const failed = response?.filter((item) => !item.deleted) ?? [];
      if (!response || failed.length > 0) {
        toast.error(t('setting.export:table.confirmDialog.error'));
      } else {
        toast.success(t('setting.export:table.confirmDialog.success'));
        handleBack();
      }
    } catch (error) {
      toast.error(getErrorMessage(error, t('setting.export:table.confirmDialog.error')));
    } finally {
      setDeleteDialogOpen(false);
    }
  };

  const onSubmit: SubmitHandler<ExportCreateFormType> = async (formData) => {
    if (!safeExportFormatID) {
      onError();
      return;
    }

    const payload = buildExportUpdatePayloadFromForm(formData);
    if (!payload) {
      toast.error(t('setting.export:edit.toast.failed'));
      return;
    }

    try {
      await updateExportSetting({
        exportFormatID: safeExportFormatID,
        params: payload,
      });

      const refreshedResult = await refetch();
      const refreshedData = refreshedResult.data;
      if (!refreshedData || !isExportSettingDetailSyncedWithPayload(refreshedData, payload)) {
        toast.error(t('setting.export:edit.toast.failed'));
        return;
      }

      toast.success(t('setting.export:edit.toast.success'));
      handleBack();
    } catch (error) {
      toast.error(getErrorMessage(error, t('setting.export:edit.toast.failed')));
    }
  };

  const onError = () => {
    toast.error(t('setting.export:edit.toast.failed'));
  };

  if (!safeExportFormatID) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.export:error.loadFailed')}</p>
        <Button type="button" variant="outline" className="mt-4" onClick={handleBack}>
          {t('setting.export:edit.actions.back')}
        </Button>
      </div>
    );
  }

  if (isLoading || isFetching) {
    return <Loading />;
  }

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.export:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit, onError)} noValidate>
        <FeatureCard className="max-md:mx-0 max-md:mb-24">
          <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
            <ExportCreateFormatForm control={control} typeDisabled />
            <div className="border-t border-gray-200" />
            <ExportEditTopicForm control={control} getValues={getValues} />
          </div>
          <FeatureCardFooter className="mt-0 justify-between gap-3 border-t border-gray-200 bg-white p-4 max-md:flex-col">
            <Button
              variant="outline"
              type="button"
              onClick={handleBack}
              className="font-semibold text-gray-600 max-md:w-full"
            >
              {t('setting.export:edit.actions.back')}
            </Button>
            <div className="flex items-center gap-0 max-md:w-full">
              <Button
                type="submit"
                size="lg"
                disabled={isPending}
                className="rounded-r-none border-r-0 max-md:flex-1"
              >
                {t('setting.export:edit.actions.submit')}
              </Button>
              <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    size="lg"
                    disabled={isPending}
                    className={`rounded-l-none border-l border-white/20 px-2 max-md:w-12 ${
                      isPopoverOpen ? 'bg-teal-600' : ''
                    }`}
                    aria-label={t('setting.export:table.action.delete')}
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
                      className={
                        'w-full py-1.5 hover:bg-red-50 text-red-600 rounded text-left ' +
                        'justify-start hover:text-red-600'
                      }
                      onClick={handleOpenDelete}
                    >
                      <div className="flex gap-2 items-center">
                        <span className="whitespace-nowrap text-red-600">
                          {t('setting.export:table.action.delete')}
                        </span>
                      </div>
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </FeatureCardFooter>
        </FeatureCard>
      </form>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={t('setting.export:table.confirmDialog.title')}
        message={t('setting.export:table.confirmDialog.message')}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialogOpen(false)}
        confirmText={t('setting.export:table.confirmDialog.confirm')}
        cancelText={t('setting.export:table.confirmDialog.cancel')}
        variant="danger"
        isLoading={deleteExportSettingsMutation.isPending}
        loadingText={t('common:deleting')}
      />
    </>
  );
};

export default ExportEditFormatForm;
