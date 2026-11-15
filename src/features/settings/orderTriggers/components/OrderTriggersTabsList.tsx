import { TabsList, TabsTrigger } from '@acme/design-system';
import { t } from 'i18next';

type OrderTriggersTabValue = 'list' | 'create';

interface OrderTriggersTabsListProps {
  active: OrderTriggersTabValue;
}

export const OrderTriggersTabsList: React.FC<OrderTriggersTabsListProps> = ({ active }) => {
  const triggerClassName = (value: OrderTriggersTabValue) =>
    `px-2 ${active === value ? 'font-semibold' : ''}`.trim();

  return (
    <div className="border-b border-gray-200">
      <TabsList className="px-0 gap-2">
        <TabsTrigger value="list" className={triggerClassName('list')}>
          {t('setting.order-triggers:tabs.list')}
        </TabsTrigger>
        <TabsTrigger value="create" className={triggerClassName('create')}>
          {t('setting.order-triggers:tabs.create')}
        </TabsTrigger>
      </TabsList>
    </div>
  );
};
