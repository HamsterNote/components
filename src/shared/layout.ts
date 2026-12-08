import type { ReactNode } from 'react';

export interface LayoutProps {
  readonly header?: ReactNode;
  readonly content: ReactNode;
  readonly footer?: ReactNode;
}
