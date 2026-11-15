import {
  Button,
  CautionCircleFilledIcon,
  CheckCircleFilledIcon,
  Combobox,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  HintTooltip,
  Label,
  NavigatePreviousIcon,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  API_INTEGRATION_SETTING_STATUS,
  EC_SITE_CODE,
  apiIntegratedEC,
} from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { FeatureCard, FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../shared/layout/components/Loading';
import { isApiAvailable } from '../../../settings/shops/api-integration-settings';
import type { InternalShopSummaryDto } from '../../../settings/shops/dto';
import { useAllShops } from '../../../settings/shops/hooks';
import { shopsToComboboxOptions } from '../../../settings/shops/shopComboboxOptions';
import type { InternalCreateItemMapsRequestDto } from '../../dtos/item-map-dto';
import { isApiImportOnlyEc, isDataImportOnlyEc } from '../../ec-import-config';
import type { CreateItemMapFormType } from '../../form';
import { useItemMapMutations } from '../../hooks';
import { ApiImportForm } from './ApiImportForm';
import { CreateForm } from './CreateForm';
import { DataImportForm } from './DataImportForm';
import { RakutenDataImportForm } from './RakutenDataImportForm';

export const ItemMapCreate = () => {
  const navigate = useNavigate();
  const [selectedShop, setSelectedShop] = useState<InternalShopSummaryDto | null>(null);
  const { shops, isLoading } = useAllShops();
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);
  const [tab, setTab] = useState<string>('create');
  const [openSuccessDialog, setSuccessDialog] = useState<boolean>(false);
  // Prefer apiAvailable from shops list (immediate); fall back to integration settings when list omits it
  const apiAvailable = isApiAvailable(
    selectedShop?.apiIntegrationSettingStatus ?? API_INTEGRATION_SETTING_STATUS.NOT_REGISTERED,
  );

  const isDataImportOnly = isDataImportOnlyEc(selectedShop?.ecSiteCode);
  const isApiImportOnly = isApiImportOnlyEc(selectedShop?.ecSiteCode);
  const isShopWithoutApiImportTab =
    selectedShop &&
    (selectedShop.ecSiteCode === EC_SITE_CODE.EC_CUBE_2 ||
      selectedShop.ecSiteCode === EC_SITE_CODE.EC_CUBE_3 ||
      selectedShop.ecSiteCode === EC_SITE_CODE.EC_CUBE_4 ||
      selectedShop.ecSiteCode === EC_SITE_CODE.EC_FORCE);

  useEffect(() => {
    if (isDataImportOnly) {
      setTab('data');
    } else if (isApiImportOnly) {
      setTab('api');
    } else {
      setTab('create');
    }
  }, [isDataImportOnly, isApiImportOnly]);
  const [importResultsForm, setImportResultsForm] = useState<CreateItemMapFormType[]>([]);
  const { createItemMaps, isCreating } = useItemMapMutations();

  const handleViewList = () => {
    setSuccessDialog(false);
    navigate({ to: PageDef[PageEnum.ITEM_MAP_LIST].path });
  };

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.ITEM_MAP_LIST].path });
  };

  const handleApiSettings = useCallback(
    (custShopCode: string) => {
      const shop = shops.find((s) => s.custShopCode === custShopCode);
      if (!shop) return;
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
        toast.info(t('setting.shops:apiSettings.notAvailable'));
      }
    },
    [shops, navigate],
  );

  const handleSubmit = () => {
    const isAllNotTarget = importResultsForm.every((item) => !item.isTarget);
    if (isAllNotTarget) {
      toast.error(t('item.map-create:importResult.error.noTarget'));
      return;
    }
    if (!selectedShop) {
      return;
    }
    const targetItems = importResultsForm.filter((item) => item.isTarget);
    const hasNoMasterExistInTargets = targetItems.some((item) => !item.isMasterExist);
    if (hasNoMasterExistInTargets) {
      toast.error(t('item.map-create:importResult.error.noMasterExist'));
      return;
    }
    const itemsWithoutItemNo = targetItems.filter(
      (item) => !item.itemNo || item.itemNo.trim() === '',
    );
    if (itemsWithoutItemNo.length > 0) {
      toast.error(t('item.map-create:importResult.error.noItemNo'));
      return;
    }
    const itemMaps: InternalCreateItemMapsRequestDto = {
      itemMaps: targetItems.map((item) => ({
        custShopCode: selectedShop.custShopCode,
        itemNo: item.itemNo,
        ecItemNo: item.ecItemNo,
        ecItemSKUNo: item.ecItemSKUNo ?? '',
        syncStockFlag: item.syncStockFlag,
      })),
    };
    createItemMaps(itemMaps, {
      onSuccess: () => {
        setSuccessDialog(true);
        setImportResultsForm([]);
      },
      onError: (error) => {
        toast.error(error.message || t('item.map-create:error'));
      },
    });
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <FeatureCard className="max-md:mx-0 max-md:mb-24">
      <div className="p-5 max-md:p-4 flex-1">
        <div className="p-4 max-md:p-3 bg-gray-50 border-gray-200 border rounded-lg">
          <Label htmlFor="shop" className="text-base font-medium flex items-center gap-2">
            {t('item.map-create:form.shop.label')}
            <HintTooltip
              description={t('hint-tooltip:custShopCode.description')}
              linkLabel={t('hint-tooltip:custShopCode.linkLabel')}
              linkUrl={t('hint-tooltip:custShopCode.linkUrl')}
              linkTarget="_blank"
            />
          </Label>
          <Combobox
            id="shop"
            name="custShopCode"
            className="w-full bg-white"
            options={shopComboboxOptions}
            value={selectedShop?.custShopCode ?? ''}
            onValueChange={(value) => {
              const shop = shops.find((s) => s.custShopCode === value);
              if (shop?.custShopCode !== selectedShop?.custShopCode) {
                setImportResultsForm([]);
              }
              setSelectedShop(shop || null);
            }}
            disabled={isLoading}
            placeholder={t('item.map-create:form.shop.placeholder')}
            searchPlaceholder={t('item.map-create:form.shop.placeholder')}
            emptyMessage={t('common:shopCombobox.emptyMessage')}
          />
        </div>
        <div className="mt-6 max-md:mt-4">
          {selectedShop && (
            <Tabs value={tab} onValueChange={setTab}>
              {selectedShop?.ecSiteCode !== EC_SITE_CODE.RAKUTEN && (
                <TabsList className="max-md:flex-wrap max-md:w-full">
                  {!isDataImportOnly && !isApiImportOnly && (
                    <TabsTrigger value="create">Add New</TabsTrigger>
                  )}
                  {!isApiImportOnly && <TabsTrigger value="data">Data Import</TabsTrigger>}
                  {(isApiImportOnly ||
                    (!isDataImportOnly &&
                      apiIntegratedEC.some((site) => site === selectedShop.ecSiteCode) &&
                      !isShopWithoutApiImportTab)) && (
                    <TabsTrigger value="api">APIImport</TabsTrigger>
                  )}
                </TabsList>
              )}
              {!isDataImportOnly && !isApiImportOnly && (
                <TabsContent value="create">
                  <CreateForm
                    custShopCode={selectedShop?.custShopCode}
                    onSuccess={() => setSuccessDialog(true)}
                  />
                </TabsContent>
              )}
              {!isApiImportOnly && (
                <TabsContent value="data">
                  {selectedShop?.ecSiteCode === EC_SITE_CODE.RAKUTEN ? (
                    <RakutenDataImportForm
                      custShopCode={selectedShop.custShopCode}
                      importResultsForm={importResultsForm}
                      setImportResultsForm={setImportResultsForm}
                    />
                  ) : (
                    <DataImportForm
                      custShopCode={selectedShop?.custShopCode}
                      ecSiteCode={selectedShop?.ecSiteCode}
                      apiAvailable={apiAvailable}
                      importResultsForm={importResultsForm}
                      setImportResultsForm={setImportResultsForm}
                    />
                  )}
                </TabsContent>
              )}
              {(isApiImportOnly ||
                (!isDataImportOnly &&
                  apiIntegratedEC.some((site) => site === selectedShop.ecSiteCode) &&
                  !isShopWithoutApiImportTab)) && (
                <TabsContent value="api">
                  {apiAvailable ? (
                    <ApiImportForm
                      custShopCode={selectedShop?.custShopCode}
                      importResultsForm={importResultsForm}
                      setImportResultsForm={setImportResultsForm}
                    />
                  ) : (
                    <div className="p-4 max-md:p-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <h3 className="text-sm font-medium mb-4 max-md:mb-3">APIImport</h3>
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <CautionCircleFilledIcon className="w-12 h-12 text-red-500 mb-4 flex-shrink-0" />
                        <p className="text-sm text-gray-700 mb-6">
                          {t('item.map-create:apiImport.notLinked.message')}
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => handleApiSettings(selectedShop.custShopCode)}
                        >
                          {t('item.map-create:apiImport.notLinked.apiSettingsButton')}
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>
              )}
            </Tabs>
          )}
        </div>
      </div>
      <Dialog open={openSuccessDialog} onOpenChange={() => setSuccessDialog(false)}>
        <DialogContent className="text-center" showCloseButton>
          <div className="flex justify-center mb-4">
            <CheckCircleFilledIcon className="w-12 h-12 text-green-500" />
          </div>
          <DialogTitle>Registration completed</DialogTitle>

          <DialogFooter className="mt-4 flex justify-center">
            <div className="flex justify-center w-full">
              <Button variant="outline" onClick={handleViewList}>
                View List
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <FeatureCardFooter className="mt-0 max-md:flex-col max-md:gap-2">
        <Button variant="outline" type="button" onClick={handleBack} className="max-md:w-full">
          <NavigatePreviousIcon />
          {t('item.map-create:form.cancelButton')}
        </Button>
        {tab !== 'create' && (
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={
              (tab === 'api' && !apiAvailable) ||
              importResultsForm.some((item) => item.isTarget && !item.isMasterExist) ||
              !importResultsForm.some((i) => i.isTarget) ||
              isCreating
            }
            className="max-md:w-full"
          >
            {t('item.map-create:form.submitButton')}
          </Button>
        )}
      </FeatureCardFooter>
    </FeatureCard>
  );
};
