import { TabsList, TabsTrigger } from '@acme/design-system';
import { t } from 'i18next';

type DeliveryMethodsTabValue = 'list' | 'new';

interface DeliveryMethodsTabsListProps {
  active: DeliveryMethodsTabValue;
}

export const DeliveryMethodsTabsList: React.FC<DeliveryMethodsTabsListProps> = ({ active }) => {
  const triggerClassName = (value: DeliveryMethodsTabValue) =>
    `px-2 ${active === value ? 'font-semibold' : ''}`.trim();

  return (
    <div className="border-b border-gray-200">
      <TabsList className="flex flex-wrap px-0 gap-2 md:w-full md:w-auto">
        <TabsTrigger value="list" className={triggerClassName('list')}>
          {t('setting.delivery-methods:tabs.list')}
        </TabsTrigger>
        <TabsTrigger value="new" className={triggerClassName('new')}>
          {t('setting.delivery-methods:tabs.new')}
        </TabsTrigger>
      </TabsList>
    </div>
  );
};
