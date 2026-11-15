import {
  Button,
  NavigatePreviousIcon,
  Tabs,
  TabsContent,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import { DeliveriesTabsList } from '../DeliveriesTabsList';
import DeliveriesBulkForm from './DeliveriesBulkForm';

const DeliveriesBulkSection: React.FC = () => {
  const navigate = useNavigate();

  const handleChangeTab = (value: string) => {
    if (value === 'list') {
      navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERIES].path });
      return;
    }
    if (value === 'new') {
      navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERIES_CREATE].path });
    }
  };

  const handleBackToList = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERIES].path });
  };

  return (
    <Tabs value="bulk" onValueChange={handleChangeTab}>
      <FeatureCard className="max-md:mx-0 max-md:mb-24">
        <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
          <DeliveriesTabsList active="bulk" />

          <TabsContent value="bulk" className="mt-6 max-md:mt-4">
            <DeliveriesBulkForm onBackToList={handleBackToList} />
          </TabsContent>
        </div>
        <FeatureCardFooter className="mt-0 justify-start gap-3 border-t border-gray-200 bg-white p-4">
          <Button variant="outline" type="button" onClick={handleBackToList}>
            <NavigatePreviousIcon />
            {t('setting.deliveries:tabs.list')}
          </Button>
        </FeatureCardFooter>
      </FeatureCard>
    </Tabs>
  );
};

export default DeliveriesBulkSection;
