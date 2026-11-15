import { TabsList, TabsTrigger } from '@acme/design-system';
import { t } from 'i18next';

type BlacklistsTabValue = 'list' | 'new' | 'bulk';

interface BlacklistsTabsListProps {
  active: BlacklistsTabValue;
}

export const BlacklistsTabsList: React.FC<BlacklistsTabsListProps> = ({ active }) => {
  const triggerClassName = (value: BlacklistsTabValue) =>
    `px-2 ${active === value ? 'font-semibold' : ''}`.trim();

  return (
    <div className="border-b border-gray-200">
      <div className="max-md:-mx-4 max-md:px-4 max-md:overflow-x-auto max-md:pb-1">
        <TabsList className="px-0 gap-2 max-md:flex-nowrap max-md:w-max">
          <TabsTrigger value="list" className={triggerClassName('list')}>
            {t('setting.blacklists:tabs.list')}
          </TabsTrigger>
          <TabsTrigger value="new" className={triggerClassName('new')}>
            {t('setting.blacklists:tabs.new')}
          </TabsTrigger>
          <TabsTrigger value="bulk" className={triggerClassName('bulk')}>
            {t('setting.blacklists:tabs.bulk')}
          </TabsTrigger>
        </TabsList>
      </div>
    </div>
  );
};
