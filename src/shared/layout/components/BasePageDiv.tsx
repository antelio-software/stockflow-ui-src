import type { ReactNode } from 'react';

interface BasePageDivProps {
  children: ReactNode;
}

export const BasePageDiv = ({ children }: BasePageDivProps) => {
  return <div className="mt-6">{children}</div>;
};
