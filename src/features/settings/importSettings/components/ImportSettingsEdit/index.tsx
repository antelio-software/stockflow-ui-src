import { yupResolver } from '@hookform/resolvers/yup';
import {
  Button,
  CautionCircleFilledIcon,
  CloseIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  NavigateDownwardIcon,
  NavigatePreviousIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  toast,
} from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FormProvider, type Resolver, type SubmitHandler, useForm } from 'react-hook-form';
import systemColumnsData from '../../../../../middlewares/i18n/locales/en/setting/csvsetting-systemcolumns.json';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../../shared/layout/components/Loading';
import { usePaymentMethods, useTransporterCodes } from '../../../../../shared/systemMasters/hooks';
import type { ApiError } from '../../../../../utils/axiosUtil';
import { isApiError } from '../../../../../utils/axiosUtil';
import { useAllShops } from '../../../shops/hooks';
import type { InternalUpdateImportSettingRequestDto } from '../../dto';
import type { ImportSettingEditFormType } from '../../form';
import {
  FIXED_VALUE_SENTINEL,
  defaultImportSettingEditFormValues,
  importSettingEditSchema,
} from '../../form';
import {
  useCreateImportSetting,
  useDeleteImportSettings,
  useImportSettingDetailQuery,
  useUpdateImportSetting,
} from '../../hooks';
import FormatMainSettingSection from './FormatMainSettingSection';
import ItemSettingSection from './ItemSettingSection';

interface SystemColumn {
  SystemName: string;
  RealName: string;
  Required?: boolean;
  Standard?: boolean;
  TypeCode: number;
}

const ImportSettingsEdit: React.FC = () => {
  const navigate = useNavigate();
  const { importFormatID } = useParams({ strict: false }) as { importFormatID: string };

  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
  }>({
    open: false,
  });

  const {
    data: importSettingDetail,
    isLoading: isLoadingDetail,
    error: detailError,
    isSuccess: isDetailSuccess,
  } = useImportSettingDetailQuery(importFormatID);

  const { shops, isLoading: isLoadingShops } = useAllShops();
  const { paymentMethods = [] } = usePaymentMethods();
  const { transporterCodes = [] } = useTransporterCodes();

  const methods = useForm<ImportSettingEditFormType>({
    resolver: yupResolver(
      importSettingEditSchema(t),
    ) as unknown as Resolver<ImportSettingEditFormType>,
    defaultValues: defaultImportSettingEditFormValues,
    mode: 'onSubmit',
  });

  const { control, handleSubmit, reset, setValue } = methods;
  const { mutate: updateImportSetting, isPending: isUpdating } = useUpdateImportSetting();
  const { mutate: deleteImportSettings, isPending: isDeleting } = useDeleteImportSettings();
  const { mutate: createImportSetting } = useCreateImportSetting();
  const [duplicateImportFormatID, setDuplicateImportFormatID] = useState<string | null>(null);
  const { data: duplicateDetail, isSuccess: isDuplicateDetailLoaded } =
    useImportSettingDetailQuery(duplicateImportFormatID);
  const duplicateProcessingRef = useRef<string | null>(null);

  // Convert API response to form data
  const convertDetailToForm = useCallback(
    (detail: NonNullable<typeof importSettingDetail>): ImportSettingEditFormType => {
      const systemColumns = systemColumnsData as SystemColumn[];
      const apiFormatSet = detail.formatSet ?? [];
      const apiByDbColumnName = new Map(apiFormatSet.map((f) => [f.dbColumnName, f] as const));

      return {
        custShopCode: detail.custShopCode,
        importFormatname: detail.importFormatname,
        systemMemo: detail.systemMemo || '',
        csvSeparateType: detail.csvSeparateType as 'c' | 't',
        headerColumnTextFlag: detail.headerColumnTextFlag,
        sameSKUImportFlag: detail.sameSKUImportFlag,
        // Render ALL system columns (fixed), then overlay API detail values by dbColumnName.
        formatSet: systemColumns.map((col, idx) => {
          const api = apiByDbColumnName.get(col.SystemName);
          const hasFixedValue = Boolean(api?.fixedValue);
          return {
            layoutOrder: idx + 1,
            dbColumnName: col.SystemName,
            csvColumnIndex: hasFixedValue ? undefined : api?.csvColumnIndex,
            csvColumnName: hasFixedValue ? FIXED_VALUE_SENTINEL : api?.csvColumnName || undefined,
            fixedValue: api?.fixedValue || undefined,
            joinPreviousFieldFlag: api?.joinPreviousFieldFlag ?? null,
            joinText: api?.joinText || undefined,
          };
        }),
      };
    },
    [],
  );

  // Load detail data into form (wait for both detail and shops to be ready)
  useEffect(() => {
    if (isDetailSuccess && importSettingDetail && shops.length > 0) {
      const formData = convertDetailToForm(importSettingDetail);
      reset(formData, {
        keepDefaultValues: false,
        keepValues: false,
        keepDirty: false,
        keepErrors: false,
        keepIsSubmitted: false,
        keepTouched: false,
        keepIsValid: false,
        keepSubmitCount: false,
      });
      // Use requestAnimationFrame to ensure DOM is ready for Select components
      requestAnimationFrame(() => {
        // Explicitly set Select values to ensure they update
        if (formData.custShopCode) {
          setValue('custShopCode', formData.custShopCode, {
            shouldValidate: false,
            shouldDirty: false,
            shouldTouch: false,
          });
        }
        if (formData.csvSeparateType) {
          setValue('csvSeparateType', formData.csvSeparateType, {
            shouldValidate: false,
            shouldDirty: false,
            shouldTouch: false,
          });
        }
      });
    }
  }, [isDetailSuccess, importSettingDetail, shops.length, convertDetailToForm, reset, setValue]);

  const onSubmit: SubmitHandler<ImportSettingEditFormType> = async (formData) => {
    const requestBody: InternalUpdateImportSettingRequestDto = {
      custShopCode: formData.custShopCode,
      importFormatname: formData.importFormatname,
      systemMemo: formData.systemMemo || null,
      csvSeparateType: formData.csvSeparateType,
      headerColumnTextFlag: formData.headerColumnTextFlag,
      sameSKUImportFlag: formData.sameSKUImportFlag,
      csvHeaderColumns: importSettingDetail?.csvHeaderColumns ?? [],
      formatSet: formData.formatSet.map((format) => ({
        dbColumnName: format.dbColumnName,
        csvColumnIndex: format.csvColumnIndex,
        csvColumnName:
          format.csvColumnName === FIXED_VALUE_SENTINEL
            ? undefined
            : format.csvColumnName || undefined,
        fixedValue: format.fixedValue || undefined,
        joinPreviousFieldFlag: format.joinPreviousFieldFlag ?? false, // Required boolean
        joinText: format.joinText || undefined,
      })),
    };

    updateImportSetting(
      { importFormatID, params: requestBody },
      {
        onSuccess: () => {
          toast.success(t('setting.import:edit.success'));
          navigate({ to: PageDef[PageEnum.SETTINGS_IMPORT].path });
        },
        onError: (error) => {
          if (isApiError(error) && error.errors && error.errors.length > 0) {
            const detailedMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(detailedMessage);
            return;
          }
          toast.error(t('setting.import:edit.error'));
        },
      },
    );
  };

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_IMPORT].path });
  };

  const handleCopy = () => {
    setIsPopoverOpen(false);
    if (importSettingDetail) {
      setDuplicateImportFormatID(importFormatID);
    }
  };

  const handleDelete = () => {
    setIsPopoverOpen(false);
    setDeleteConfirmDialog({ open: true });
  };

  const handleConfirmDelete = () => {
    deleteImportSettings(
      { importFormatIDs: [importFormatID] },
      {
        onSuccess: () => {
          toast.success(t('setting.import:delete.success'));
          setDeleteConfirmDialog({ open: false });
          navigate({ to: PageDef[PageEnum.SETTINGS_IMPORT].path });
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.import:delete.error'));
          }
          setDeleteConfirmDialog({ open: false });
        },
      },
    );
  };

  // Handle duplicate trigger creation
  useEffect(() => {
    if (
      isDuplicateDetailLoaded &&
      duplicateDetail &&
      duplicateImportFormatID &&
      duplicateProcessingRef.current !== duplicateImportFormatID
    ) {
      duplicateProcessingRef.current = duplicateImportFormatID;
      // Create a duplicate with the same data but prepare for creation
      const formatSet = (duplicateDetail.formatSet ?? []).map((format) => ({
        dbColumnName: format.dbColumnName,
        csvColumnIndex: format.csvColumnIndex,
        csvColumnName: format.csvColumnName,
        fixedValue: format.fixedValue,
        joinPreviousFieldFlag: format.joinPreviousFieldFlag,
        joinText: format.joinText,
      }));

      const duplicateData = {
        custShopCode: duplicateDetail.custShopCode,
        importFormatname: `${duplicateDetail.importFormatname} (copy)`,
        systemMemo: duplicateDetail.systemMemo,
        csvSeparateType: duplicateDetail.csvSeparateType as 'c' | 't',
        headerColumnTextFlag: duplicateDetail.headerColumnTextFlag,
        sameSKUImportFlag: duplicateDetail.sameSKUImportFlag,
        csvHeaderColumns: duplicateDetail.csvHeaderColumns,
        formatSet,
      };

      createImportSetting(duplicateData, {
        onSuccess: () => {
          toast.success(t('setting.import:copy.success'));
          duplicateProcessingRef.current = null;
          setDuplicateImportFormatID(null);
          navigate({ to: PageDef[PageEnum.SETTINGS_IMPORT].path });
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.import:copy.error'));
          }
          duplicateProcessingRef.current = null;
          setDuplicateImportFormatID(null);
        },
      });
    }
  }, [
    isDuplicateDetailLoaded,
    duplicateDetail,
    duplicateImportFormatID,
    createImportSetting,
    navigate,
  ]);

  if (isLoadingDetail || isLoadingShops) {
    return <Loading />;
  }

  if (detailError || !importSettingDetail) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.import:edit.loadFailed')}</p>
      </div>
    );
  }

  const csvColumns = Array.isArray(importSettingDetail.csvHeaderColumns)
    ? importSettingDetail.csvHeaderColumns
    : [];

  return (
    <FeatureCard className="flex flex-col min-h-[calc(100vh-8rem)] max-md:mx-0 max-md:mb-24">
      <form
        id="import-settings-edit-form"
        onSubmit={handleSubmit(onSubmit)}
        className="flex-1 flex flex-col p-6 max-md:p-4 space-y-8 max-md:space-y-6 overflow-y-auto"
      >
        <FormatMainSettingSection control={control} shops={shops} />
        <FormProvider {...methods}>
          <ItemSettingSection
            control={control}
            csvColumns={csvColumns}
            paymentMethods={paymentMethods}
            transporterCodes={transporterCodes}
          />
        </FormProvider>
      </form>
      <FeatureCardFooter className="mt-0 justify-between gap-3 border-t border-gray-200 bg-white p-4 max-md:flex-col">
        <div className="flex justify-between gap-3 max-md:flex-col">
          <Button variant="outline" type="button" onClick={handleBack} className="max-md:w-full">
            <NavigatePreviousIcon />
            {t('setting.import:edit.button.back')}
          </Button>
          <div className="flex items-center gap-0 max-md:w-full">
            <Button
              type="submit"
              size="lg"
              form="import-settings-edit-form"
              disabled={isUpdating}
              className="rounded-r-none border-r-0 max-md:flex-1"
            >
              {isUpdating ? t('common:saving') : t('setting.import:edit.button.save')}
            </Button>
            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  size="lg"
                  disabled={isUpdating}
                  className={`rounded-l-none px-2 border-l border-white/20 max-md:w-12 ${
                    isPopoverOpen ? 'bg-teal-600' : ''
                  }`}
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
                    className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
                    onClick={handleCopy}
                  >
                    <div className="flex gap-2 items-center">
                      <span className="whitespace-nowrap">
                        {t('setting.import:table.action.copy')}
                      </span>
                    </div>
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full py-1.5 hover:bg-red-50 text-red-600 rounded text-left justify-start hover:text-red-600"
                    onClick={handleDelete}
                  >
                    <div className="flex gap-2 items-center">
                      <span className="whitespace-nowrap text-red-600">
                        {t('setting.import:table.action.delete')}
                      </span>
                    </div>
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </FeatureCardFooter>

      {/* Delete Confirmation Dialog */}
      {deleteConfirmDialog.open && (
        <Dialog
          open={deleteConfirmDialog.open}
          onOpenChange={() => setDeleteConfirmDialog({ open: false })}
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <CautionCircleFilledIcon className="w-12 h-12 text-red-500" />
            </div>
            <DialogTitle>{t('setting.import:deleteConfirm.title')}</DialogTitle>
            <p className="text-sm text-gray-600 mt-2">
              {t('setting.import:deleteConfirm.message')}
            </p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() => setDeleteConfirmDialog({ open: false })}
                >
                  {t('setting.import:deleteConfirm.cancel')}
                </Button>
                <Button
                  className="w-1/2"
                  variant="destructive"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? t('common:deleting') : t('setting.import:deleteConfirm.confirm')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </FeatureCard>
  );
};

export default ImportSettingsEdit;
