import { TabsList, TabsTrigger } from '@acme/design-system';
import { t } from 'i18next';

type ShopsTabValue = 'list' | 'new';

interface ShopsTabsListProps {
  active: ShopsTabValue;
}

export const ShopsTabsList: React.FC<ShopsTabsListProps> = ({ active }) => {
  const triggerClassName = (value: ShopsTabValue) =>
    `px-2 ${active === value ? 'font-semibold' : ''}`.trim();

  return (
    <div className="border-b border-gray-200">
      <TabsList className="flex flex-wrap px-0 gap-2 md:w-full md:w-auto">
        <TabsTrigger value="list" className={triggerClassName('list')}>
          {t('setting.shops:tabs.list')}
        </TabsTrigger>
        <TabsTrigger value="new" className={triggerClassName('new')}>
          {t('setting.shops:tabs.create')}
        </TabsTrigger>
      </TabsList>
    </div>
  );
};
