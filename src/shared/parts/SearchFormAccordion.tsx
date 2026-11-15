import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@acme/design-system';
import { type PropsWithChildren, useState } from 'react';

interface SearchFormAccordionProps {
  title: string;
  description?: string;
  className?: string;
  contentClassName?: string;
  bodyClassName?: string;
  accordionItemValue?: string;
  triggerSize?: 'sm' | 'default' | 'lg';
  defaultExpanded?: boolean;
}

const STORAGE_STATE_OPEN = 'open';
const STORAGE_STATE_CLOSED = 'closed';

const getStorageKey = (accordionItemValue: string) =>
  `search-form-accordion:${window.location.pathname}:${accordionItemValue}`;

const readStoredState = (accordionItemValue: string, defaultExpanded: boolean): boolean => {
  try {
    const saved = localStorage.getItem(getStorageKey(accordionItemValue));
    if (saved === STORAGE_STATE_OPEN) return true;
    if (saved === STORAGE_STATE_CLOSED) return false;
  } catch {
    // Ignore localStorage access errors and fall back to default state.
  }
  return defaultExpanded;
};

const SearchFormAccordion: React.FC<PropsWithChildren<SearchFormAccordionProps>> = ({
  title,
  description,
  children,
  className,
  contentClassName,
  bodyClassName,
  accordionItemValue = 'search-form-accordion',
  triggerSize = 'lg',
  defaultExpanded = true,
}) => {
  const [accordionValue, setAccordionValue] = useState<string>(() =>
    readStoredState(accordionItemValue, defaultExpanded) ? accordionItemValue : '',
  );

  const rootClassName = [
    'w-full px-4 bg-gray-50 border border-solid border-gray-200 rounded-md',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const contentClasses = ['py-4', contentClassName].filter(Boolean).join(' ');
  const bodyClasses = ['space-y-6', bodyClassName].filter(Boolean).join(' ');

  const handleValueChange = (value: string) => {
    const isOpen = value === accordionItemValue;
    setAccordionValue(isOpen ? accordionItemValue : '');

    try {
      localStorage.setItem(
        getStorageKey(accordionItemValue),
        isOpen ? STORAGE_STATE_OPEN : STORAGE_STATE_CLOSED,
      );
    } catch {
      // Ignore localStorage access errors.
    }
  };

  return (
    <Accordion
      type="single"
      collapsible
      className={rootClassName}
      value={accordionValue}
      onValueChange={handleValueChange}
    >
      <AccordionItem value={accordionItemValue}>
        <AccordionTrigger size={triggerSize}>{title}</AccordionTrigger>
        <AccordionContent className={contentClasses}>
          <div className={bodyClasses}>
            {description ? <p className="text-sm text-gray-500">{description}</p> : null}
            {children}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default SearchFormAccordion;
