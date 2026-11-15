import type { PropsWithChildren } from 'react';

type SearchFormRowVariant = 'flex' | 'grid';
type SearchFormRowGap = 'gap-2' | 'gap-4' | 'gap-6' | 'gap-8';
type SearchFormRowColumns = 1 | 2 | 3 | 4;

const columnClassMap: Record<SearchFormRowColumns, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
};

const joinClassNames = (...classes: Array<string | undefined>) => classes.filter(Boolean).join(' ');

interface SearchFormRowProps {
  variant?: SearchFormRowVariant;
  gap?: SearchFormRowGap;
  columns?: SearchFormRowColumns;
  align?: 'start' | 'center' | 'end' | 'stretch';
  wrap?: boolean;
  className?: string;
}

export const SearchFormRow: React.FC<PropsWithChildren<SearchFormRowProps>> = ({
  variant = 'flex',
  gap = 'gap-6',
  columns,
  align = 'start',
  wrap = false,
  className,
  children,
}) => {
  if (variant === 'grid') {
    const gridColumns = columns ? columnClassMap[columns] : '';
    return (
      <div className={joinClassNames('grid', 'w-full', gap, gridColumns, className)}>
        {children}
      </div>
    );
  }

  const alignClass =
    align === 'start'
      ? 'items-start'
      : align === 'center'
        ? 'items-center'
        : align === 'end'
          ? 'items-end'
          : 'items-stretch';

  return (
    <div
      className={joinClassNames(
        'flex',
        wrap ? 'flex-wrap' : '',
        alignClass,
        gap,
        'w-full',
        className,
      )}
    >
      {children}
    </div>
  );
};

type SearchFormFieldSize =
  | 'auto'
  | 'quarter'
  | 'third'
  | 'half'
  | 'twoThirds'
  | 'threeQuarter'
  | 'full'
  | 'flex';

const sizeClassMap: Record<SearchFormFieldSize, string> = {
  auto: '',
  quarter: 'w-1/4',
  third: 'w-1/3',
  half: 'w-1/2',
  twoThirds: 'w-2/3',
  threeQuarter: 'w-3/4',
  full: 'w-full',
  flex: 'flex-1',
};

const columnSpanClassMap: Record<1 | 2 | 3 | 4, string> = {
  1: 'col-span-1',
  2: 'col-span-2',
  3: 'col-span-3',
  4: 'col-span-4',
};

interface SearchFormFieldGroupProps {
  size?: SearchFormFieldSize;
  columnSpan?: 1 | 2 | 3 | 4;
  className?: string;
}

export const SearchFormFieldGroup: React.FC<PropsWithChildren<SearchFormFieldGroupProps>> = ({
  size = 'auto',
  columnSpan,
  className,
  children,
}) => {
  return (
    <div
      className={joinClassNames(
        sizeClassMap[size],
        columnSpan ? columnSpanClassMap[columnSpan] : '',
        className,
      )}
    >
      {children}
    </div>
  );
};
