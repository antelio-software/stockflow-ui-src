import { t } from 'i18next';
import { ApiDef } from '../../shared/constants/apiDef';
import AxiosUtil, { withErrorHandling } from '../../utils/axiosUtil';
import { SearchUtil } from '../../utils/searchUtil';
import type {
  InternalCsvCreateItemsResponseDto,
  InternalCsvExportItemsRequestDto,
  InternalCsvUpsertItemsResponseDto,
  InternalGetItemInfoResponseDto,
  InternalGetItemResponseDto,
} from './dtos/item-dto';
import {
  type CreateItemFormType,
  type SearchItemsConditionFormType,
  type UpdateItemFormType,
  convertCreateFormToDto,
  convertUpdateFormToDto,
} from './form';

export const itemApi = {
  getItems: withErrorHandling(
    async (condition: SearchItemsConditionFormType): Promise<InternalGetItemResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(condition);
      const url = `${ApiDef.internal.item.list()}${queryString}`;

      const res = await AxiosUtil.get<InternalGetItemResponseDto>(url);
      return res.data;
    },
    'Failed to fetch items',
  ),

  createItem: withErrorHandling(async (form: CreateItemFormType): Promise<void> => {
    const dto = convertCreateFormToDto(form);
    const formData = new FormData();
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && value !== null) {
        if (key === 'setItems' && Array.isArray(value)) {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      }
    }

    if (form.itemImage) {
      formData.append('itemImage', form.itemImage);
    }

    await AxiosUtil.post<void>(ApiDef.internal.item.create(), formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.info('Item created successfully');
  }, t('item.create:form.error.title')),

  bulkDeleteItems: withErrorHandling(async (itemNos: string[]): Promise<void> => {
    const url = ApiDef.internal.item.bulkDelete();
    await AxiosUtil.put<void>(url, { itemNos });
  }, 'Failed to bulk delete items'),

  getItem: withErrorHandling(async (itemNo: string): Promise<InternalGetItemInfoResponseDto> => {
    const url = `${ApiDef.internal.item.detail(itemNo)}`;
    const res = await AxiosUtil.get<InternalGetItemInfoResponseDto>(url);
    return res.data;
  }, 'Failed to fetch item details'),

  updateItem: withErrorHandling(
    async (itemNo: string, updateDateTime: string, form: UpdateItemFormType): Promise<void> => {
      console.info('Updating item with form:', form);

      const dto = convertUpdateFormToDto(itemNo, updateDateTime, form);
      const formData = new FormData();

      for (const [key, value] of Object.entries(dto)) {
        if (value !== undefined && value !== null) {
          if ((key === 'setItems' || key === 'removeSetItemNos') && Array.isArray(value)) {
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, String(value));
          }
        }
      }

      if (form.itemImage) {
        formData.append('itemImage', form.itemImage);
      }

      await AxiosUtil.put<void>(`${ApiDef.internal.item.update(itemNo)}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.info('Item updated successfully');
    },
    t('item.update:form.error.title'),
  ),

  csvImportCreate: withErrorHandling(
    async (params: {
      characterEncoding: string;
      csvFile: File;
    }): Promise<InternalCsvCreateItemsResponseDto> => {
      const formData = new FormData();
      formData.append('characterEncoding', params.characterEncoding);
      formData.append('csvFile', params.csvFile);

      const res = await AxiosUtil.post<InternalCsvCreateItemsResponseDto>(
        ApiDef.internal.item.csvImportCreate(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          validateStatus: (status) => (status ?? 0) < 500,
        },
      );
      return res.data;
    },
    t('item.import-create:toast.uploadFailed'),
  ),

  csvImportUpsert: withErrorHandling(
    async (params: {
      characterEncoding: string;
      csvFile: File;
    }): Promise<InternalCsvUpsertItemsResponseDto> => {
      const formData = new FormData();
      formData.append('characterEncoding', params.characterEncoding);
      formData.append('csvFile', params.csvFile);

      const res = await AxiosUtil.post<InternalCsvUpsertItemsResponseDto>(
        ApiDef.internal.item.csvImportUpsert(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          validateStatus: (status) => (status ?? 0) < 500,
        },
      );
      return res.data;
    },
    'Failed to upsert items CSV',
  ),

  csvExportItems: withErrorHandling(
    async (params: InternalCsvExportItemsRequestDto): Promise<Blob> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.item.csvExport()}${queryString}`;

      const res = await AxiosUtil.get<Blob>(url, {
        responseType: 'blob',
      });
      return res.data;
    },
    'Failed to export items CSV',
  ),

  csvExportItemsForUpsert: withErrorHandling(async (): Promise<Blob> => {
    const res = await AxiosUtil.get<Blob>(ApiDef.internal.item.csvExportForUpsert(), {
      responseType: 'blob',
    });
    return res.data;
  }, 'Failed to export items CSV for upsert'),
};
