import type { PropsWithChildren, ReactNode } from 'react';

type FeatureCardTone = 'plain' | 'bordered';

type FeatureCardProps = PropsWithChildren<{
  className?: string;
  tone?: FeatureCardTone;
  header?: ReactNode;
  footer?: ReactNode;
}>;

const TONE_CLASS_MAP: Record<FeatureCardTone, string> = {
  plain: 'border-none',
  bordered: 'border border-gray-100',
};

/**
 * `FeatureCard` provides the shared white panel shell used across feature pages.
 * It keeps layout responsibilities in one place while allowing callers to inject
 * optional header / footer slots and extend styles via `className`.
 */
export const FeatureCard = ({
  children,
  className,
  tone = 'plain',
  header,
  footer,
}: FeatureCardProps) => {
  const classes = [
    'flex flex-col bg-white rounded-2xl mx-6 shadow-none',
    TONE_CLASS_MAP[tone],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      {header}
      {children}
      {footer}
    </div>
  );
};

type FeatureCardFooterProps = PropsWithChildren<{
  className?: string;
}>;

/**
 * `FeatureCardFooter` standardises the primary/secondary action bar placement.
 */
export const FeatureCardFooter = ({ children, className }: FeatureCardFooterProps) => {
  const classes = [
    'sticky bottom-0 left-0 right-0 z-10 bg-white',
    'flex justify-between p-4 border-t border-gray-200 rounded-2xl',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <div className={classes}>{children}</div>;
};
