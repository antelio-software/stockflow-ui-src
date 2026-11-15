import {
  BoxCheckIcon,
  BoxGiftIcon,
  BubbleWrapIcon,
  ImageIcon,
  PromoLeafletIcon,
} from '@acme/design-system';
import { t } from 'i18next';
import { ITEM_TYPE_CODE } from '../constants/const';
import { useItemTypeCodes } from '../systemMasters/hooks';

export type ItemImageListItem = {
  itemNo?: string | null;
  itemName?: string | null;
  itemTypeCode?: string | null;
  salesPageURL?: string | null;
  setItems?: ItemImageListItem[] | null;
  caseShippingFlag?: boolean | string | number | null;
};

type ItemImageListProps = {
  item: ItemImageListItem;
  maxVisibleSetItems?: number;
  showCaseShipping?: boolean;
};

export const isCaseShippingFlag = (value: ItemImageListItem['caseShippingFlag']): boolean => {
  if (value === true) return true;
  if (value === null || value === undefined || value === false) return false;
  const normalized = String(value).trim().toLowerCase();
  return normalized === 'true' || normalized === '1';
};

export const ItemImageList = ({
  item,
  maxVisibleSetItems = 5,
  showCaseShipping = false,
}: ItemImageListProps) => {
  const { itemNo, itemName, itemTypeCode, salesPageURL, setItems, caseShippingFlag } = item;
  const { itemTypeCodes } = useItemTypeCodes();
  const src = salesPageURL ?? undefined;
  const alt = itemName || itemNo || 'image';
  const renderOverlayIcon = (itemTypeCode?: string | null) => {
    switch (itemTypeCode) {
      case ITEM_TYPE_CODE.CHIRASHI:
        return <PromoLeafletIcon className="w-5 h-5 text-gray-500" />;
      case ITEM_TYPE_CODE.PACKING_SMALL:
      case ITEM_TYPE_CODE.PACKING_LARGE:
        return <BubbleWrapIcon className="w-5 h-5 text-gray-500" />;
      case ITEM_TYPE_CODE.SPECIAL_PACKING:
        return <BoxGiftIcon className="w-5 h-5 text-gray-500" />;
      default:
        return null;
    }
  };
  const getItemTypeLabel = (itemTypeCode?: string | null): string => {
    const itemType = itemTypeCodes.find((type) => type.code === itemTypeCode);
    return itemType ? itemType.name : '';
  };

  const normalizedSetItems = (setItems ?? []).filter(Boolean);
  const setItemImages = normalizedSetItems.slice(0, maxVisibleSetItems);
  const remainingCount =
    normalizedSetItems.length > maxVisibleSetItems
      ? normalizedSetItems.length - maxVisibleSetItems
      : 0;
  const setItemTypes = setItemImages
    .map((setItem) => setItem?.itemTypeCode ?? undefined)
    .filter(Boolean);

  const hasChirashi = setItemTypes.includes(ITEM_TYPE_CODE.CHIRASHI);
  const hasPackingShou = setItemTypes.includes(ITEM_TYPE_CODE.PACKING_SMALL);
  const hasPackingDai = setItemTypes.includes(ITEM_TYPE_CODE.PACKING_LARGE);
  const hasSpecialPacking = setItemTypes.includes(ITEM_TYPE_CODE.SPECIAL_PACKING);

  const overlayIcon = renderOverlayIcon(
    hasChirashi
      ? ITEM_TYPE_CODE.CHIRASHI
      : hasPackingShou
        ? ITEM_TYPE_CODE.PACKING_SMALL
        : hasPackingDai
          ? ITEM_TYPE_CODE.PACKING_LARGE
          : hasSpecialPacking
            ? ITEM_TYPE_CODE.SPECIAL_PACKING
            : undefined,
  );
  const isCaseShipping = showCaseShipping && isCaseShippingFlag(caseShippingFlag);

  const caseShippingBadge = isCaseShipping ? (
    <div className="absolute bottom-0 left-0 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">
      <BoxCheckIcon className="h-4 w-4" />
    </div>
  ) : null;

  return (
    <div className="relative flex items-center">
      {src ? (
        <div className="relative">
          <img src={src} alt={alt ?? 'image'} className="w-16 h-16 object-cover rounded-md mr-4" />
          {caseShippingBadge}
          {overlayIcon && (
            <div className="w-8 h-8 top-10 flex items-center justify-center left-10 text-gray-500 absolute bg-gray-100 rounded-md">
              {overlayIcon}
            </div>
          )}
        </div>
      ) : (
        <div className="relative w-16 h-16 mr-2">
          <div className="w-16 h-16 flex items-center justify-center bg-gray-100 rounded-md">
            <ItemTypeIcon
              className="w-6 h-6 text-gray-500"
              itemTypeCode={itemTypeCode || undefined}
            />
          </div>
          {caseShippingBadge}
          {overlayIcon && (
            <div className="w-8 h-8 top-10 flex items-center justify-center left-10 text-gray-500 absolute bg-gray-100 rounded-md">
              {overlayIcon}
            </div>
          )}
        </div>
      )}
      {isCaseShipping && (
        <span className="text-sm text-gray-700">{t('common:table.caseShipping')}</span>
      )}

      {setItemImages.length > 0 && (
        <div className="flex items-center">
          {setItemImages.map((setItem, index) => (
            <div
              key={setItem?.itemNo ?? `${index}-${setItem?.salesPageURL ?? 'placeholder'}`}
              className="relative w-16 h-16 bg-white rounded-md border border-gray-300 overflow-hidden"
              style={{
                marginLeft: index === 0 ? undefined : '-40px',
                zIndex: index,
              }}
            >
              {setItem?.salesPageURL ? (
                <img
                  src={setItem.salesPageURL}
                  alt={`set item ${setItem.itemNo ?? index}`}
                  className="w-full h-full object-cover rounded-md"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100">
                  <ItemTypeIcon
                    className="w-6 h-6 text-gray-500"
                    itemTypeCode={setItem?.itemTypeCode || undefined}
                  />
                </div>
              )}
            </div>
          ))}
          {remainingCount > 0 && (
            <div
              className="relative w-16 h-16 bg-white rounded-md border border-gray-300 flex items-center justify-center"
              style={{ marginLeft: '-40px', zIndex: setItemImages.length }}
            >
              <span className="font-medium text-gray-600">+{remainingCount}</span>
            </div>
          )}
        </div>
      )}

      {itemTypeCode !== ITEM_TYPE_CODE.ITEM && setItemImages.length === 0 && (
        <span className="text-sm text-gray-600">{getItemTypeLabel(itemTypeCode)}</span>
      )}
    </div>
  );
};

export const ItemThumbnail: React.FC<{
  salesPageURL?: string;
  itemTypeCode?: string;
  displayItemName: string;
}> = ({ salesPageURL, itemTypeCode, displayItemName }) => {
  if (salesPageURL) {
    return (
      <img
        src={salesPageURL}
        alt={displayItemName}
        className="w-24 h-24 object-cover rounded border border-gray-100"
      />
    );
  }
  if (itemTypeCode === ITEM_TYPE_CODE.CHIRASHI) {
    return <PromoLeafletIcon className="w-8 h-8 text-gray-500" />;
  }
  if (itemTypeCode === ITEM_TYPE_CODE.PACKING_SMALL) {
    return <BubbleWrapIcon className="w-8 h-8 text-gray-500" />;
  }
  if (itemTypeCode === ITEM_TYPE_CODE.PACKING_LARGE) {
    return <BubbleWrapIcon className="w-8 h-8 text-gray-500" />;
  }
  if (itemTypeCode === ITEM_TYPE_CODE.SPECIAL_PACKING) {
    return <BoxGiftIcon className="w-8 h-8 text-gray-500" />;
  }
  return (
    <div className="w-24 h-24 flex items-center justify-center bg-gray-100 rounded border border-gray-100">
      <ItemTypeIcon className="w-8 h-8 text-gray-500" />
    </div>
  );
};

export const ItemTypeIcon: React.FC<{ itemTypeCode?: string; className?: string }> = ({
  itemTypeCode,
  className,
}) => {
  if (itemTypeCode === ITEM_TYPE_CODE.CHIRASHI) {
    return <PromoLeafletIcon className={className} />;
  }
  if (itemTypeCode === ITEM_TYPE_CODE.PACKING_SMALL) {
    return <BubbleWrapIcon className={className} />;
  }
  if (itemTypeCode === ITEM_TYPE_CODE.PACKING_LARGE) {
    return <BubbleWrapIcon className={className} />;
  }
  if (itemTypeCode === ITEM_TYPE_CODE.SPECIAL_PACKING) {
    return <BoxGiftIcon className={className} />;
  }
  return <ImageIcon className={className} />;
};
