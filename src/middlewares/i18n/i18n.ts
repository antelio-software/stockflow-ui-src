import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

const translationModules = import.meta.glob('./locales/**/*.json', { eager: true });

interface TranslationResource {
  [key: string]: string | TranslationResource;
}
const resources: Record<string, Record<string, TranslationResource>> = {};

for (const [path, module] of Object.entries(translationModules)) {
  const match = path.match(/\.\/locales\/([^/]+)\/(.+)\.json$/);
  if (!match) {
    continue;
  }

  const [, locale, namespacePath] = match;
  const namespaceSegments = namespacePath.split('/');
  const legacyNamespace = namespaceSegments[namespaceSegments.length - 1];
  const hierarchicalNamespace = namespacePath.replace(/\//g, '.');

  if (!hierarchicalNamespace) {
    continue;
  }

  if (!resources[locale]) {
    resources[locale] = {};
  }

  const moduleData = ((module as Record<string, unknown>).default || module) as TranslationResource;
  resources[locale][hierarchicalNamespace] = moduleData;

  if (legacyNamespace && !resources[locale][legacyNamespace]) {
    resources[locale][legacyNamespace] = moduleData;
  }
  const camelCaseNamespace = legacyNamespace.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  if (
    camelCaseNamespace &&
    camelCaseNamespace !== legacyNamespace &&
    !resources[locale][camelCaseNamespace]
  ) {
    resources[locale][camelCaseNamespace] = moduleData;
  }
}

const namespaces = Array.from(
  new Set(
    Object.values(resources).flatMap((localeResources) => {
      return Object.keys(localeResources);
    }),
  ),
);

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: ['en'],
    defaultNS: 'common',
    ns: namespaces,
    debug: import.meta.env.DEV,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
