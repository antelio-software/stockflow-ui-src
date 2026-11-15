import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { getECMallColor } from '../../../../../../shared/parts/ECMallBadge';
import { SearchFormFieldGroup } from '../../../../../../shared/parts/SearchFormRow';

interface ShopSelectorProps {
  custShopCode: string;
  custShopName?: string | null;
  ecSiteName?: string | null;
  ecSiteCode: string;
}

export const ShopSelector: React.FC<ShopSelectorProps> = ({
  custShopCode,
  custShopName,
  ecSiteName,
  ecSiteCode,
}) => {
  return (
    <SearchFormFieldGroup className="w-full min-w-0 md:w-1/2">
      <Label htmlFor="custShopCode" className="text-base">
        <span className="inline-flex items-center gap-1">
          {t('setting.shops:apiSettings.fields.shop.label')}
        </span>
      </Label>
      <Select value={custShopCode ?? ''} disabled>
        <SelectTrigger
          id="custShopCode"
          className="bg-gray-50 w-full"
          clearable
          value={custShopCode}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {[
            <SelectItem
              key={custShopCode}
              value={custShopCode}
              badge={{
                label: ecSiteName || '',
                dotColor: getECMallColor(ecSiteCode),
              }}
            >
              {custShopName || custShopCode}
            </SelectItem>,
          ]}
        </SelectContent>
      </Select>
    </SearchFormFieldGroup>
  );
};
