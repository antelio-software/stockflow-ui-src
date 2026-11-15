import {
  Button,
  Calendar,
  CalendarAvailableIcon,
  Input,
  Label,
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
  toast,
} from '@acme/design-system';
import type React from 'react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApiError } from '../../../../../../utils/axiosUtil';
import { DateUtil } from '../../../../../../utils/dateUtil';
import { type ApiIntegrationSettings, isApiAvailable } from '../../../api-integration-settings';
import { useManualStockSync } from '../../../hooks';

interface ManualStockSyncSectionProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const ManualStockSyncSection: React.FC<ManualStockSyncSectionProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const { t, i18n } = useTranslation();
  const [targetDate, setTargetDate] = useState('');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const { mutate: manualStockSync, isPending: isManualStockSyncing } = useManualStockSync();
  const calendarLanguage = i18n.resolvedLanguage ?? i18n.language ?? 'en';

  const selectedDate = useMemo(() => DateUtil.parseFlexibleDateToDate(targetDate), [targetDate]);
  const isFutureDate = useMemo(() => DateUtil.isFutureDate(selectedDate), [selectedDate]);
  const compactTargetDate = useMemo(
    () => DateUtil.formatDateToCompactYYYYMMDD(selectedDate),
    [selectedDate],
  );
  const isDateValid = compactTargetDate != null && !isFutureDate;
  const isDisabled =
    !isApiAvailable(integrationSettings.apiIntegrationSettingStatus) || isManualStockSyncing;

  const handleDateInputChange = (value: string) => {
    const formattedValue = formatManualStockSyncDateInput(value);
    const parsedDate = DateUtil.parseFlexibleDateToDate(formattedValue);

    if (parsedDate != null && DateUtil.isFutureDate(parsedDate)) {
      return;
    }

    setTargetDate(formattedValue);
  };

  const handleCalendarSelect = (date: Date | undefined) => {
    if (DateUtil.isFutureDate(date)) {
      return;
    }

    setTargetDate(DateUtil.formatDateToSlashYYYYMMDD(date) ?? '');
    setIsCalendarOpen(false);
  };

  const handleDateInputBlur = () => {
    if (selectedDate == null) {
      return;
    }

    setTargetDate(DateUtil.formatDateToSlashYYYYMMDD(selectedDate) ?? targetDate);
  };

  const handleManualStockSync = () => {
    if (!isDateValid || compactTargetDate == null) {
      toast.error(t('setting.shops:apiSettings.manualStockSync.validation.invalidDate'));
      return;
    }

    manualStockSync(
      {
        custShopCode,
        params: {
          targetDate: compactTargetDate,
        },
      },
      {
        onSuccess: () => {
          toast.success(t('setting.shops:apiSettings.manualStockSync.success'));
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors
              .map((e: { error: { message: string } }) => e.error.message)
              .join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.shops:apiSettings.manualStockSync.error'));
          }
        },
      },
    );
  };

  return (
    <div className="mt-6">
      <div className="mb-4">
        <span className="flex items-center gap-1 font-semibold text-lg">
          {t('setting.shops:apiSettings.sections.manualOperation')}
        </span>
        <p className="text-sm text-gray-500 mt-1">
          {t('setting.shops:apiSettings.sections.manualOperationHint')}
        </p>
      </div>

      <div className="divide-y divide-gray-200">
        <div className="flex items-center gap-4 py-3 w-full max-md:flex-col max-md:items-stretch">
          <Label
            htmlFor="manualStockSyncDate"
            className="text-base flex items-center gap-1 font-semibold"
          >
            {t('setting.shops:apiSettings.manualStockSync.fields.targetDate.label')}
          </Label>

          <div className="flex flex-1 items-start gap-3 max-md:flex-col">
            <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
              <PopoverAnchor asChild>
                <div className="flex items-center gap-2 max-md:w-full">
                  <Input
                    id="manualStockSyncDate"
                    value={targetDate}
                    onChange={(e) => handleDateInputChange(e.target.value)}
                    onBlur={handleDateInputBlur}
                    onClick={() => setIsCalendarOpen(true)}
                    onFocus={() => setIsCalendarOpen(true)}
                    placeholder={t(
                      'setting.shops:apiSettings.manualStockSync.fields.targetDate.placeholder',
                    )}
                    inputMode="numeric"
                    maxLength={10}
                    className="bg-white w-[8.5rem] max-md:w-full"
                    disabled={isDisabled}
                  />
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="px-3"
                      disabled={isDisabled}
                      aria-label={t(
                        'setting.shops:apiSettings.manualStockSync.fields.targetDate.openCalendar',
                      )}
                    >
                      <CalendarAvailableIcon size={18} />
                    </Button>
                  </PopoverTrigger>
                </div>
              </PopoverAnchor>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleCalendarSelect}
                  disabled={(date) => DateUtil.isFutureDate(date)}
                  lang={calendarLanguage}
                  formatters={{
                    formatCaption: (date) => formatCalendarCaption(date, calendarLanguage),
                    formatWeekdayName: (date) => formatCalendarWeekdayName(date, calendarLanguage),
                  }}
                  labels={{
                    labelNav: () => t('setting.shops:apiSettings.manualStockSync.calendar.nav'),
                    labelNext: () =>
                      t('setting.shops:apiSettings.manualStockSync.calendar.nextMonth'),
                    labelPrevious: () =>
                      t('setting.shops:apiSettings.manualStockSync.calendar.previousMonth'),
                    labelWeekday: (date) => labelCalendarWeekday(date, calendarLanguage),
                  }}
                />
              </PopoverContent>
            </Popover>

            <Button
              type="button"
              onClick={handleManualStockSync}
              disabled={isDisabled || !isDateValid}
              className="whitespace-nowrap"
            >
              {isManualStockSyncing
                ? t('setting.shops:apiSettings.manualStockSync.submitting')
                : t('setting.shops:apiSettings.manualStockSync.button')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

function formatManualStockSyncDateInput(value: string): string {
  if (value.includes('/')) {
    const sanitized = value.replace(/[^\d/]/g, '');
    const parts = sanitized.split('/').slice(0, 3);

    return parts.map((part, index) => part.slice(0, index === 0 ? 4 : 2)).join('/');
  }

  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 4) {
    return digits;
  }
  if (digits.length <= 6) {
    return `${digits.slice(0, 4)}/${digits.slice(4)}`;
  }
  return `${digits.slice(0, 4)}/${digits.slice(4, 6)}/${digits.slice(6)}`;
}

function formatCalendarCaption(date: Date, language: string): string {
  return new Intl.DateTimeFormat(language, {
    year: 'numeric',
    month: 'long',
  }).format(date);
}

function formatCalendarWeekdayName(date: Date, language: string): string {
  return new Intl.DateTimeFormat(language, {
    weekday: 'short',
  }).format(date);
}

function labelCalendarWeekday(date: Date, language: string): string {
  return new Intl.DateTimeFormat(language, {
    weekday: 'long',
  }).format(date);
}
