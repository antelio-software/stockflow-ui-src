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
import { useRegisterNextEngineCredentials } from '../hooks';

interface NextEngineCallbackSearch {
  uid?: string; // Next Engine OAuth returns 'uid' parameter
  state?: string; // Next Engine OAuth returns 'state' parameter (contains custShopCode)
  error?: string;
}

function NextEngineApiCallbackPage() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as NextEngineCallbackSearch;
  const {
    mutateAsync: registerCredentialsAsync,
    isPending,
    isSuccess: mutationIsSuccess,
    isError: mutationIsError,
  } = useRegisterNextEngineCredentials();
  const [error, setError] = useState<string | null>(null);
  const [custShopCode, setCustShopCode] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const hasCalledApiRef = useRef(false);
  const wasPendingRef = useRef(false);

  // Update local success state when mutation completes successfully
  // Watch for isPending going from true to false without an error
  useEffect(() => {
    if (wasPendingRef.current && !isPending && !mutationIsError && !error) {
      setIsSuccess(true);
    }
    // Update ref to track previous pending state
    if (isPending) {
      wasPendingRef.current = true;
    }
  }, [isPending, mutationIsError, error]);

  // Also watch mutationIsSuccess as a fallback
  useEffect(() => {
    if (mutationIsSuccess) {
      setIsSuccess(true);
    }
  }, [mutationIsSuccess]);

  useEffect(() => {
    // Prevent multiple API calls
    if (hasCalledApiRef.current || isSuccess) {
      return;
    }

    const { uid, state, error: errorParam } = search;

    if (errorParam) {
      setError(errorParam);
      hasCalledApiRef.current = true;
      return;
    }

    const storedCustShopCode = sessionStorage.getItem('nextEngineCustShopCode');
    setCustShopCode(storedCustShopCode);

    if (!storedCustShopCode || !uid) {
      setError(t('setting.shops:apiSettings.callback.error.missingParams'));
      hasCalledApiRef.current = true;
      return;
    }

    sessionStorage.removeItem('nextEngineCustShopCode');
    hasCalledApiRef.current = true;

    // Clear any previous error state
    setError(null);

    // Use mutateAsync to get better control over the promise
    registerCredentialsAsync({
      custShopCode: storedCustShopCode,
      params: { uid, state: state || '' },
    })
      .then(() => {
        setIsSuccess(true);
        setError(null);
      })
      .catch((err: ApiError) => {
        console.error('Component promise rejected - error:', err);
        hasCalledApiRef.current = false; // Allow retry on error
        if (err.errors && err.errors.length > 0) {
          const errorMessage = err.errors
            .map((e: { error: { message: string } }) => e.error.message)
            .join('\n');
          setError(errorMessage);
        } else {
          setError(t('setting.shops:apiSettings.authenticate.error'));
        }
      });
  }, [search, registerCredentialsAsync, isSuccess]);

  const handleBackToSettings = () => {
    if (custShopCode) {
      navigate({
        to: PageDef[PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE].path,
        params: { custShopCode },
      });
    } else {
      navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
    }
  };

  return (
    <BasePageDiv>
      <div className="flex items-center justify-center min-h-[60vh] bg-white">
        <div className="text-center space-y-6">
          {isSuccess && !error && (
            <>
              <CheckCircleFilledIcon className="h-16 w-16 text-green-500 mx-auto" />
              <h2 className="text-2xl font-semibold">
                {t('setting.shops:apiSettings.malls.nextEngine.authenticate.accountSuccess')}
              </h2>
              <Button onClick={handleBackToSettings} variant="outline">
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

          {(error || (mutationIsError && !isPending)) && (
            <div className="space-y-4">
              <p className="text-red-500">
                {error || t('setting.shops:apiSettings.authenticate.error')}
              </p>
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

export default withErrorBoundary(NextEngineApiCallbackPage);
