import { EC_SITE_CODE } from '../../../../../../shared/constants/const';

export function supportsApiStockOperation(ecSiteCode: string): boolean {
  return ecSiteCode !== EC_SITE_CODE.CROSS_MALL;
}
