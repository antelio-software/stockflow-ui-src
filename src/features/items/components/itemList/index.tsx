import {
  Button,
  CautionCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  toast,
} from '@acme/design-system';

import { t } from 'i18next';
import { useState } from 'react';

import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';
import type { ApiError } from '../../../../utils/axiosUtil';
import type { SearchItemsConditionFormType } from '../../form';
import { useItemMutations } from '../../hooks';
import ItemDataTable from './ItemDataTable';
import SearchItemForm from './SearchItemForm';

interface ItemListProps {
  defaultSearchCondition?: SearchItemsConditionFormType;
}

export const ItemList: React.FC<ItemListProps> = ({ defaultSearchCondition }) => {
  const {
    formState: searchCondition,
    setFormState: setSearchCondition,
    appliedState: apiSearchCondition,
    commitFormState,
  } = useDeferredSearchCondition<SearchItemsConditionFormType>(defaultSearchCondition ?? {});
  const [selectedItemNos, setSelectedItemNos] = useState<string[]>([]);
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
    message: string;
    itemNos: string[];
    type: 'bulk' | 'single';
  }>({
    open: false,
    message: '',
    itemNos: [],
    type: 'bulk',
  });

  const { bulkDeleteItems, isDeleting } = useItemMutations();

  const handleDelete = async () => {
    bulkDeleteItems(deleteConfirmDialog.itemNos, {
      onSuccess: () => {
        if (deleteConfirmDialog.type === 'bulk') {
          setSelectedItemNos([]);
        }
        setDeleteConfirmDialog({ open: false, message: '', itemNos: [], type: 'bulk' });
      },
      onError: (error: ApiError) => {
        if (error.errors && error.errors.length > 0) {
          const errorMessage = error.errors.map((e) => e.error.message).join('\n');
          toast.error(errorMessage);
        } else {
          toast.error(t('item.list:deleteConfirmDialog.errorMessage'));
        }
        setDeleteConfirmDialog((prev) => ({ ...prev, open: false }));
      },
    });
  };

  const handleSearch = (formData: SearchItemsConditionFormType) => {
    commitFormState(formData);
  };

  const handleOpenDeleteSingleDialog = (itemNo: string) => {
    setDeleteConfirmDialog({
      open: true,
      message: t('item.list:deleteConfirmDialog.singleItemConfirmMessage', { itemNo }),
      itemNos: [itemNo],
      type: 'single',
    });
  };

  const handleBulkDelete = () => {
    setDeleteConfirmDialog({
      open: true,
      message: t('item.list:table.toolbar.bulkDelete.confirm'),
      itemNos: selectedItemNos,
      type: 'bulk',
    });
  };

  return (
    <div className="bg-white rounded-2xl p-6 mx-6 max-md:mx-0 max-md:p-4 max-md:mb-24 shadow-none border-none">
      <SearchItemForm
        searchCondition={searchCondition}
        setSearchCondition={setSearchCondition}
        onSearch={handleSearch}
      />

      <div className="mt-6 max-md:mt-4">
        <ItemDataTable
          searchCondition={apiSearchCondition}
          setSelectedItemNos={setSelectedItemNos}
          onBulkDelete={handleBulkDelete}
          selectedItemNos={selectedItemNos}
          onDeleteItem={handleOpenDeleteSingleDialog}
        />
      </div>
      {deleteConfirmDialog.open && (
        <Dialog
          open={deleteConfirmDialog.open}
          onOpenChange={() =>
            setDeleteConfirmDialog({
              open: false,
              message: '',
              itemNos: [],
              type: 'bulk',
            })
          }
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <CautionCircleFilledIcon className="w-12 h-12 text-red-500" />
            </div>
            <DialogTitle>{t('item.list:deleteConfirmDialog.title')}</DialogTitle>
            <p className="text-sm text-gray-600">{deleteConfirmDialog.message}</p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() =>
                    setDeleteConfirmDialog({ open: false, message: '', itemNos: [], type: 'bulk' })
                  }
                >
                  {t('item.list:deleteConfirmDialog.cancelButton')}
                </Button>
                <Button
                  className="w-1/2"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting
                    ? t('common:deleting')
                    : t('item.list:deleteConfirmDialog.confirmButton')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
