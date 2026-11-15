import {
  Button,
  CheckCircleFilledIcon,
  LoaderCircleIcon,
} from '@acme/design-system';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect, useRef, useState } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import type { ApiError } from '../../../../utils/axiosUtil';
import { useAuthenticateEcCube } from '../hooks';

interface EcCubeCallbackSearch {
  code?: string; // EC-CUBE OAuth returns 'code' parameter
  state?: string; // EC-CUBE OAuth returns 'state' parameter (contains custShopCode)
  error?: string;
}

function EcCubeApiCallbackPage() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as EcCubeCallbackSearch;

  const { mutateAsync: authenticateAsync, isPending } = useAuthenticateEcCube();

  const [error, setError] = useState<string | null>(null);
  const [custShopCode, setCustShopCode] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const hasCalledRef = useRef(false);

  const handleBackToSettings = () => {
    if (custShopCode) {
      navigate({
        to: PageDef[PageEnum.SETTINGS_SHOPS_API_EC_CUBE].path,
        params: { custShopCode },
      });
      return;
    }
    navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
  };

  useEffect(() => {
    // Prevent multiple API calls
    if (hasCalledRef.current || isSuccess) {
      return;
    }

    const { code, state, error: errorParam } = search;

    if (errorParam) {
      setError(errorParam);
      hasCalledRef.current = true;
      return;
    }

    // Get custShopCode from sessionStorage (stored before OAuth redirect) or state parameter
    const storedCustShopCode = sessionStorage.getItem('ecCubeCustShopCode') || state || null;
    setCustShopCode(storedCustShopCode);

    if (!storedCustShopCode || !code) {
      setError(t('setting.shops:apiSettings.callback.error.missingParams'));
      hasCalledRef.current = true;
      return;
    }

    hasCalledRef.current = true;
    setError(null);

    // Call authentication API with authorization code
    authenticateAsync({
      custShopCode: storedCustShopCode,
      params: { authorizationCode: code },
    })
      .then(() => {
        setIsSuccess(true);
        setError(null);
        // Clean up sessionStorage
        sessionStorage.removeItem('ecCubeCustShopCode');
      })
      .catch((err: ApiError) => {
        console.error('EC-CUBE authentication error:', err);
        hasCalledRef.current = false; // Allow retry on error
        if (err.errors && err.errors.length > 0) {
          const errorMessage = err.errors
            .map((e: { error: { message: string } }) => e.error.message)
            .join('\n');
          setError(errorMessage);
        } else {
          setError(t('setting.shops:apiSettings.authenticate.error'));
        }
      });
  }, [search, authenticateAsync, isSuccess]);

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
                {t('setting.shops:apiSettings.callback.backToSettings')}
              </Button>
            </>
          )}

          {!isSuccess && !error && isPending && (
            <div className="space-y-4">
              <LoaderCircleIcon className="w-12 h-12 animate-spin text-primary mx-auto" />
              <p>{t('setting.shops:apiSettings.authenticate.authenticating')}</p>
            </div>
          )}

          {error && (
            <div className="space-y-4">
              <p className="text-red-500 whitespace-pre-line">{error}</p>
              <Button onClick={handleBackToSettings} variant="outline">
                {t('setting.shops:apiSettings.callback.backToSettings')}
              </Button>
            </div>
          )}
        </div>
      </div>
    </BasePageDiv>
  );
}

export default withErrorBoundary(EcCubeApiCallbackPage);
