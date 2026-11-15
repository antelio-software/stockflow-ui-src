import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Combobox,
  Label,
  toast,
} from '@acme/design-system';
import { useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { useEffect, useMemo, useState } from 'react';
import type React from 'react';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { useAuthStore } from '../../../auth/store';
import { useAccountCompaniesQuery } from '../hooks';

interface AccountSwitchingSectionProps {
  companyCode: string;
}

export const AccountSwitchingSection: React.FC<AccountSwitchingSectionProps> = ({
  companyCode,
}) => {
  const queryClient = useQueryClient();
  const switchCompany = useAuthStore((state) => state.switchCompany);
  const currentCompanyName = useAuthStore((state) => state.companyName);
  const { data: companies = [], isLoading } = useAccountCompaniesQuery();
  const [selectedCompanyCode, setSelectedCompanyCode] = useState(companyCode);

  useEffect(() => {
    setSelectedCompanyCode(companyCode);
  }, [companyCode]);

  const selectableCompanies = useMemo(() => {
    const hasCurrent = companies.some((company) => company.companyCode === companyCode);
    if (!companyCode || hasCurrent) {
      return companies;
    }
    return [
      {
        companyCode,
        companyName: currentCompanyName ?? '',
        allianceNo: null,
      },
      ...companies,
    ];
  }, [companies, companyCode, currentCompanyName]);

  const selectPlaceholder = isLoading
    ? t('common:loading')
    : t('setting.profile:form.accountSwitching.currentAccount.label');

  const handleChange = async (value: string) => {
    const selectedCompany = selectableCompanies.find((company) => company.companyCode === value);
    setSelectedCompanyCode(value);
    if (!selectedCompany) {
      toast.error(t('setting.profile:form.accountSwitching.error.noCompany'));
      return;
    }
    if (selectedCompany.companyCode === companyCode) {
      return;
    }
    await queryClient.cancelQueries();
    queryClient.clear();
    switchCompany(
      selectedCompany.companyCode,
      selectedCompany.companyName,
      selectedCompany.allianceNo,
    );
    toast.success(t('setting.profile:form.accountSwitching.successMessage'));
    requestAnimationFrame(() => {
      (document.activeElement as HTMLElement | null)?.blur();
    });
  };

  return (
    <Accordion type="multiple" defaultValue={['account-switching']} className="space-y-6">
      {/* Account Switching Section */}
      <AccordionItem value="account-switching">
        <AccordionTrigger iconPosition="end" size="lg" className="font-semibold text-lg">
          <span className="inline-flex items-center gap-1">
            {t('setting.profile:form.accountSwitching.title')}
            <HintTooltipAuto i18nKey="setting.profile:form.accountSwitching.title" />
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-row items-end gap-4">
            <div className="w-1/2 max-md:w-full">
              <Label htmlFor="currentAccount" className="text-base mb-2">
                <span className="inline-flex items-center gap-1">
                  {t('setting.profile:form.accountSwitching.currentAccount.label')}
                  <HintTooltipAuto i18nKey="setting.profile:form.accountSwitching.currentAccount.label" />
                </span>
              </Label>
              <Combobox
                placeholder={selectPlaceholder}
                value={selectedCompanyCode}
                onValueChange={handleChange}
                options={selectableCompanies.map((company) => ({
                  value: company.companyCode,
                  label: `${company.companyCode} - ${company.companyName}`,
                }))}
                className="w-full"
                emptyMessage={t('setting.profile:form.accountSwitching.emptyMessage')}
              />
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
