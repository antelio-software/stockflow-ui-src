import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Switch,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { type Control, Controller } from 'react-hook-form';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { ProfileFormType } from '../form';

interface FeatureSettingsSectionProps {
  control: Control<ProfileFormType>;
}

export const FeatureSettingsSection: React.FC<FeatureSettingsSectionProps> = ({ control }) => {
  return (
    <Accordion type="multiple" defaultValue={['account-info']} className="space-y-6">
      {/* Account Information Section */}
      <AccordionItem value="account-info">
        <AccordionTrigger iconPosition="end" size="lg" className="font-semibold text-lg">
          <div>
            {t('setting.profile:form.featureSettings.title')}
            <p className="text-sm text-gray-500 font-normal mt-1">
              {t('setting.profile:form.featureSettings.description')}
            </p>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="space-y-4">
            <div className="rounded-lg border border-gray-200 p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h4 className="mb-2 flex items-center gap-1 font-medium text-gray-800 text-base">
                    <HintTooltipAuto
                      i18nKey="setting.profile:form.featureSettings.deliveryManagement.title"
                      fallbackHintKey="deliveries"
                    />
                    {t('setting.profile:form.featureSettings.deliveryManagement.title')}
                  </h4>
                  <p className="whitespace-pre-line text-sm text-gray-600">
                    {t('setting.profile:form.featureSettings.deliveryManagement.description')}
                  </p>
                </div>
                <Controller
                  name="deliveryManageFlag"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      id="deliveryManageFlag"
                      checked={field.value || false}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
    // <div className="space-y-4">
    //   <h3 className="text-lg font-medium text-gray-700">
    //     {t('setting.profile:form.featureSettings.title')}
    //   </h3>
    //   <p className="text-sm text-gray-500">
    //     {t('setting.profile:form.featureSettings.description')}
    //   </p>

    // </div>
  );
};
