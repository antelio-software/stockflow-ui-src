import { Button, CheckCircleFilledIcon } from '@acme/design-system';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect, useRef, useState } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import type { ApiError } from '../../../../utils/axiosUtil';
import { useRegisterBaseCredentials } from '../hooks';

interface BaseCallbackSearch {
  code?: string; // BASE OAuth returns 'code' parameter
  state?: string; // BASE OAuth returns 'state' parameter (contains custShopCode)
  error?: string;
}

function BaseApiCallbackPage() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as BaseCallbackSearch;
  const { mutate: registerCredentials, isPending } = useRegisterBaseCredentials();
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasCalledApiRef = useRef(false);

  useEffect(() => {
    if (hasCalledApiRef.current) {
      return;
    }

    const { code, state, error: errorParam } = search;

    if (errorParam) {
      setError(errorParam);
      hasCalledApiRef.current = true;
      return;
    }

    const custShopCode = state;
    const authorizationCode = code;

    if (!custShopCode || !authorizationCode) {
      setError(t('setting.shops:apiSettings.callback.error.missingParams'));
      hasCalledApiRef.current = true;
      return;
    }

    hasCalledApiRef.current = true;

    registerCredentials(
      {
        custShopCode,
        params: { authorizationCode },
      },
      {
        onSuccess: () => {
          setIsSuccess(true);
        },
        onError: (err: ApiError) => {
          hasCalledApiRef.current = false;
          if (err.errors && err.errors.length > 0) {
            const errorMessage = err.errors
              .map((e: { error: { message: string } }) => e.error.message)
              .join('\n');
            setError(errorMessage);
          } else {
            setError(t('setting.shops:apiSettings.authenticate.error'));
          }
        },
      },
    );
  }, [search, registerCredentials]);

  const handleBackToSettings = () => {
    const { state } = search;
    const custShopCode = state;
    if (custShopCode) {
      navigate({
        to: PageDef[PageEnum.SETTINGS_SHOPS_API_BASE].path,
        params: { custShopCode },
      });
    } else {
      navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
    }
  };

  return (
    <BasePageDiv>
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-6">
          {isSuccess && !error && (
            <>
              <CheckCircleFilledIcon className="h-16 w-16 text-green-500 mx-auto" />
              <h2 className="text-2xl font-semibold">
                {t('setting.shops:apiSettings.authenticate.success')}
              </h2>
              <Button onClick={handleBackToSettings}>
                {t('setting.shops:apiSettings.callback.backToSettings', {
                  defaultValue: 'Back to settings',
                })}
              </Button>
            </>
          )}

          {isPending && !error && (
            <div className="space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto" />
              <p>{t('setting.shops:apiSettings.authenticate.authenticating')}</p>
            </div>
          )}

          {error && (
            <div className="space-y-4">
              <p className="text-red-500">{error}</p>
              <Button onClick={handleBackToSettings} variant="outline">
                {t('setting.shops:apiSettings.callback.backToSettings', {
                  defaultValue: 'Back to settings',
                })}
              </Button>
            </div>
          )}
        </div>
      </div>
    </BasePageDiv>
  );
}

export default withErrorBoundary(BaseApiCallbackPage);
