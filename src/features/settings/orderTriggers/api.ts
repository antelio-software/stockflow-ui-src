import { ApiDef } from '../../../shared/constants/apiDef';
import AxiosUtil, { withErrorHandling } from '../../../utils/axiosUtil';
import { SearchUtil } from '../../../utils/searchUtil';
import type {
  InternalCreateOrderTriggerRequestDto,
  InternalDeleteOrderTriggerResponseDto,
  InternalDeleteOrderTriggersRequestDto,
  InternalGetOrderTriggersRequestDto,
  InternalGetOrderTriggersResponseDto,
  InternalOrderTriggerDetailDto,
  InternalTriggerActionMasterDto,
  InternalTriggerConditionConcatTypeDto,
  InternalTriggerConditionMasterDto,
  InternalTriggerSubjectDto,
  InternalUpdateOrderTriggerEnabledRequestDto,
  InternalUpdateOrderTriggerRequestDto,
} from './dto';

export const orderTriggerApi = {
  getOrderTriggers: withErrorHandling(
    async (
      params: InternalGetOrderTriggersRequestDto,
    ): Promise<InternalGetOrderTriggersResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.settings.orderTriggers.list()}${queryString}`;

      const res = await AxiosUtil.get<InternalGetOrderTriggersResponseDto>(url);
      return res.data;
    },
    'Failed to fetch order triggers',
  ),
  updateOrderTriggerEnabled: withErrorHandling(
    async (
      triggerId: number,
      params: InternalUpdateOrderTriggerEnabledRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.orderTriggers.updateEnabled(triggerId);
      await AxiosUtil.put<void>(url, params);
    },
    'Failed to update order trigger enabled status',
  ),
  deleteOrderTriggers: withErrorHandling(
    async (
      params: InternalDeleteOrderTriggersRequestDto,
    ): Promise<InternalDeleteOrderTriggerResponseDto[]> => {
      const url = ApiDef.internal.settings.orderTriggers.deleteBulk();
      const res = await AxiosUtil.post<InternalDeleteOrderTriggerResponseDto[]>(url, params);
      return res.data;
    },
    'Failed to delete order triggers',
  ),
  getOrderTriggerDetail: withErrorHandling(
    async (triggerId: number): Promise<InternalOrderTriggerDetailDto> => {
      const url = ApiDef.internal.settings.orderTriggers.detail(triggerId);
      const res = await AxiosUtil.get<InternalOrderTriggerDetailDto>(url);
      return res.data;
    },
    'Failed to fetch order trigger detail',
  ),
  createOrderTrigger: withErrorHandling(
    async (params: InternalCreateOrderTriggerRequestDto): Promise<void> => {
      const url = ApiDef.internal.settings.orderTriggers.create();
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to create order trigger',
  ),
  updateOrderTrigger: withErrorHandling(
    async (triggerId: number, params: InternalUpdateOrderTriggerRequestDto): Promise<void> => {
      const url = ApiDef.internal.settings.orderTriggers.update(triggerId);
      await AxiosUtil.put<void>(url, params);
    },
    'Failed to update order trigger',
  ),
  getConditionConcatTypes: withErrorHandling(
    async (): Promise<InternalTriggerConditionConcatTypeDto[]> => {
      const url = ApiDef.internal.settings.orderTriggers.master.conditionConcatType();
      const res = await AxiosUtil.get<InternalTriggerConditionConcatTypeDto[]>(url);
      return res.data;
    },
    'Failed to fetch condition concat types',
  ),
  getConditions: withErrorHandling(async (): Promise<InternalTriggerConditionMasterDto[]> => {
    const url = ApiDef.internal.settings.orderTriggers.master.condition();
    const res = await AxiosUtil.get<InternalTriggerConditionMasterDto[]>(url);
    return res.data;
  }, 'Failed to fetch conditions'),
  getSubjects: withErrorHandling(async (): Promise<InternalTriggerSubjectDto[]> => {
    const url = ApiDef.internal.settings.orderTriggers.master.subject();
    const res = await AxiosUtil.get<InternalTriggerSubjectDto[]>(url);
    return res.data;
  }, 'Failed to fetch subjects'),
  getActions: withErrorHandling(async (): Promise<InternalTriggerActionMasterDto[]> => {
    const url = ApiDef.internal.settings.orderTriggers.master.action();
    const res = await AxiosUtil.get<InternalTriggerActionMasterDto[]>(url);
    return res.data;
  }, 'Failed to fetch actions'),
};
