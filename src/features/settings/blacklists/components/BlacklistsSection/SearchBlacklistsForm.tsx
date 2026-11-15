import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
} from '@acme/design-system';
import { t } from 'i18next';
import type { Dispatch, FC, SetStateAction } from 'react';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../../shared/parts/SearchFormAccordion';
import { SearchFormFieldGroup, SearchFormRow } from '../../../../../shared/parts/SearchFormRow';
import type { BlacklistDataName } from '../../dtos/dtos';
import type { SearchBlacklistsFormType } from './types';

const dataNameOptions: { value: BlacklistDataName; labelKey: string }[] = [
  { value: 'Name', labelKey: 'name' },
  { value: 'Address', labelKey: 'address' },
  { value: 'Phone', labelKey: 'phone' },
  { value: 'EMail', labelKey: 'email' },
];

type SearchBlacklistsFormProps = {
  searchCondition: SearchBlacklistsFormType;
  setSearchCondition: Dispatch<SetStateAction<SearchBlacklistsFormType>>;
  onSearch: () => void;
};

const SearchBlacklistsForm: FC<SearchBlacklistsFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const handleSelectDataName = (value?: string) => {
    setSearchCondition((prev) => {
      const nextValue = (value || undefined) as BlacklistDataName | undefined;
      const dataName = nextValue === prev.dataName ? undefined : nextValue;
      return { ...prev, dataName };
    });
  };

  const handleKeywordChange = (value: string) => {
    setSearchCondition((prev) => ({ ...prev, data: value }));
  };

  return (
    <SearchFormAccordion
      title={t('setting.blacklists:search.title')}
      accordionItemValue="blacklists-search"
      bodyClassName="space-y-0"
    >
      <SearchFormRow variant="grid" columns={1} className="lg:grid-cols-4 max-lg:gap-2">
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="dataName" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('setting.blacklists:search.dataName.label')}
              <HintTooltipAuto i18nKey="setting.blacklists:search.dataName.label" />
            </span>
          </Label>
          <Select
            value={searchCondition.dataName ?? ''}
            onValueChange={(value) => handleSelectDataName(value || undefined)}
          >
            <SelectTrigger
              id="dataName"
              className="bg-white w-full"
              clearable
              onClear={() => handleSelectDataName(undefined)}
              value={searchCondition.dataName}
            >
              <SelectValue placeholder={t('setting.blacklists:search.dataName.placeholder')} />
            </SelectTrigger>
            <SelectContent>
              {dataNameOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {t(`setting.blacklists:dataName.${option.labelKey}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SearchFormFieldGroup>

        <SearchFormFieldGroup columnSpan={1} className="lg:col-span-3">
          <Label htmlFor="keyword" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('setting.blacklists:search.keyword.label')}
              <HintTooltipAuto i18nKey="setting.blacklists:search.keyword.label" />
            </span>
          </Label>
          <Input
            id="keyword"
            className="bg-white"
            placeholder={t('setting.blacklists:search.keyword.placeholder')}
            value={searchCondition.data ?? ''}
            onChange={(event) => handleKeywordChange(event.target.value)}
          />
        </SearchFormFieldGroup>
      </SearchFormRow>

      <Separator className="mt-4 max-md:mt-3" />

      <div className="mt-4 flex items-center justify-center max-md:mt-3">
        <Button
          variant="default"
          size="lg"
          className="min-w-48 max-md:w-full max-md:min-w-0"
          onClick={onSearch}
        >
          {t('setting.blacklists:search.submit')}
        </Button>
      </div>
    </SearchFormAccordion>
  );
};

export default SearchBlacklistsForm;
