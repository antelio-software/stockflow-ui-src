import {
  BoxPalletIcon,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DockOrderIcon,
  DockShippingIcon,
  DockStockInIcon,
  FacilityShopIcon,
  HintTooltip,
  NavigateNextIcon,
  PersonMaleIcon,
  PropertyInvoiceIcon,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import { t } from 'i18next';
import { type KeyboardEvent, type ReactElement, useState } from 'react';
import headerBgPath from '../../../assets/dashboardHeaderBg.svg';
import { ORDER_STATE_CODE_FOR_SEARCH } from '../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import { CurrencyUtil } from '../../../utils/currencyUtil';
import { useAuth } from '../../auth/hooks';
import { useDashboardSummary, useImportantNews, useUpdateInfo } from '../hooks';

const StatCard = ({
  title,
  icon,
  subtitle,
  mainValue,
  subValue,
  subLabel,
  isCurrency = false,
  listPath,
  subtitleHintDescription,
  subLabelHintDescription,
}: {
  title: string;
  icon: ReactElement;
  subtitle: string;
  mainValue: string | number;
  subValue: string | number;
  subLabel: string;
  isCurrency?: boolean;
  listPath?: string;
  subtitleHintDescription?: string;
  subLabelHintDescription?: string;
}) => {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between flex-nowrap gap-2">
          <CardTitle className="text-lg font-medium inline-flex items-center gap-2 min-w-0 truncate">
            {icon}
            <span className="truncate">{title}</span>
          </CardTitle>
          <Button type="button" variant="outline" asChild className="shrink-0">
            <Link to={listPath} preload={false}>
              {t('dashboard:list')}
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pb-2">
        <div>
          <p className="text-base inline-flex items-center flex-wrap">
            {subtitle}
            {subtitleHintDescription && (
              <span className="ml-2">
                <HintTooltip description={subtitleHintDescription} />
              </span>
            )}
          </p>
          <p className="mt-3 text-4xl md:text-5xl">
            {typeof mainValue === 'number' && isCurrency
              ? CurrencyUtil.format(mainValue)
              : mainValue.toLocaleString()}
          </p>
        </div>
        <Separator className="my-6" />
        <div>
          <p className="text-base inline-flex items-center flex-wrap">
            {subLabel}
            {subLabelHintDescription && (
              <span className="ml-2">
                <HintTooltip description={subLabelHintDescription} />
              </span>
            )}
          </p>
          <p className="mt-3 text-4xl md:text-5xl">
            {typeof subValue === 'number' ? subValue.toLocaleString() : subValue.toLocaleString()}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

const NotificationItem = ({
  title,
  url,
}: {
  title: string;
  url: string;
}) => {
  const handleClick = () => {
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      className="flex justify-between p-4 border-b last:border-b-0 hover:bg-gray-50"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: intentional */}
      <span className="text-md" dangerouslySetInnerHTML={{ __html: title }} />
      <NavigateNextIcon className="h-5 w-5 text-gray-500" />
    </div>
  );
};

export const Dashboard = () => {
  const [infoTab, setInfoTab] = useState<string>('importantInfo');
  const { data: summaryData, isLoading } = useDashboardSummary();
  const { data: importantNews, isLoading: isLoadingImportantNews } = useImportantNews();
  const { data: updateInfo, isLoading: isLoadingUpdateInfo } = useUpdateInfo();
  const { companyCode, companyName } = useAuth();

  return (
    <div className="md:p-3 mt-2 md:space-y-4 lg:p-6 lg:space-y-6">
      {}
      <div
        className="rounded-lg max-md:px-4 max-md:pt-8 max-md:pb-4 text-white bg-cover bg-center bg-no-repeat md:px-8 md:pt-12 md:pb-12"
        style={{
          backgroundImage: `url("${headerBgPath}")`,
        }}
      >
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center">
          <div>
            <h1 className="text-xl font-bold mb-1 md:text-2xl">{companyName}</h1>
            <p className="text-base">
              {t('common:companyCode')}: {companyCode}
            </p>
          </div>
          <div className="flex gap-4 pt-4 md:pt-0">
            <Link
              to={PageDef[PageEnum.SETTINGS_PROFILE].path}
              preload={false}
              aria-label={t('dashboard:header.basicInfo')}
              className="group relative h-[72px] flex-1 basis-0 cursor-pointer bg-transparent px-0.5 py-0 text-center no-underline text-inherit lg:w-[96px] lg:flex-none"
            >
              <div className="flex h-full flex-col items-center justify-center gap-1 transition-opacity group-hover:opacity-80">
                <PersonMaleIcon className="h-5 w-5 shrink-0" />
                <p className="mt-1 line-clamp-2 text-center text-sm leading-[1.2]">
                  {t('dashboard:header.basicInfo')}
                </p>
              </div>
            </Link>
            <Link
              to={PageDef[PageEnum.SETTINGS_SHOPS].path}
              preload={false}
              aria-label={t('dashboard:header.shopSettings')}
              className="group relative h-[72px] flex-1 basis-0 cursor-pointer bg-transparent px-0.5 py-0 text-center no-underline text-inherit before:pointer-events-none before:absolute before:-left-[6px] before:top-1/2 before:h-10 before:w-px before:-translate-y-1/2 before:bg-white/50 before:content-[''] lg:w-[96px] lg:flex-none"
            >
              <div className="flex h-full flex-col items-center justify-center gap-1 transition-opacity group-hover:opacity-80">
                <FacilityShopIcon className="h-5 w-5 shrink-0" />
                <p className="mt-1 line-clamp-2 text-center text-sm leading-[1.2]">
                  {t('dashboard:header.shopSettings')}
                </p>
              </div>
            </Link>
            <Link
              to={PageDef[PageEnum.API_LOGS].path}
              preload={false}
              aria-label={t('dashboard:header.apiLog')}
              className="group relative h-[72px] flex-1 basis-0 cursor-pointer bg-transparent px-0.5 py-0 text-center no-underline text-inherit before:pointer-events-none before:absolute before:-left-[6px] before:top-1/2 before:h-10 before:w-px before:-translate-y-1/2 before:bg-white/50 before:content-[''] lg:w-[96px] lg:flex-none"
            >
              <div className="flex h-full flex-col items-center justify-center gap-1 transition-opacity group-hover:opacity-80">
                <PropertyInvoiceIcon className="h-5 w-5 shrink-0" />
                <p className="mt-1 line-clamp-2 text-center text-sm leading-[1.2]">
                  {t('dashboard:header.apiLog')}
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {}
      <Card className="max-md:mt-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg font-medium inline-flex items-center gap-2">
                <DockOrderIcon className="w-5 h-5 text-primary" />
                <span>{t('dashboard:orders.title')}</span>
              </CardTitle>
            </div>
            <Button type="button" variant="outline" asChild>
              <Link to={PageDef[PageEnum.ORDERS].path} preload={false}>
                {t('dashboard:orders.list')}
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="pb-2 grid grid-cols-1 divide-gray-200 md:grid-cols-3 md:divide-y-0 md:divide-x">
            <Link
              to={PageDef[PageEnum.ORDERS].path}
              search={{ orderStateCode: ORDER_STATE_CODE_FOR_SEARCH.WAIT_CONFIRM }}
              preload={false}
              aria-label={t('dashboard:orders.waitConfirm')}
              className="pr-6 py-4 flex items-center justify-between text-left cursor-pointer md:py-0 first:pt-0 last:pb-0 md:first:pt-0 md:last:pb-0 no-underline text-inherit"
            >
              <div>
                <p className="text-base inline-flex items-center">
                  {t('dashboard:orders.waitConfirm')}
                  <span
                    className="ml-2"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    <HintTooltip
                      description={t('hint-tooltip:dashboard.qtyOrderWaitConfirm.description')}
                    />
                  </span>
                </p>
                <p className="mt-3 text-4xl md:text-5xl">
                  {isLoading ? '...' : (summaryData?.qtyOrderWaitConfirm ?? 0).toLocaleString()}
                </p>
              </div>
              <NavigateNextIcon className="h-5 w-5 text-gray-500 shrink-0" />
            </Link>
            <Link
              to={PageDef[PageEnum.ORDERS].path}
              search={{ orderStateCode: ORDER_STATE_CODE_FOR_SEARCH.PENDING }}
              preload={false}
              aria-label={t('dashboard:orders.shipHold')}
              className="pr-6 pl-0 py-4 flex items-center justify-between text-left cursor-pointer md:py-0 md:pl-8 no-underline text-inherit"
            >
              <div>
                <p className="text-base inline-flex items-center">
                  {t('dashboard:orders.shipHold')}
                  <span
                    className="ml-2"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    <HintTooltip
                      description={t('hint-tooltip:dashboard.qtyOrderShipHold.description')}
                    />
                  </span>
                </p>
                <p className="mt-3 text-4xl md:text-5xl">
                  {isLoading ? '...' : (summaryData?.qtyOrderShipHold ?? 0).toLocaleString()}
                </p>
              </div>
              <NavigateNextIcon className="h-5 w-5 text-gray-500 shrink-0" />
            </Link>
            <Link
              to={PageDef[PageEnum.ORDER_INCLUDING_CREATE].path}
              preload={false}
              aria-label={t('dashboard:orders.bundleHold')}
              className="pr-6 pl-0 py-4 flex items-center justify-between text-left cursor-pointer md:py-0 md:pl-8 no-underline text-inherit"
            >
              <div>
                <p className="text-base inline-flex items-center">
                  {t('dashboard:orders.bundleHold')}
                  <span
                    className="ml-2"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    <HintTooltip
                      description={t('hint-tooltip:dashboard.qtyOrderBundle.description')}
                    />
                  </span>
                </p>
                <p className="mt-3 text-4xl md:text-5xl">
                  {isLoading ? '...' : (summaryData?.qtyOrderBundle ?? 0).toLocaleString()}
                </p>
              </div>
              <NavigateNextIcon className="h-5 w-5 text-gray-500 shrink-0" />
            </Link>
          </div>
        </CardContent>
      </Card>
      {}
      <div className="grid grid-cols-1 lg:grid-cols-3 lg:gap-6">
        <div className="max-md:mt-2">
          <StatCard
            title={t('dashboard:inventory.title')}
            icon={<BoxPalletIcon className="w-5 h-5 text-primary" />}
            subtitle={t('dashboard:inventory.totalAmount')}
            mainValue={summaryData?.amtSite ?? 0}
            subValue={summaryData?.qtySite ?? 0}
            subLabel={t('dashboard:inventory.totalQuantity')}
            isCurrency={true}
            listPath={PageDef[PageEnum.INVENTORY].path}
            subtitleHintDescription={t('hint-tooltip:dashboard.amtSite.description')}
            subLabelHintDescription={t('hint-tooltip:dashboard.qtySite.description')}
          />
        </div>

        <div className="max-md:mt-2">
          <StatCard
            title={t('dashboard:incoming.title')}
            icon={<DockStockInIcon className="w-5 h-5 text-primary" />}
            subtitle={t('dashboard:incoming.scheduled')}
            mainValue={summaryData?.qtyExpectedArrival ?? 0}
            subValue={summaryData?.qtyArrived ?? 0}
            subLabel={t('dashboard:incoming.actual')}
            listPath={PageDef[PageEnum.ARRIVALS_PLAN].path}
            subtitleHintDescription={t('hint-tooltip:dashboard.qtyExpectedArrival.description')}
            subLabelHintDescription={t('hint-tooltip:dashboard.qtyArrived.description')}
          />
        </div>
        <div className="max-md:mt-2">
          <StatCard
            title={t('dashboard:outgoing.title')}
            icon={<DockShippingIcon className="w-5 h-5 text-primary" />}
            subtitle={t('dashboard:outgoing.scheduled')}
            mainValue={summaryData?.countExpectedShipping ?? 0}
            subValue={summaryData?.countShippedToday ?? 0}
            subLabel={t('dashboard:outgoing.actual')}
            listPath={PageDef[PageEnum.ORDERS].path}
            subtitleHintDescription={t('hint-tooltip:dashboard.countExpectedShipping.description')}
            subLabelHintDescription={t('hint-tooltip:dashboard.countShippedToday.description')}
          />
        </div>
      </div>

      {}
      <Card className="max-md:mt-2 px-3 md:px-1">
        <Tabs value={infoTab} onValueChange={setInfoTab}>
          <TabsList className="flex flex-wrap md:w-full md:flex-nowrap md:w-auto md:inline-flex md:[&>*]:flex-none">
            <TabsTrigger value="importantInfo">
              {t('dashboard:notifications.important')}
            </TabsTrigger>
            <TabsTrigger value="updateInfo">{t('dashboard:notifications.updates')}</TabsTrigger>
          </TabsList>
          <TabsContent value="importantInfo">
            {isLoadingImportantNews ? (
              <div className="py-4 text-center text-base text-gray-500">{t('common:loading')}</div>
            ) : importantNews && importantNews.length > 0 ? (
              importantNews
                .slice(0, 5)
                .map((news) => (
                  <NotificationItem key={news.title} title={news.title} url={news.url} />
                ))
            ) : (
              <div className="py-4 text-center text-base text-gray-500">
                {t('dashboard:notifications.noNotifications')}
              </div>
            )}
          </TabsContent>
          <TabsContent value="updateInfo">
            {isLoadingUpdateInfo ? (
              <div className="py-4 text-center text-base text-gray-500">{t('common:loading')}</div>
            ) : updateInfo && updateInfo.length > 0 ? (
              updateInfo
                .slice(0, 5)
                .map((news) => (
                  <NotificationItem key={news.title} title={news.title} url={news.url} />
                ))
            ) : (
              <div className="py-4 text-center text-base text-gray-500">
                {t('dashboard:notifications.noNotifications')}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
};
