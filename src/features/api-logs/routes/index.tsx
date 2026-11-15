import {
  Button,
  CancelCircleFilledIcon,
  CheckCircleFilledIcon,
  NavigateNextIcon,
  NavigatePreviousIcon,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import type { ReactElement } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { FeatureCardFooter } from '../../../shared/layout/components/FeatureCard';
import { ECMallBadgeFilled, getECMallColor } from '../../../shared/parts/ECMallBadge';
import { API_LOGS_PER_PAGE, useApiLogsQuery } from '../hooks';
import type { ApiLogResponseDto } from '../types';

const themeForError = {
  icon: <CancelCircleFilledIcon className="h-5 w-5 text-red-500" />,
  bgClass: 'bg-red-50',
  textClass: 'text-red-900',
} satisfies { icon: ReactElement; bgClass: string; textClass: string };

const themeForSuccess = {
  icon: <CheckCircleFilledIcon className="h-5 w-5 text-emerald-500" />,
  bgClass: 'bg-gray-100',
  textClass: 'text-gray-800',
} satisfies { icon: ReactElement; bgClass: string; textClass: string };

const pickThemeByLogLevel = (logLevel: string) =>
  logLevel === 'E' ? themeForError : themeForSuccess;

/** API may return a space-separated UTC timestamp (`YYYY-MM-DD HH:mm:ss[.fff]Z`); normalize it to ISO-8601 (`T…Z`). */
const API_LOG_SPACE_SEPARATED_UTC = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})(\.\d+)?Z$/i;

const parseApiLogDatetime = (raw: string): Date => {
  const trimmed = raw.trim();
  const spaceSeparated = API_LOG_SPACE_SEPARATED_UTC.exec(trimmed);
  if (spaceSeparated) {
    return new Date(`${spaceSeparated[1]}T${spaceSeparated[2]}${spaceSeparated[3] ?? ''}Z`);
  }
  return new Date(trimmed);
};

const formatTimestamp = (value: string | null) => {
  if (!value) return '';
  const date = parseApiLogDatetime(value);
  if (Number.isNaN(date.getTime())) return value;
  const dtf = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts = dtf.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`;
};

const LogItem = ({ log }: { log: ApiLogResponseDto }) => {
  const theme = pickThemeByLogLevel(log.logLevel);
  const ecBadge =
    log.ecSiteName && getECMallColor(log.ecSiteName) ? (
      <ECMallBadgeFilled ecSiteCode={log.ecSiteName} />
    ) : null;
  return (
    <article className="rounded-md border border-gray-250 bg-white p-5 max-md:p-4">
      <div className="mb-5 flex items-center justify-between max-md:mb-4 max-md:flex-col max-md:items-start max-md:gap-3">
        <div className="flex items-center gap-3 max-md:w-full max-md:justify-start">
          {theme.icon}
          <div className="flex flex-wrap items-center gap-2 text-lg font-normal text-gray-800 max-md:text-left">
            {ecBadge}
            <span>{log.custShopName}</span>
          </div>
        </div>
        <p className="text-right text-sm text-gray-500 max-md:w-full max-md:text-left">
          {formatTimestamp(log.datetime)}
        </p>
      </div>
      <div
        className={`-mx-5 -mb-5 border-t border-gray-200 px-5 py-4 max-md:-mx-4 max-md:-mb-4 max-md:px-4 max-md:py-3 ${theme.bgClass}`}
      >
        <p
          className={`text-sm whitespace-pre-wrap break-words ${theme.textClass}`}
          style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}
        >
          {log.message}
        </p>
      </div>
    </article>
  );
};

const EmptyLogsState = ({ onReturnHome }: { onReturnHome: () => void }) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center rounded-sm bg-white py-16 text-center max-md:px-3 max-md:py-12">
      <div className="flex h-20 w-20 items-center justify-center rounded-full">
        <CheckCircleFilledIcon className="h-10 w-10 text-emerald-500" />
      </div>
      <h3 className="mt-6 text-xl font-semibold text-gray-800">{t('apiLogs:empty.title')}</h3>
      <p className="mt-2 max-w-lg text-sm text-gray-500 whitespace-pre-wrap">
        {t('apiLogs:empty.description')}
      </p>
      <Button variant="outline" type="button" className="mt-6" onClick={onReturnHome}>
        {t('apiLogs:empty.actionHome')}
      </Button>
    </div>
  );
};

function ApiLogsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(0);

  const { data, isLoading, isError, refetch } = useApiLogsQuery();

  const handleNavigate = () => navigate({ to: PageDef[PageEnum.DASHBOARD].path });

  const allLogs = data?.logs ?? [];
  const totalCount = allLogs.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / API_LOGS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages - 1);
  const logs = allLogs.slice(
    safeCurrentPage * API_LOGS_PER_PAGE,
    (safeCurrentPage + 1) * API_LOGS_PER_PAGE,
  );
  const hasPrev = safeCurrentPage > 0;
  const hasNext = safeCurrentPage < totalPages - 1;

  if (isLoading) {
    return (
      <BasePageDiv>
        <div className="mx-6 flex items-center justify-center rounded-2xl border border-gray-100 bg-white p-6 shadow-none max-md:mx-0 max-md:p-4">
          <p className="text-gray-500">{t('apiLogs:loading')}</p>
        </div>
      </BasePageDiv>
    );
  }

  if (isError) {
    return (
      <BasePageDiv>
        <div className="mx-6 rounded-2xl border border-gray-100 bg-white shadow-none max-md:mx-0">
          <div className="px-6 pt-4 max-md:px-4">
            <div className="bg-gray-50 p-6 rounded space-y-3 text-center max-md:p-4">
              <div className="flex justify-center">
                <CancelCircleFilledIcon className="h-8 w-8 text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{t('apiLogs:error.title')}</h3>
              <p className="text-sm text-gray-600">{t('apiLogs:error.description')}</p>
              <div className="flex justify-center">
                <Button type="button" variant="outline" onClick={() => void refetch()}>
                  {t('apiLogs:error.retry')}
                </Button>
              </div>
            </div>
          </div>
          <FeatureCardFooter className="mt-6 max-md:px-4 max-md:py-3">
            <Button variant="outline" type="button" onClick={handleNavigate}>
              <NavigatePreviousIcon className="text-gray-500" />
              {t('apiLogs:empty.action')}
            </Button>
          </FeatureCardFooter>
        </div>
      </BasePageDiv>
    );
  }

  return (
    <BasePageDiv>
      <div className="mx-6 rounded-2xl border border-gray-100 bg-white shadow-none max-md:mx-0">
        <div className="px-6 pt-4 max-md:px-4">
          <div className="bg-gray-50 p-4 rounded space-y-2 max-md:p-3">
            <div className="flex items-center justify-between max-md:flex-col max-md:items-start max-md:gap-3">
              <div className="max-md:w-full max-md:text-left">
                <p className="text-sm font-semibold text-gray-900">
                  {totalCount}
                  <span className="ml-1 font-bold pr-1">{t('apiLogs:logs')}</span>
                </p>
                <p className="text-sm text-gray-500 mt-0.5">{t('apiLogs:fetchLimitNotice')}</p>
              </div>
              {totalPages > 1 && (
                <div className="flex items-center gap-2 max-md:self-end">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!hasPrev}
                    onClick={() => setCurrentPage((p) => p - 1)}
                    className="h-8 w-8 p-0"
                  >
                    <NavigatePreviousIcon className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-gray-600 min-w-[60px] text-center">
                    {safeCurrentPage + 1} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!hasNext}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="h-8 w-8 p-0"
                  >
                    <NavigateNextIcon className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            {logs.length > 0 ? (
              logs.map((log, index) => (
                <LogItem
                  key={`${log.custShopCode ?? 'unknown-shop'}-${log.datetime ?? 'unknown-datetime'}-${index}`}
                  log={log}
                />
              ))
            ) : (
              <EmptyLogsState onReturnHome={handleNavigate} />
            )}
          </div>
        </div>
        <FeatureCardFooter className="mt-6 max-md:px-4 max-md:py-3">
          <Button variant="outline" type="button" onClick={handleNavigate}>
            <NavigatePreviousIcon className="text-gray-500" />
            {t('apiLogs:empty.action')}
          </Button>
        </FeatureCardFooter>
      </div>
    </BasePageDiv>
  );
}

export default withErrorBoundary(ApiLogsPage);
