import {
  AddIcon,
  Button,
  CautionCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Tabs,
  TabsContent,
  toast,
} from '@acme/design-system';
import { Link, useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { EC_SITE_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import { FeatureCard } from '../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../shared/layout/components/Loading';
import type { ApiError } from '../../../../utils/axiosUtil';
import { useDeleteShops, useShopsQuery } from '../hooks';
import ShopListDataTable from './ShopListDataTable';
import { ShopsTabsList } from './ShopsTabLists';

const ShopList: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
    custShopCode: string;
  }>({
    open: false,
    custShopCode: '',
  });

  const offset = (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT;
  const { data, isLoading, isFetching, isError } = useShopsQuery({
    offset,
    limit: DEFAULT_LIMIT,
  });

  const { mutate: deleteShops, isPending: isDeleting } = useDeleteShops();

  const shops = data?.shops ?? [];
  const totalCount = data?.totalCount ?? 0;

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const errorDescription = searchParams.get('error_description');

    if (errorDescription == null || errorDescription === '') {
      return;
    }

    toast.error(errorDescription);

    searchParams.delete('error');
    searchParams.delete('error_description');

    const nextSearch = searchParams.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${
      window.location.hash
    }`;
    window.history.replaceState(null, '', nextUrl);
  }, []);

  const handleChangeTab = (value: string) => {
    if (value === 'new') {
      navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS_CREATE].path });
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleApiSettings = useCallback(
    (custShopCode: string) => {
      // Find the shop to get its ecSiteCode
      const shop = shops.find((s) => s.custShopCode === custShopCode);
      if (!shop) return;

      // Navigate to the appropriate API settings page based on ecSiteCode
      if (shop.ecSiteCode === EC_SITE_CODE.SHOPIFY) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_SHOPIFY].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.BASE) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_BASE].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.SHOPIFY_V2) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_SHOPIFY_V2].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.NEXT_ENGINE) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.TEMU) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_TEMU].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.CROSS_MALL) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_CROSS_MALL].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.COLOR_ME) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_COLOR_ME].path,
          params: { custShopCode },
        });
      } else if (
        shop.ecSiteCode === EC_SITE_CODE.EC_CUBE_2 ||
        shop.ecSiteCode === EC_SITE_CODE.EC_CUBE_3 ||
        shop.ecSiteCode === EC_SITE_CODE.EC_CUBE_4
      ) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_EC_CUBE].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.SHOP_SERVE) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_SHOPSERVE].path,
          params: { custShopCode },
        });
      } else if (
        shop.ecSiteCode === EC_SITE_CODE.MAKE_SHOP ||
        shop.ecSiteCode === EC_SITE_CODE.MAKE_SHOP_V2
      ) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_MAKESHOP].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.EC_FORCE) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_ECFORCE].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.FUTURESHOP) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_FUTURESHOP].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.YAHOO) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_YAHOO].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.RAKUTEN) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_RAKUTEN].path,
          params: { custShopCode },
        });
      } else if (shop.ecSiteCode === EC_SITE_CODE.QOO10) {
        navigate({
          to: PageDef[PageEnum.SETTINGS_SHOPS_API_QOO10].path,
          params: { custShopCode },
        });
      } else {
        // For other platforms, show a toast that API settings are not available
        toast.info(t('setting.shops:apiSettings.notAvailable'));
      }
    },
    [shops, navigate],
  );

  const handleDelete = (custShopCode: string) => {
    setDeleteConfirmDialog({
      open: true,
      custShopCode,
    });
  };

  const handleConfirmDelete = () => {
    deleteShops(
      { custShopCodes: [deleteConfirmDialog.custShopCode] },
      {
        onSuccess: (response) => {
          if (response && response.length > 0 && response[0].deleted) {
            toast.error(t('setting.shops:delete.success'));
            setDeleteConfirmDialog({ open: false, custShopCode: '' });
          } else {
            toast.error(t('setting.shops:delete.error'));
          }
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.shops:delete.error'));
          }
          setDeleteConfirmDialog({ open: false, custShopCode: '' });
        },
      },
    );
  };

  if (isLoading || isFetching) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.shops:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <FeatureCard className="max-sm:mx-0">
      <div className="px-4 py-6 flex flex-col gap-4 md:p-6 md:gap-6">
        <Tabs value="list" onValueChange={handleChangeTab}>
          <ShopsTabsList active="list" />

          <TabsContent value="list" className="mt-4 md:mt-6">
            {/* Header with item count and create button */}
            <div className="mb-4 flex flex-col gap-2 w-full md:flex-row md:items-center md:justify-between">
              <div className="text-sm text-gray-600">
                {t('setting.shops:itemsCount', { count: totalCount })}
              </div>
              <Button size="sm" asChild className="h-9 px-3 md:w-auto flex items-center gap-2">
                <Link to={PageDef[PageEnum.SETTINGS_SHOPS_CREATE].path} preload={false}>
                  <AddIcon className="h-4 w-4" />
                  {t('setting.shops:button.create')}
                </Link>
              </Button>
            </div>

            {/* Data Table */}
            <ShopListDataTable
              data={shops}
              totalCount={totalCount}
              currentPage={currentPage}
              onPageChange={handlePageChange}
              onApiSettings={handleApiSettings}
              onDelete={handleDelete}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteConfirmDialog.open && (
        <Dialog
          open={deleteConfirmDialog.open}
          onOpenChange={() => setDeleteConfirmDialog({ open: false, custShopCode: '' })}
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <CautionCircleFilledIcon className="w-12 h-12 text-red-500" />
            </div>
            <DialogTitle>{t('setting.shops:deleteConfirm.title')}</DialogTitle>
            <p className="text-sm text-gray-600 mt-2 whitespace-pre-line">
              {t('setting.shops:deleteConfirm.message')}
            </p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() => setDeleteConfirmDialog({ open: false, custShopCode: '' })}
                >
                  {t('setting.shops:deleteConfirm.cancel')}
                </Button>
                <Button
                  className="w-1/2"
                  variant="destructive"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? t('common:deleting') : t('setting.shops:deleteConfirm.confirm')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </FeatureCard>
  );
};

export default ShopList;
