import { Badge, Card } from '@acme/design-system';
import type React from 'react';
import { useState } from 'react';
import { ItemTypeIcon } from '../../../../shared/parts/ItemImage';
import { useItemGroupCodes, useItemTypeCodes } from '../../../../shared/systemMasters/hooks';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import type { InternalGetItemInfoResponseDto } from '../../dtos/item-dto';

interface ItemSummarySectionProps {
  itemData: InternalGetItemInfoResponseDto;
}

export const ItemSummarySection: React.FC<ItemSummarySectionProps> = ({ itemData }) => {
  const { itemTypeCodeMap } = useItemTypeCodes();
  const { itemGroupCodes } = useItemGroupCodes();
  const [imageError, setImageError] = useState(false);
  const itemTypeMaster = itemTypeCodeMap.get(itemData.itemTypeCode);
  const itemTypeLabel = itemTypeMaster?.name ?? itemData.itemTypeCode ?? '';
  const formatPrice = (price?: number) => (price !== undefined ? CurrencyUtil.format(price) : '');

  const getSizeSummary = () => {
    const { sizeD, sizeW, sizeH } = itemData;
    const parts = [sizeD, sizeW, sizeH].filter(Boolean);
    return parts.length > 0 ? `${parts.join(' × ')} cm` : '';
  };

  const renderImage = () => {
    if (itemData.salesPageURL && !imageError) {
      return (
        <img
          src={itemData.salesPageURL}
          alt={itemData.itemName || 'Item Image'}
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
        />
      );
    }

    return <ItemTypeIcon className="w-16 h-16 text-gray-500" />;
  };

  const renderBadge = () => {
    if (!itemTypeLabel) {
      return null;
    }
    return (
      <Badge variant="default" className="rounded-3xl py-2 px-2">
        {itemTypeLabel}
      </Badge>
    );
  };

  const detailItems = [
    { label: 'Item Code', value: itemData.itemNo || '-', show: true },
    { label: 'Logistics ID', value: itemData.gtinCode || '-', show: !!itemData.gtinCode },
    {
      label: 'Category',
      value: itemGroupCodes.find((code) => code.code === itemData.itemGroupCode)?.code || '-',
      show: true,
    },
    { label: 'Size', value: getSizeSummary(), show: !!getSizeSummary() },
  ].filter((item) => item.show);

  return (
    <Card className="-mb-[190px] max-md:-mb-6 p-6 max-md:p-4 mx-6 max-md:mx-0 bg-transparent shadow-none border-none overflow-visible">
      <div className="flex gap-10 max-md:flex-col max-md:gap-4 max-md:h-auto px-6 max-md:px-0 h-80 max-md:h-auto">
        {}
        <div className="flex-shrink-0 w-60 h-60 max-md:w-full max-md:max-w-40 max-md:h-40 max-md:mx-auto">
          <div className="w-60 h-60 max-md:w-full max-md:max-w-40 max-md:h-40 bg-white border border-gray-100 rounded-3xl overflow-hidden flex items-center justify-center">
            {renderImage()}
          </div>
        </div>

        {}
        <div className="flex-1 max-md:min-w-0">
          <div className="mb-12 max-md:mb-4">
            {}
            <div className="h-21 max-md:min-h-0 my-2 w-full">
              <h2
                className="text-lg font-semibold text-gray-900 leading-7 overflow-hidden"
                style={{
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical' as const,
                  textOverflow: 'ellipsis',
                  wordBreak: 'break-word',
                }}
              >
                {itemData.itemName || 'Item name not set'}
              </h2>
              {renderBadge()}
            </div>

            {}
            <div className="h-6 flex items-baseline gap-2">
              <div className="flex items-center gap-1">
                <span className="text-lg font-medium text-gray-900">
                  {formatPrice(itemData.unitRetailPrice) || '-'}
                </span>
              </div>
              {itemData.unitCostPrice && (
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <span>({formatPrice(itemData.unitCostPrice)})</span>
                </div>
              )}
            </div>
          </div>

          {}
          <div className="space-y-1">
            {detailItems.map((item) => (
              <div className="flex items-center gap-2 py-1" key={item.label}>
                <div className="w-30 flex-shrink-0">
                  <span className="text-base text-gray-900 font-medium">{item.label}</span>
                </div>
                <div className="flex-1">
                  <span className="text-base text-gray-600">{item.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ItemSummarySection;
