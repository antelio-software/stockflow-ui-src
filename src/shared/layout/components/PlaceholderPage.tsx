import { useTranslation } from 'react-i18next';
import { type PageEnum, PageTitleLabels } from '../../constants/pageDef';
import { BasePageDiv } from './BasePageDiv';

interface PlaceholderPageProps {
  page: PageEnum;
  descriptionKey?: string;
}

export function PlaceholderPage({
  page,
  descriptionKey = 'common:placeholder.underConstruction',
}: PlaceholderPageProps) {
  const { t } = useTranslation();

  return (
    <BasePageDiv>
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center shadow-sm">
        <h2 className="text-xl font-semibold text-gray-800">{t(PageTitleLabels[page])}</h2>
        <p className="mt-3 text-sm text-gray-500">{t(descriptionKey)}</p>
      </div>
    </BasePageDiv>
  );
}
