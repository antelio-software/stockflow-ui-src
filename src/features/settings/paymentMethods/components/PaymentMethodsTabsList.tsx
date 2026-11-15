import { TabsList, TabsTrigger } from '@acme/design-system';
import { t } from 'i18next';

type PaymentMethodsTabValue = 'list' | 'new';

interface PaymentMethodsTabsListProps {
  active: PaymentMethodsTabValue;
}

export const PaymentMethodsTabsList: React.FC<PaymentMethodsTabsListProps> = ({ active }) => {
  const triggerClassName = (value: PaymentMethodsTabValue) =>
    `px-2 ${active === value ? 'font-semibold' : ''}`.trim();

  return (
    <div className="border-b border-gray-200">
      <TabsList className="flex flex-wrap px-0 gap-2 md:w-full md:w-auto">
        <TabsTrigger value="list" className={triggerClassName('list')}>
          {t('setting.payment-methods:tabs.list')}
        </TabsTrigger>
        <TabsTrigger value="new" className={triggerClassName('new')}>
          {t('setting.payment-methods:tabs.new')}
        </TabsTrigger>
      </TabsList>
    </div>
  );
};
