import { supportsApiStockOperation } from '../../../../src/features/settings/shops/components/api-settings/layout/apiSettingsCapability';
import { EC_SITE_CODE } from '../../../../src/shared/constants/const';

describe('supportsApiStockOperation', () => {
  it('returns false for CROSS_MALL', () => {
    expect(supportsApiStockOperation(EC_SITE_CODE.CROSS_MALL)).toBe(false);
  });

  it('returns true for stock-capable EC sites', () => {
    expect(supportsApiStockOperation(EC_SITE_CODE.SHOPIFY)).toBe(true);
    expect(supportsApiStockOperation(EC_SITE_CODE.YAHOO)).toBe(true);
  });
});
