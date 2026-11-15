import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../shared/constants/queryKeys';
import { transporterApi } from './api';

export const useTransportersAllQuery = () => {
  return useQuery({
    queryKey: queryKeys.settings.transporters.listAll(),
    queryFn: () => transporterApi.getTransportersAll(),
  });
};

export const useTransportersBtoBQuery = () => {
  return useQuery({
    queryKey: queryKeys.settings.transporters.listBToB(),
    queryFn: () => transporterApi.getTransportersBtoB(),
  });
};

export const useTransportersBtoCQuery = () => {
  return useQuery({
    queryKey: queryKeys.settings.transporters.listBToC(),
    queryFn: () => transporterApi.getTransportersBtoC(),
  });
};
