import type { ComboboxOption } from '@acme/design-system';
import { getECMallColor } from '../../../shared/parts/ECMallBadge';
import type { InternalShopSummaryDto } from './dto';

export function shopsToComboboxOptions(shops: InternalShopSummaryDto[]): ComboboxOption[] {
  return shops.map((shop) => ({
    value: shop.custShopCode,
    label: shop.custShopName ?? shop.custShopStoreName ?? shop.custShopCode,
    badge: { label: shop.ecSiteName, dotColor: getECMallColor(shop.ecSiteCode) },
  }));
}
