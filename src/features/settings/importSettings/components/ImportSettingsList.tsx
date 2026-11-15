import {
  AddIcon,
  Button,
  CautionCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from '@acme/design-system';

import { t } from 'i18next';
import React, { useRef, useState } from 'react';

import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import type { ApiError } from '../../../../utils/axiosUtil';
import {
  useCreateImportSetting,
  useDeleteImportSettings,
  useImportSettingDetailQuery,
  useImportSettingsQuery,
} from '../hooks';
import ImportSettingsDataTable from './ImportSettingsDataTable';
import ImportSettingsRegistration from './ImportSettingsRegistration';

const ImportSettingsList: React.FC = () => {
  const [tab, setTab] = useState('list');
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
    importFormatID: string;
  }>({
    open: false,
    importFormatID: '',
  });

  const offset = (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT;
  const { data, isLoading, isFetching, isError } = useImportSettingsQuery({
    offset,
    limit: DEFAULT_LIMIT,
  });

  const importSettings = data?.importSettings ?? [];
  const totalCount = data?.totalCount ?? 0;

  const { mutate: deleteImportSettings, isPending: isDeleting } = useDeleteImportSettings();
  const { mutate: createImportSetting } = useCreateImportSetting();
  const [duplicateImportFormatID, setDuplicateImportFormatID] = useState<string | null>(null);
  const { data: importSettingDetail, isSuccess: isDetailLoaded } =
    useImportSettingDetailQuery(duplicateImportFormatID);
  const duplicateProcessingRef = useRef<string | null>(null);

  React.useEffect(() => {
    if (
      isDetailLoaded &&
      importSettingDetail &&
      duplicateImportFormatID &&
      duplicateProcessingRef.current !== duplicateImportFormatID
    ) {
      duplicateProcessingRef.current = duplicateImportFormatID;
      // Create a duplicate with the same data but prepare for creation
      const formatSet = (importSettingDetail.formatSet ?? []).map((format) => ({
        dbColumnName: format.dbColumnName,
        csvColumnIndex: format.layoutOrder, // Both layoutOrder and csvColumnIndex are 1-based
        csvColumnName: format.csvColumnName,
        fixedValue: format.fixedValue,
        joinPreviousFieldFlag: format.joinPreviousFieldFlag,
        joinText: format.joinText,
      }));

      const duplicateData = {
        custShopCode: importSettingDetail.custShopCode,
        importFormatname: `${importSettingDetail.importFormatname} (copy)`,
        systemMemo: importSettingDetail.systemMemo,
        csvSeparateType: importSettingDetail.csvSeparateType as 'c' | 't',
        headerColumnTextFlag: importSettingDetail.headerColumnTextFlag,
        sameSKUImportFlag: importSettingDetail.sameSKUImportFlag,
        csvHeaderColumns: importSettingDetail.csvHeaderColumns,
        formatSet,
      };

      createImportSetting(duplicateData, {
        onSuccess: () => {
          toast.success(t('setting.import:copy.success'));
          duplicateProcessingRef.current = null;
          setDuplicateImportFormatID(null);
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
  }, [isDetailLoaded, importSettingDetail, duplicateImportFormatID, createImportSetting]);

  const handleClickCreate = () => {
    setTab('registration');
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleCopy = (importFormatID: string) => {
    setDuplicateImportFormatID(importFormatID);
  };

  const handleDelete = (importFormatID: string) => {
    setDeleteConfirmDialog({
      open: true,
      importFormatID,
    });
  };

  const handleConfirmDelete = () => {
    deleteImportSettings(
      { importFormatIDs: [deleteConfirmDialog.importFormatID] },
      {
        onSuccess: () => {
          toast.success(t('setting.import:delete.success'));
          setDeleteConfirmDialog({ open: false, importFormatID: '' });
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.import:delete.error'));
          }
          setDeleteConfirmDialog({ open: false, importFormatID: '' });
        },
      },
    );
  };

  if (isLoading || isFetching) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.import:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 mx-6 max-md:mx-0 max-md:p-4 max-md:mb-24 shadow-none border-none">
      <Tabs value={tab} onValueChange={setTab}>
        <div className="border-b border-gray-200">
          <div className="max-md:-mx-4 max-md:px-4 max-md:overflow-x-auto max-md:pb-1">
            <TabsList className="px-0 gap-2 max-md:flex-nowrap max-md:w-max">
              <TabsTrigger value="list" className="px-2">
                {t('setting.import:tabs.list')}
              </TabsTrigger>
              <TabsTrigger value="registration" className="px-2">
                {t('setting.import:tabs.registration')}
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        <TabsContent value="list" className="mt-6 max-md:mt-4">
          <div>
            {/* Header with item count and create button */}
            <div className="mb-4 flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="text-sm text-gray-600">
                {t('setting.import:itemsCount', { count: totalCount })}
              </div>
              <Button
                onClick={handleClickCreate}
                className="flex items-center gap-2 max-md:w-full max-md:justify-center"
              >
                <AddIcon className="h-4 w-4" />
                {t('setting.import:button.create')}
              </Button>
            </div>

            {/* Data Table */}
            <ImportSettingsDataTable
              data={importSettings}
              totalCount={totalCount}
              currentPage={currentPage}
              onPageChange={handlePageChange}
              onCopy={handleCopy}
              onDelete={handleDelete}
            />
          </div>
        </TabsContent>

        <TabsContent value="registration" className="mt-6 max-md:mt-4">
          <div>
            <ImportSettingsRegistration />
          </div>
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      {deleteConfirmDialog.open && (
        <Dialog
          open={deleteConfirmDialog.open}
          onOpenChange={() => setDeleteConfirmDialog({ open: false, importFormatID: '' })}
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
                  onClick={() => setDeleteConfirmDialog({ open: false, importFormatID: '' })}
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
    </div>
  );
};

export default ImportSettingsList;
