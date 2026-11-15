import { Badge } from '@acme/design-system';
import { t } from 'i18next';
import { EC_SITE_CODE } from '../constants/const';
import {
  MALL_AMAZON_COLOR,
  MALL_AU_PAY_COLOR,
  MALL_BASE_COLOR,
  MALL_B_CART_COLOR,
  MALL_COLOR_ME_COLOR,
  MALL_CROSS_MALL_COLOR,
  MALL_EC_CUBE_4_COLOR,
  MALL_EC_FORCE_COLOR,
  MALL_FUTURE_SHOP_COLOR,
  MALL_GENERAL_PURPOSE_COLOR,
  MALL_GOQ_SYSTEM_COLOR,
  MALL_KUROSUMA_COLOR,
  MALL_MAKE_SHOP_COLOR,
  MALL_MAKE_SHOP_V2_COLOR,
  MALL_NETSEA_COLOR,
  MALL_NEXT_ENGINE_COLOR,
  MALL_QOO10_COLOR,
  MALL_RAKUTEN_COLOR,
  MALL_SHOPIFY_COLOR,
  MALL_SHOPIFY_V2_COLOR,
  MALL_SHOPLIST_COLOR,
  MALL_SHOP_SERVE_COLOR,
  MALL_STORES_COLOR,
  MALL_TEMU_COLOR,
  MALL_YAHOO_COLOR,
  MALL_ZOZOTOWN_COLOR,
} from '../constants/ui';

interface BadgeProps {
  label?: string;
  dotColor?: string; // Optional prop for custom dot color
  className?: string;
}

const BadgeElement: React.FC<BadgeProps> = ({ className, label, dotColor }) => (
  <Badge className={`rounded-full p-2 flex items-center gap-1 ${className}`}>
    <div style={{ backgroundColor: dotColor }} className="w-1.5 h-1.5 rounded-full inline-block" />
    <span>{label}</span>
  </Badge>
);

export const GeneralPurposeBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.generic')}
    dotColor={MALL_GENERAL_PURPOSE_COLOR}
    className={className}
  />
);

export const AmazonBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.amazon')}
    dotColor={MALL_AMAZON_COLOR}
    className={className}
  />
);

export const RakutenBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.rakuten')}
    dotColor={MALL_RAKUTEN_COLOR}
    className={className}
  />
);

export const YahooBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.yahoo')}
    dotColor={MALL_YAHOO_COLOR}
    className={className}
  />
);

export const Qoo10Badge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.qoo10')}
    dotColor={MALL_QOO10_COLOR}
    className={className}
  />
);

export const AuPayBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.auPay')}
    dotColor={MALL_AU_PAY_COLOR}
    className={className}
  />
);

export const ShoplistBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.shoplist')}
    dotColor={MALL_SHOPLIST_COLOR}
    className={className}
  />
);
export const ZozotownBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.zozotown')}
    dotColor={MALL_ZOZOTOWN_COLOR}
    className={className}
  />
);

export const NetseaBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.netsea')}
    dotColor={MALL_NETSEA_COLOR}
    className={className}
  />
);
export const ShopifyBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.shopify')}
    dotColor={MALL_SHOPIFY_COLOR}
    className={className}
  />
);
export const ShopifyV2Badge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.shopifyV2')}
    dotColor={MALL_SHOPIFY_V2_COLOR}
    className={className}
  />
);
export const ColorMeBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.colorMe')}
    dotColor={MALL_COLOR_ME_COLOR}
    className={className}
  />
);

export const BaseBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.base')}
    dotColor={MALL_BASE_COLOR}
    className={className}
  />
);
export const ShopServeBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.shopServe')}
    dotColor={MALL_SHOP_SERVE_COLOR}
    className={className}
  />
);
export const EcCube4Badge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.ecCube4')}
    dotColor={MALL_EC_CUBE_4_COLOR}
    className={className}
  />
);

export const EcForceBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.ecForce')}
    dotColor={MALL_EC_FORCE_COLOR}
    className={className}
  />
);

export const BCartBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.bCart')}
    dotColor={MALL_B_CART_COLOR}
    className={className}
  />
);

export const FutureshopBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.futureshop')}
    dotColor={MALL_FUTURE_SHOP_COLOR}
    className={className}
  />
);

export const MakeshopBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.makeShop')}
    dotColor={MALL_MAKE_SHOP_COLOR}
    className={className}
  />
);

export const MakeshopV2Badge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.makeShopV2')}
    dotColor={MALL_MAKE_SHOP_V2_COLOR}
    className={className}
  />
);

export const StoresBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.stores')}
    dotColor={MALL_STORES_COLOR}
    className={className}
  />
);

export const CrossMallBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.crossMall')}
    dotColor={MALL_CROSS_MALL_COLOR}
    className={className}
  />
);

export const NextEngineBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.nextEngine')}
    dotColor={MALL_NEXT_ENGINE_COLOR}
    className={className}
  />
);

export const GoqSystemBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.goqSystem')}
    dotColor={MALL_GOQ_SYSTEM_COLOR}
    className={className}
  />
);
export const KurosumaBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.crossma')}
    dotColor={MALL_KUROSUMA_COLOR}
    className={className}
  />
);
export const TemuBadge: React.FC<BadgeProps> = ({ className }) => (
  <BadgeElement
    label={t('common:ecSiteCode.temu')}
    dotColor={MALL_TEMU_COLOR}
    className={className}
  />
);

interface ECMallBadgeProps {
  ecSiteCode: string;
  className?: string;
}

export const getECMallBadge = (
  ecSiteCode: string,
  className?: string,
): React.ReactElement | null => {
  switch (ecSiteCode) {
    case EC_SITE_CODE.GENERIC:
      return <GeneralPurposeBadge className={className} />;
    case EC_SITE_CODE.AMAZON:
      return <AmazonBadge className={className} />;
    case EC_SITE_CODE.RAKUTEN:
      return <RakutenBadge className={className} />;
    case EC_SITE_CODE.YAHOO:
      return <YahooBadge className={className} />;
    case EC_SITE_CODE.QOO10:
      return <Qoo10Badge className={className} />;
    case EC_SITE_CODE.AU_PAY_MARKET:
      return <AuPayBadge className={className} />;
    case EC_SITE_CODE.SHOPLIST:
      return <ShoplistBadge className={className} />;
    case EC_SITE_CODE.ZOZOTOWN:
      return <ZozotownBadge className={className} />;
    case EC_SITE_CODE.NETSEA:
      return <NetseaBadge className={className} />;
    case EC_SITE_CODE.SHOPIFY:
      return <ShopifyBadge className={className} />;
    case EC_SITE_CODE.SHOPIFY_V2:
      return <ShopifyV2Badge className={className} />;
    case EC_SITE_CODE.COLOR_ME:
      return <ColorMeBadge className={className} />;
    case EC_SITE_CODE.BASE:
      return <BaseBadge className={className} />;
    case EC_SITE_CODE.SHOP_SERVE:
      return <ShopServeBadge className={className} />;
    case EC_SITE_CODE.EC_FORCE:
      return <EcForceBadge className={className} />;
    case EC_SITE_CODE.B_CART:
      return <BCartBadge className={className} />;
    case EC_SITE_CODE.FUTURESHOP:
      return <FutureshopBadge className={className} />;
    case EC_SITE_CODE.MAKE_SHOP:
      return <MakeshopBadge className={className} />;
    case EC_SITE_CODE.MAKE_SHOP_V2:
      return <MakeshopV2Badge className={className} />;
    case EC_SITE_CODE.EC_CUBE_2:
    case EC_SITE_CODE.EC_CUBE_3:
    case EC_SITE_CODE.EC_CUBE_4:
      return <EcCube4Badge className={className} />;
    case EC_SITE_CODE.STORES:
      return <StoresBadge className={className} />;
    case EC_SITE_CODE.CROSS_MALL:
      return <CrossMallBadge className={className} />;
    case EC_SITE_CODE.NEXT_ENGINE:
      return <NextEngineBadge className={className} />;
    case EC_SITE_CODE.GOQ_SYSTEM:
      return <GoqSystemBadge className={className} />;
    case EC_SITE_CODE.CROSSMA:
      return <KurosumaBadge className={className} />;
    case EC_SITE_CODE.TEMU:
      return <TemuBadge className={className} />;
    default:
      return null;
  }
};

export const ECMallBadge: React.FC<ECMallBadgeProps> = ({ ecSiteCode, className }) => {
  return getECMallBadge(ecSiteCode, className);
};

/** Translated display label for EC site (e.g. "COLOR ME", "Yahoo!"). */
export const getECMallLabel = (ecSiteCode: string): string => {
  const key = (() => {
    switch (ecSiteCode) {
      case EC_SITE_CODE.GENERIC:
        return 'generic';
      case EC_SITE_CODE.AMAZON:
        return 'amazon';
      case EC_SITE_CODE.RAKUTEN:
        return 'rakuten';
      case EC_SITE_CODE.YAHOO:
        return 'yahoo';
      case EC_SITE_CODE.QOO10:
        return 'qoo10';
      case EC_SITE_CODE.AU_PAY_MARKET:
        return 'auPayMarket';
      case EC_SITE_CODE.SHOPLIST:
        return 'shoplist';
      case EC_SITE_CODE.ZOZOTOWN:
        return 'zozotown';
      case EC_SITE_CODE.NETSEA:
        return 'netsea';
      case EC_SITE_CODE.SHOPIFY:
        return 'shopify';
      case EC_SITE_CODE.SHOPIFY_V2:
        return 'shopifyV2';
      case EC_SITE_CODE.COLOR_ME:
        return 'colorMe';
      case EC_SITE_CODE.BASE:
        return 'base';
      case EC_SITE_CODE.SHOP_SERVE:
        return 'shopServe';
      case EC_SITE_CODE.EC_FORCE:
        return 'ecForce';
      case EC_SITE_CODE.B_CART:
        return 'bCart';
      case EC_SITE_CODE.FUTURESHOP:
        return 'futureShop';
      case EC_SITE_CODE.MAKE_SHOP:
        return 'makeShop';
      case EC_SITE_CODE.MAKE_SHOP_V2:
        return 'makeShopV2';
      case EC_SITE_CODE.EC_CUBE_2:
      case EC_SITE_CODE.EC_CUBE_3:
      case EC_SITE_CODE.EC_CUBE_4:
        return 'ecCube4';
      case EC_SITE_CODE.STORES:
        return 'stores';
      case EC_SITE_CODE.CROSS_MALL:
        return 'crossMall';
      case EC_SITE_CODE.NEXT_ENGINE:
        return 'nextEngine';
      case EC_SITE_CODE.GOQ_SYSTEM:
        return 'goqSystem';
      case EC_SITE_CODE.CROSSMA:
        return 'crossma';
      case EC_SITE_CODE.TEMU:
        return 'temu';
      default:
        return 'generic';
    }
  })();
  return t(`common:ecSiteCode.${key}`);
};

export const getECMallColor = (ecSiteCode: string): string => {
  switch (ecSiteCode) {
    case EC_SITE_CODE.GENERIC:
      return MALL_GENERAL_PURPOSE_COLOR;
    case EC_SITE_CODE.AMAZON:
      return MALL_AMAZON_COLOR;
    case EC_SITE_CODE.RAKUTEN:
      return MALL_RAKUTEN_COLOR;
    case EC_SITE_CODE.YAHOO:
      return MALL_YAHOO_COLOR;
    case EC_SITE_CODE.QOO10:
      return MALL_QOO10_COLOR;
    case EC_SITE_CODE.AU_PAY_MARKET:
      return MALL_AU_PAY_COLOR;
    case EC_SITE_CODE.SHOPLIST:
      return MALL_SHOPLIST_COLOR;
    case EC_SITE_CODE.ZOZOTOWN:
      return MALL_ZOZOTOWN_COLOR;
    case EC_SITE_CODE.NETSEA:
      return MALL_NETSEA_COLOR;
    case EC_SITE_CODE.SHOPIFY:
      return MALL_SHOPIFY_COLOR;
    case EC_SITE_CODE.SHOPIFY_V2:
      return MALL_SHOPIFY_V2_COLOR;
    case EC_SITE_CODE.COLOR_ME:
      return MALL_COLOR_ME_COLOR;
    case EC_SITE_CODE.BASE:
      return MALL_BASE_COLOR;
    case EC_SITE_CODE.SHOP_SERVE:
      return MALL_SHOP_SERVE_COLOR;
    case EC_SITE_CODE.EC_FORCE:
      return MALL_EC_FORCE_COLOR;
    case EC_SITE_CODE.B_CART:
      return MALL_B_CART_COLOR;
    case EC_SITE_CODE.FUTURESHOP:
      return MALL_FUTURE_SHOP_COLOR;
    case EC_SITE_CODE.MAKE_SHOP:
      return MALL_MAKE_SHOP_COLOR;
    case EC_SITE_CODE.MAKE_SHOP_V2:
      return MALL_MAKE_SHOP_V2_COLOR;
    case EC_SITE_CODE.EC_CUBE_2:
    case EC_SITE_CODE.EC_CUBE_3:
    case EC_SITE_CODE.EC_CUBE_4:
      return MALL_EC_CUBE_4_COLOR;
    case EC_SITE_CODE.STORES:
      return MALL_STORES_COLOR;
    case EC_SITE_CODE.CROSS_MALL:
      return MALL_CROSS_MALL_COLOR;
    case EC_SITE_CODE.NEXT_ENGINE:
      return MALL_NEXT_ENGINE_COLOR;
    case EC_SITE_CODE.GOQ_SYSTEM:
      return MALL_GOQ_SYSTEM_COLOR;
    case EC_SITE_CODE.CROSSMA:
      return MALL_KUROSUMA_COLOR;
    case EC_SITE_CODE.TEMU:
      return MALL_TEMU_COLOR;
    default:
      return '';
  }
};

/** Filled EC badge for API log etc.: solid background (mall color), white text and dot, rounded rectangle. */
export const ECMallBadgeFilled: React.FC<{ ecSiteCode: string; className?: string }> = ({
  ecSiteCode,
  className = '',
}) => {
  const color = getECMallColor(ecSiteCode);
  if (!color) return null;
  const label = getECMallLabel(ecSiteCode);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-sm font-medium text-white ${className}`}
      style={{ backgroundColor: color }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
      <span>{label}</span>
    </span>
  );
};
