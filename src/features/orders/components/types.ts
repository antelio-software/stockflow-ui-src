import type { Control } from 'react-hook-form';

import type { InternalShopSummaryDto } from '../../settings/shops/dto';
import type { CreateOrderFormType } from '../form/order-create-form';

export interface SectionProps {
  control: Control<CreateOrderFormType>;
}

export interface BasicInfoSectionProps extends SectionProps {
  shops: InternalShopSummaryDto[];
  isLoading: boolean;
  isUpdate?: boolean;
}

export type PackingOption = {
  value: string;
  label: string;
};

export type ItemDetailMap = Record<
  string,
  {
    salesPageURL?: string | null;
    itemTypeCode?: string | null;
    caseShippingFlag?: boolean;
  }
>;
