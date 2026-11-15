import { TabsList, TabsTrigger } from '@acme/design-system';
import { t } from 'i18next';

type DeliveryTimesTabValue = 'list' | 'new';

interface DeliveryTimesTabsListProps {
  active: DeliveryTimesTabValue;
}

export const DeliveryTimesTabsList: React.FC<DeliveryTimesTabsListProps> = ({ active }) => {
  const triggerClassName = (value: DeliveryTimesTabValue) =>
    `px-2 ${active === value ? 'font-semibold' : ''}`.trim();

  return (
    <div className="border-b border-gray-200">
      <TabsList className="flex flex-wrap px-0 gap-2 md:w-full md:w-auto">
        <TabsTrigger value="list" className={triggerClassName('list')}>
          {t('setting.delivery-times:tabs.list')}
        </TabsTrigger>
        <TabsTrigger value="new" className={triggerClassName('new')}>
          {t('setting.delivery-times:tabs.new')}
        </TabsTrigger>
      </TabsList>
    </div>
  );
};
