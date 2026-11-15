import { TabsList, TabsTrigger } from '@acme/design-system';
import { t } from 'i18next';

type ExportTabValue = 'list' | 'new';

interface ExportTabsListProps {
  active: ExportTabValue;
}

export const ExportTabsList: React.FC<ExportTabsListProps> = ({ active }) => {
  const triggerClassName = (value: ExportTabValue) =>
    `px-2 ${active === value ? 'font-semibold' : ''}`.trim();

  return (
    <div className="border-b border-gray-200">
      <div className="max-md:-mx-4 max-md:px-4 max-md:overflow-x-auto max-md:pb-1">
        <TabsList className="px-0 gap-2 max-md:flex-nowrap max-md:w-max">
          <TabsTrigger value="list" className={triggerClassName('list')}>
            {t('setting.export:tabs.list')}
          </TabsTrigger>
          <TabsTrigger value="new" className={triggerClassName('new')}>
            {t('setting.export:tabs.new')}
          </TabsTrigger>
        </TabsList>
      </div>
    </div>
  );
};
