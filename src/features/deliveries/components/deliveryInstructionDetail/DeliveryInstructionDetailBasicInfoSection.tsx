import {
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
} from '@acme/design-system';
import { t } from 'i18next';
import type { FC } from 'react';

import { getECMallColor } from '../../../../shared/parts/ECMallBadge';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';

const DeliveryInstructionDetailBasicInfoSection: FC<{
  dateOrder: string;
  orderNo: string;
  mallOrderNo: string;
  custShopCode: string;
  custShopName: string;
  pickingNo: string;
}> = ({ dateOrder, orderNo, mallOrderNo: _mallOrderNo, custShopCode, custShopName, pickingNo }) => {
  return (
    <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-6">
      <div className="md:col-span-1">
        <div className="flex flex-col">
          <Label htmlFor="dateOrder" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.detail:basicInfoSection.dateOrder')}
              <HintTooltipAuto i18nKey="delivery.detail:basicInfoSection.dateOrder" />
            </span>
          </Label>
          <Input id="dateOrder" value={dateOrder} disabled />
        </div>
      </div>
      <div className="md:col-span-1">
        <div className="flex flex-col">
          <Label htmlFor="orderNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.detail:basicInfoSection.orderNo')}
              <HintTooltipAuto i18nKey="delivery.detail:basicInfoSection.orderNo" />
            </span>
          </Label>
          <Input id="orderNo" value={orderNo} disabled />
        </div>
      </div>
      {}
      <div className="md:col-span-1" aria-hidden="true" />
      <div className="md:col-span-2">
        <div className="flex flex-col">
          <div className="flex flex-col md:col-span-2">
            <Label htmlFor="custShopCode" className="text-base">
              <span className="inline-flex items-center gap-1">
                {t('delivery.detail:basicInfoSection.shop')}
                <HintTooltipAuto i18nKey="delivery.detail:basicInfoSection.shop" />
              </span>
            </Label>
            <Select value={custShopCode} disabled>
              <SelectTrigger id="custShopCode" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  key={custShopCode}
                  value={custShopCode}
                  badge={{
                    label: custShopName,
                    dotColor: getECMallColor(custShopCode || ''),
                  }}
                >
                  {custShopName}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      <div className="md:col-span-1">
        <div className="flex flex-col">
          <Label htmlFor="pickingNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.detail:basicInfoSection.pickingNo')}
              <HintTooltipAuto i18nKey="delivery.detail:basicInfoSection.pickingNo" />
            </span>
          </Label>
          <Input id="pickingNo" value={pickingNo} disabled />
        </div>
      </div>
      <Separator className="md:col-span-4 my-1" />
    </div>
  );
};

export default DeliveryInstructionDetailBasicInfoSection;
