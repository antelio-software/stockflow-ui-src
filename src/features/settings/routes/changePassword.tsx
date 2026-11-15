import { Button } from '@acme/design-system';
import { t } from 'i18next';
import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { FeatureCard, FeatureCardFooter } from '../../../shared/layout/components/FeatureCard';
import { ChangePasswordForm } from '../changePassword/components';
function SettingsChangePasswordPage() {
  const formId = 'change-password-form';

  return (
    <BasePageDiv>
      <div className="max-md:mb-24">
        <FeatureCard tone="bordered" className="overflow-visible max-md:mx-0">
          <div className="px-6 pt-4 pb-4 max-md:px-4">
            <ChangePasswordForm formId={formId} />
          </div>
          <FeatureCardFooter className="mt-0 justify-end border-t border-gray-200 bg-white px-6 py-4 max-md:flex-col max-md:gap-3 max-md:px-4">
            <Button form={formId} type="submit" size="lg" className="max-md:w-full">
              {t('setting.change-password:form.submitButton')}
            </Button>
          </FeatureCardFooter>
        </FeatureCard>
      </div>
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsChangePasswordPage);
