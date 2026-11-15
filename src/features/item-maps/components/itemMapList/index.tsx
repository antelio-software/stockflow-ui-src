import {
  Button,
  CautionCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  WarningFilledIcon,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { useState } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';
import type { ApiError } from '../../../../utils/axiosUtil';
import type {
  InternalDeleteItemMapRequestDto,
  InternalGetItemMapDetailDto,
  InternalUpdateItemMapEntryDto,
  InternalUpdateItemMapsRequestDto,
} from '../../dtos/item-map-dto';
import type { SearchItemMapConditionFormType } from '../../form';
import { useItemMapMutations } from '../../hooks';
import ItemMapDataTable from './ItemMapDataTable';
import { SearchItemMapForm } from './SearchItemMapForm';

interface ItemMapListProps {
  defaultSearchCondition?: SearchItemMapConditionFormType;
}

export const ItemMapList: React.FC<ItemMapListProps> = ({ defaultSearchCondition }) => {
  const navigate = useNavigate();

  const {
    formState: searchCondition,
    setFormState: setSearchCondition,
    appliedState: apiSearchCondition,
    commitFormState,
  } = useDeferredSearchCondition<SearchItemMapConditionFormType>(defaultSearchCondition ?? {});

  const [selectedItemNos, setSelectedItemNos] = useState<string[]>([]);
  const [unlinkConfirmDialog, setUnlinkConfirmDialog] = useState<{
    open: boolean;
    message: string;
    type: 'single' | 'bulk';
    target?: InternalDeleteItemMapRequestDto;
    targets?: InternalDeleteItemMapRequestDto[];
  }>({
    open: false,
    message: '',
    type: 'single',
  });

  const [updateConfirmDialog, setUpdateConfirmDialog] = useState<{
    open: boolean;
    message: string;
    type: 'bulk' | 'single';
    syncStockFlag?: boolean;
    itemNo?: string;
    custShopCode?: string;
    ecItemNo?: string;
    ecItemSKUNo?: string;
    ecColorCode?: string;
    ecSizeCode?: string;
    bulkEntries?: InternalUpdateItemMapEntryDto[];
  }>({
    open: false,
    message: '',
    type: 'single',
  });

  const {
    deleteItemMap,
    deleteItemMaps,
    isDeleting: isUnlinking,
    isBulkDeleting: isBulkUnlinking,
    updateItemMaps,
    isUpdatingItemMaps,
  } = useItemMapMutations();

  const handleSearch = (formData: SearchItemMapConditionFormType) => {
    commitFormState(formData);
  };

  const handleClickDetail = (itemNo: string) => {
    navigate({ to: PageDef[PageEnum.ITEM_UPDATE].path, params: { itemNo } });
  };

  const handleUnlink = async () => {
    const handleUnlinkError = (error: ApiError) => {
      if (error.errors && error.errors.length > 0) {
        const errorMessage = error.errors.map((e) => e.error.message).join('\n');
        toast.error(errorMessage);
      } else {
        toast.error(t('item.map-list:delete.error'));
      }
      setUnlinkConfirmDialog((prev) => ({ ...prev, open: false }));
    };

    if (unlinkConfirmDialog.type === 'bulk') {
      const targets = unlinkConfirmDialog.targets ?? [];
      if (targets.length === 0) {
        toast.error(t('item.map-list:delete.error'));
        setUnlinkConfirmDialog((prev) => ({ ...prev, open: false }));
        return;
      }
      deleteItemMaps(targets, {
        onSuccess: () => {
          setSelectedItemNos([]);
          setUnlinkConfirmDialog({
            open: false,
            message: '',
            type: 'single',
            target: undefined,
            targets: undefined,
          });
        },
        onError: handleUnlinkError,
      });
      return;
    }

    const target = unlinkConfirmDialog.target;
    if (!target?.itemNo || !target?.custShopCode || !target?.ecItemNo) {
      toast.error(t('item.map-list:delete.error'));
      setUnlinkConfirmDialog((prev) => ({ ...prev, open: false }));
      return;
    }

    deleteItemMap(target, {
      onSuccess: () => {
        setSelectedItemNos([]);
        setUnlinkConfirmDialog({
          open: false,
          message: '',
          type: 'single',
          target: undefined,
          targets: undefined,
        });
      },
      onError: handleUnlinkError,
    });
  };

  const handleUpdate = () => {
    const { syncStockFlag, type, bulkEntries } = updateConfirmDialog;

    if (syncStockFlag === undefined) {
      toast.error(t('item.map-list:updateConfirmDialog.errorMessage'));
      setUpdateConfirmDialog((prev) => ({ ...prev, open: false }));
      return;
    }

    if (type === 'bulk' && bulkEntries && bulkEntries.length > 0) {
      const body: InternalUpdateItemMapsRequestDto = { itemMaps: bulkEntries };
      updateItemMaps(body, {
        onSuccess: () => {
          setUpdateConfirmDialog({
            open: false,
            message: '',
            type: 'single',
            bulkEntries: undefined,
          });
          setSelectedItemNos([]);
          toast.success(t('item.map-list:updateConfirmDialog.successMessage'));
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('item.map-list:updateConfirmDialog.errorMessage'));
          }
          setUpdateConfirmDialog((prev) => ({ ...prev, open: false }));
        },
      });
      return;
    }

    const { itemNo, custShopCode, ecItemNo, ecItemSKUNo, ecColorCode, ecSizeCode } =
      updateConfirmDialog;
    if (!itemNo || !custShopCode || !ecItemNo) {
      toast.error(t('item.map-list:updateConfirmDialog.errorMessage'));
      setUpdateConfirmDialog((prev) => ({ ...prev, open: false }));
      return;
    }
    const entry: InternalUpdateItemMapEntryDto = {
      itemNo,
      custShopCode,
      ecItemNo,
      syncStockFlag,
      ecItemSKUNo: ecItemSKUNo ?? '',
      ecColorCode: ecColorCode ?? '',
      ecSizeCode: ecSizeCode ?? '',
    };
    const body: InternalUpdateItemMapsRequestDto = { itemMaps: [entry] };
    updateItemMaps(body, {
      onSuccess: () => {
        setUpdateConfirmDialog({
          open: false,
          message: '',
          type: 'single',
          syncStockFlag: undefined,
          itemNo: undefined,
          custShopCode: undefined,
          ecItemNo: undefined,
          ecItemSKUNo: undefined,
          ecColorCode: undefined,
          ecSizeCode: undefined,
        });
        setSelectedItemNos([]);
        toast.success(t('item.map-list:updateConfirmDialog.successMessage'));
      },
      onError: (error: ApiError) => {
        if (error.errors && error.errors.length > 0) {
          const errorMessage = error.errors.map((e) => e.error.message).join('\n');
          toast.error(errorMessage);
        } else {
          toast.error(t('item.map-list:updateConfirmDialog.errorMessage'));
        }
        setUpdateConfirmDialog((prev) => ({ ...prev, open: false }));
      },
    });
  };

  const handleOpenBulkDelete = (entries: InternalGetItemMapDetailDto[]) => {
    const targets: InternalDeleteItemMapRequestDto[] = entries.map((row) => ({
      itemNo: row.itemNo,
      custShopCode: row.custShopCode,
      ecItemNo: row.ecItemNo,
      ecItemSKUNo: row.ecItemSKUNo ?? undefined,
      ecColorCode: row.ecColorCode ?? undefined,
      ecSizeCode: row.ecSizeCode ?? undefined,
    }));
    setUnlinkConfirmDialog({
      open: true,
      message: t('item.list:table.toolbar.bulkDelete.confirm'),
      type: 'bulk',
      target: undefined,
      targets,
    });
  };

  const handleOpenDeleteSingleDialog = (entry: InternalGetItemMapDetailDto) => {
    setUnlinkConfirmDialog({
      open: true,
      message: t('item.list:deleteConfirmDialog.message', {
        itemNo: entry.itemNo,
      }),
      type: 'single',
      target: {
        itemNo: entry.itemNo,
        custShopCode: entry.custShopCode,
        ecItemNo: entry.ecItemNo,
        ecItemSKUNo: entry.ecItemSKUNo ?? undefined,
        ecColorCode: entry.ecColorCode ?? undefined,
        ecSizeCode: entry.ecSizeCode ?? undefined,
      },
      targets: undefined,
    });
  };

  const handleOpenUpdateSingleDialog = (
    itemNo: string,
    custShopCode: string,
    ecItemNo: string,
    syncStockFlag: boolean,
    ecItemSKUNo?: string,
    ecColorCode?: string,
    ecSizeCode?: string,
  ) => {
    const message = syncStockFlag
      ? t('item.map-list:updateConfirmDialog.message', { itemNo })
      : t('item.map-list:deleteConfirmDialog.singleItemConfirmMessage', { itemNo });
    setUpdateConfirmDialog({
      open: true,
      message,
      type: 'single',
      itemNo,
      syncStockFlag,
      custShopCode,
      ecItemNo,
      ecItemSKUNo,
      ecColorCode,
      ecSizeCode,
    });
  };

  const handleOpenBulkSyncStock = (
    entries: InternalGetItemMapDetailDto[],
    syncStockFlag: boolean,
  ) => {
    const bulkEntries: InternalUpdateItemMapEntryDto[] = entries.map((row) => ({
      itemNo: row.itemNo,
      custShopCode: row.custShopCode,
      ecItemNo: row.ecItemNo,
      syncStockFlag,
      ecItemSKUNo: row.ecItemSKUNo ?? '',
      ecColorCode: row.ecColorCode ?? '',
      ecSizeCode: row.ecSizeCode ?? '',
    }));
    const message = syncStockFlag
      ? t('item.map-list:table.toolbar.syncStock.confirm')
      : t('item.map-list:table.toolbar.unSyncStock.confirm');
    setUpdateConfirmDialog({
      open: true,
      message,
      type: 'bulk',
      syncStockFlag,
      bulkEntries,
    });
  };

  const isUnSyncSingleAction =
    updateConfirmDialog.type === 'single' && updateConfirmDialog.syncStockFlag === false;

  return (
    <div className="bg-white rounded-2xl p-6 mx-6 max-md:mx-0 max-md:p-4 max-md:mb-24 shadow-none border-none">
      <SearchItemMapForm
        searchCondition={searchCondition}
        setSearchCondition={setSearchCondition}
        onSearch={handleSearch}
      />
      <div className="mt-6 max-md:mt-4">
        <ItemMapDataTable
          searchCondition={apiSearchCondition}
          setSelectedItemNos={setSelectedItemNos}
          selectedItemNos={selectedItemNos}
          onClickDetailButton={handleClickDetail}
          onClickUpdateSingleButton={handleOpenUpdateSingleDialog}
          onClickDeleteButton={handleOpenDeleteSingleDialog}
          onBulkSyncStock={handleOpenBulkSyncStock}
          onBulkDelete={handleOpenBulkDelete}
        />
      </div>
      {unlinkConfirmDialog.open && (
        <Dialog
          open={unlinkConfirmDialog.open}
          onOpenChange={() =>
            setUnlinkConfirmDialog({
              open: false,
              message: '',
              type: 'single',
              target: undefined,
              targets: undefined,
            })
          }
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <CautionCircleFilledIcon className="w-12 h-12 text-red-500" />
            </div>
            <DialogTitle>{t('item.list:deleteConfirmDialog.title')}</DialogTitle>
            <p className="text-sm text-gray-600">{unlinkConfirmDialog.message}</p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() =>
                    setUnlinkConfirmDialog({
                      open: false,
                      message: '',
                      type: 'single',
                      target: undefined,
                      targets: undefined,
                    })
                  }
                >
                  {t('item.list:deleteConfirmDialog.cancelButton')}
                </Button>
                <Button
                  className="w-1/2"
                  variant="destructive"
                  onClick={handleUnlink}
                  disabled={isUnlinking || isBulkUnlinking}
                >
                  {isUnlinking || isBulkUnlinking
                    ? t('common:deleting')
                    : t('item.list:deleteConfirmDialog.confirmButton')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      {updateConfirmDialog.open && (
        <Dialog
          open={updateConfirmDialog.open}
          onOpenChange={() =>
            setUpdateConfirmDialog({
              open: false,
              message: '',
              type: 'single',
              syncStockFlag: undefined,
              bulkEntries: undefined,
              itemNo: undefined,
              custShopCode: undefined,
              ecItemNo: undefined,
              ecItemSKUNo: undefined,
              ecColorCode: undefined,
              ecSizeCode: undefined,
            })
          }
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              {isUnSyncSingleAction ? (
                <CautionCircleFilledIcon className="w-12 h-12 text-red-500" />
              ) : (
                <WarningFilledIcon className="w-12 h-12 text-yellow-500" />
              )}
            </div>
            <DialogTitle>
              {isUnSyncSingleAction
                ? t('item.map-list:deleteConfirmDialog.title')
                : t('item.map-list:updateConfirmDialog.title')}
            </DialogTitle>
            <p
              className={`text-sm text-gray-600 ${isUnSyncSingleAction ? 'whitespace-pre-line mt-2' : ''}`}
            >
              {updateConfirmDialog.message}
            </p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() =>
                    setUpdateConfirmDialog({
                      open: false,
                      message: '',
                      type: 'single',
                      syncStockFlag: undefined,
                      bulkEntries: undefined,
                      itemNo: undefined,
                      custShopCode: undefined,
                      ecItemNo: undefined,
                      ecItemSKUNo: undefined,
                      ecColorCode: undefined,
                      ecSizeCode: undefined,
                    })
                  }
                >
                  {isUnSyncSingleAction
                    ? t('item.map-list:deleteConfirmDialog.cancelButton')
                    : t('item.map-list:updateConfirmDialog.cancelButton')}
                </Button>
                <Button
                  className="w-1/2"
                  variant={isUnSyncSingleAction ? 'destructive' : undefined}
                  disabled={isUpdatingItemMaps}
                  onClick={handleUpdate}
                >
                  {isUpdatingItemMaps
                    ? t('common:saving')
                    : updateConfirmDialog.type === 'bulk'
                      ? updateConfirmDialog.syncStockFlag
                        ? t('item.map-list:table.toolbar.syncStock.button')
                        : t('item.map-list:table.toolbar.unSyncStock.button')
                      : isUnSyncSingleAction
                        ? t('item.map-list:deleteConfirmDialog.confirmButton')
                        : t('item.map-list:updateConfirmDialog.confirmButton')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
