import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { queryKeys } from '../constants/queryKeys';
import { systemMastersApi } from './api';

export const useItemTypeCodes = () => {
  const {
    data: itemTypeCodes = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.itemTypes(),
    queryFn: () => systemMastersApi.getItemTypeCodes(),
  });

  const itemTypeCodeMap = useMemo(() => {
    const map = new Map<string, (typeof itemTypeCodes)[number]>();
    for (const itemType of itemTypeCodes) {
      if (itemType?.code) {
        map.set(itemType.code, itemType);
      }
    }
    return map;
  }, [itemTypeCodes]);

  return {
    itemTypeCodes,
    itemTypeCodeMap,
    isItemTypeCodesLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const useItemGroupCodes = () => {
  const {
    data: itemGroupCodes = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.itemGroups(),
    queryFn: () => systemMastersApi.getItemGroupCodes(),
  });

  return {
    itemGroupCodes,
    isItemGroupCodesLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const useEcSiteCodes = () => {
  const {
    data: ecSiteCodes = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.ecSites(),
    queryFn: () => systemMastersApi.getEcSiteCodes(),
  });

  return {
    ecSiteCodes,
    isEcSiteCodesLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const useSiteCodes = () => {
  const {
    data: siteCodes = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.siteCodes(),
    queryFn: () => systemMastersApi.getSiteCodes(),
  });

  return {
    siteCodes,
    isSiteCodesLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const useTransporterCodes = () => {
  const {
    data: transporterCodes = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.transporterCodes(),
    queryFn: () => systemMastersApi.getTransporterCodes(),
  });

  return {
    transporterCodes,
    isTransporterCodesLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const useArrivalTransporterTypeCodes = () => {
  const {
    data: arrivalTransporterTypeCodes = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.arrivalTransporterTypeCodes(),
    queryFn: () => systemMastersApi.getArrivalTransporterTypeCodes(),
  });

  return {
    arrivalTransporterTypeCodes,
    isArrivalTransporterTypeCodesLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const usePrefNames = () => {
  const {
    data: prefNames = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.prefNames(),
    queryFn: () => systemMastersApi.getPrefNames(),
  });

  return {
    prefNames,
    isPrefNamesLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const useEcOrderStateCodes = () => {
  const {
    data: ecOrderStateCodes = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.ecOrderStateCodes(),
    queryFn: () => systemMastersApi.getEcOrderStateCodes(),
  });

  return {
    ecOrderStateCodes,
    isEcOrderStateCodesLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const useOptionWrappingCodes = () => {
  const {
    data: optionWrappingCodes = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.optionWrappingCodes(),
    queryFn: () => systemMastersApi.getOptionWrappingCodes(),
  });

  return {
    optionWrappingCodes,
    isOptionWrappingCodesLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const useTransporterCodesB2B = () => {
  const {
    data: transporterCodesB2B = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.transporterCodesB2B(),
    queryFn: () => systemMastersApi.getTransporterCodesB2B(),
  });

  return {
    transporterCodesB2B,
    isTransporterCodesB2BLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const useTransporterCodesB2C = () => {
  const {
    data: transporterCodesB2C = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.transporterCodesB2C(),
    queryFn: () => systemMastersApi.getTransporterCodesB2C(),
  });

  return {
    transporterCodesB2C,
    isTransporterCodesB2CLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const useDelivSlipIssueMethods = () => {
  const {
    data: delivSlipIssueMethods = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.delivSlipIssueMethods(),
    queryFn: () => systemMastersApi.getDelivSlipIssueMethods(),
  });

  return {
    delivSlipIssueMethods,
    isDelivSlipIssueMethodsLoading: isLoading,
    isFetching,
    isDelivSlipIssueMethodsError: isError,
    delivSlipIssueMethodsError: error,
    refetch,
  };
};

export const useDeliveryTimes = (transporterCode?: string | null) => {
  const shouldFetch = Boolean(transporterCode);
  const {
    data: deliveryTimes = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.deliveryTimes(transporterCode ?? ''),
    queryFn: () => systemMastersApi.getDeliveryTimes(transporterCode as string),
    enabled: shouldFetch,
  });

  return {
    deliveryTimes,
    isDeliveryTimesLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const usePaymentMethods = () => {
  const {
    data: paymentMethods = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.paymentMethods(),
    queryFn: () => systemMastersApi.getPaymentMethods(),
  });

  return {
    paymentMethods,
    isPaymentMethodsLoading: isLoading,
    isFetching,
    isPaymentMethodsError: isError,
    refetch,
  };
};

export const useItemNo = (params: {
  limit: number;
  offset: number;
  itemNo?: string;
  itemName?: string;
}) => {
  const {
    data: itemNoList = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.itemNo(params),
    queryFn: () => systemMastersApi.getItemNo(params),
    placeholderData: keepPreviousData,
  });

  return {
    itemNoList,
    isItemNoLoading: isLoading,
    isFetching,
    refetch,
  };
};

export const useItemNoNonSetItem = () => {
  const {
    data: itemNoNonSetItem = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.systemMasters.itemNoNonSetItem(),
    queryFn: () => systemMastersApi.getItemNoNonSetItem(),
  });

  return {
    itemNoNonSetItem,
    isItemNoNonSetItemLoading: isLoading,
    isFetching,
    refetch,
  };
};
