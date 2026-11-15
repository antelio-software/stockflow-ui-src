import { t } from 'i18next';
import { ApiDef } from '../../shared/constants/apiDef';
import AxiosUtil, { withErrorHandling } from '../../utils/axiosUtil';
import { SearchUtil } from '../../utils/searchUtil';
import type {
  InternalCreateItemMapsRequestDto,
  InternalCreateItemMapsResponseDto,
  InternalDeleteItemMapRequestDto,
  InternalGetItemMapRequestDto,
  InternalGetItemMapResponseDto,
  InternalGetItemMapsFromECSiteApiRequestDto,
  InternalGetItemMapsResponseDto,
  InternalUpdateItemMapRequestDto,
  InternalUpdateItemMapsRequestDto,
} from './dtos/item-map-dto';

export const itemMapApi = {
  getItemMaps: withErrorHandling(
    async (params: InternalGetItemMapRequestDto): Promise<InternalGetItemMapResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.itemMap.list()}${queryString}`;

      const res = await AxiosUtil.get<InternalGetItemMapResponseDto>(url);
      return res.data;
    },
    'Failed to fetch item maps',
  ),

  createItemMaps: withErrorHandling(
    async (dto: InternalCreateItemMapsRequestDto): Promise<InternalCreateItemMapsResponseDto[]> => {
      const res = await AxiosUtil.post<InternalCreateItemMapsResponseDto[]>(
        ApiDef.internal.itemMap.create(),
        dto,
      );
      return res.data;
    },
    t('item.map-create:form.error.createFailed'),
  ),

  deleteItemMap: withErrorHandling(
    async (params: InternalDeleteItemMapRequestDto): Promise<void> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.itemMap.delete()}${queryString}`;

      await AxiosUtil.delete(url);
    },
    t('item.map-list:delete.error'),
  ),

  updateItemMap: withErrorHandling(
    async (
      itemNo: string,
      body: Omit<InternalUpdateItemMapRequestDto, 'itemNo'>,
    ): Promise<void> => {
      const url = ApiDef.internal.itemMap.update(itemNo);

      await AxiosUtil.put(url, body);
    },
    t('item.map-list:update.error'),
  ),

  updateItemMaps: withErrorHandling(
    async (body: InternalUpdateItemMapsRequestDto): Promise<void> => {
      await AxiosUtil.put(ApiDef.internal.itemMap.updateBulk(), body);
    },
    t('item.map-list:update.error'),
  ),

  getItemMapsFromCsv: withErrorHandling(
    async (
      custShopCode: string,
      csvFile: File,
      optionCsvFile?: File | null,
    ): Promise<InternalGetItemMapsResponseDto[]> => {
      const formData = new FormData();
      formData.append('custShopCode', custShopCode);
      formData.append('csvFile', csvFile);
      if (optionCsvFile) {
        formData.append('optionCsvFile', optionCsvFile);
      }

      const res = await AxiosUtil.post<InternalGetItemMapsResponseDto[]>(
        ApiDef.internal.itemMap.csvList(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return res.data;
    },
    t('item.map-create:dataImport.error.title'),
  ),

  getItemMapsFromShopserveCsv: withErrorHandling(
    async (custShopCode: string, csvFile: File): Promise<InternalGetItemMapsResponseDto[]> => {
      const formData = new FormData();
      formData.append('custShopCode', custShopCode);
      formData.append('csvFile', csvFile);

      const res = await AxiosUtil.post<InternalGetItemMapsResponseDto[]>(
        ApiDef.internal.itemMap.csvListShopserve(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return res.data;
    },
    t('item.map-create:dataImport.error.title'),
  ),

  getItemMapsFromYahooCsv: withErrorHandling(
    async (custShopCode: string, csvFile: File): Promise<InternalGetItemMapsResponseDto[]> => {
      const formData = new FormData();
      formData.append('custShopCode', custShopCode);
      formData.append('csvFile', csvFile);

      const res = await AxiosUtil.post<InternalGetItemMapsResponseDto[]>(
        ApiDef.internal.itemMap.csvListYahoo(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return res.data;
    },
    t('item.map-create:dataImport.error.title'),
  ),

  getItemMapsFromMakeshopCsv: withErrorHandling(
    async (
      custShopCode: string,
      csvFile: File,
      optionCsvFile?: File | null,
    ): Promise<InternalGetItemMapsResponseDto[]> => {
      const formData = new FormData();
      formData.append('custShopCode', custShopCode);
      formData.append('csvFile', csvFile);
      if (optionCsvFile) {
        formData.append('optionCsvFile', optionCsvFile);
      }

      const res = await AxiosUtil.post<InternalGetItemMapsResponseDto[]>(
        ApiDef.internal.itemMap.csvListMakeshop(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return res.data;
    },
    t('item.map-create:dataImport.error.title'),
  ),

  getItemMapsFromRakutenCsv: withErrorHandling(
    async (
      custShopCode: string,
      csvFile: File,
      selectCsvFile: File,
    ): Promise<InternalGetItemMapsResponseDto[]> => {
      const formData = new FormData();
      formData.append('custShopCode', custShopCode);
      formData.append('csvFile', csvFile);
      formData.append('selectCsvFile', selectCsvFile);

      const res = await AxiosUtil.post<InternalGetItemMapsResponseDto[]>(
        ApiDef.internal.itemMap.csvListRakuten(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return res.data;
    },
    t('item.map-create:dataImport.error.title'),
  ),

  getItemMapsFromRakutenSkuCsv: withErrorHandling(
    async (custShopCode: string, csvFile: File): Promise<InternalGetItemMapsResponseDto[]> => {
      const formData = new FormData();
      formData.append('custShopCode', custShopCode);
      formData.append('csvFile', csvFile);

      const res = await AxiosUtil.post<InternalGetItemMapsResponseDto[]>(
        ApiDef.internal.itemMap.csvListRakutenSku(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return res.data;
    },
    t('item.map-create:dataImport.error.title'),
  ),

  getItemMapsFromQoo10Csv: withErrorHandling(
    async (
      custShopCode: string,
      csvFile: File,
      optionCsvFile: File,
    ): Promise<InternalGetItemMapsResponseDto[]> => {
      const formData = new FormData();
      formData.append('custShopCode', custShopCode);
      formData.append('csvFile', csvFile);
      formData.append('optionCsvFile', optionCsvFile);

      const res = await AxiosUtil.post<InternalGetItemMapsResponseDto[]>(
        ApiDef.internal.itemMap.csvListQoo10(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return res.data;
    },
    t('item.map-create:dataImport.error.title'),
  ),

  getItemMapsFromECSiteApi: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetItemMapsResponseDto[]> => {
      const params: InternalGetItemMapsFromECSiteApiRequestDto = {
        custShopCode,
      };
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.itemMap.ecSiteApiList()}${queryString}`;

      const res = await AxiosUtil.get<InternalGetItemMapsResponseDto[]>(url);
      return res.data;
    },
    t('item.map-create:apiImport.error.title'),
  ),
};
