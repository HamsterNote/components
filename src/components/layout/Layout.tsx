import type { HTMLAttributes } from 'react';

import type { LayoutProps as SharedLayoutProps } from '../../shared/layout';

export type { LayoutProps } from '../../shared/layout';

export interface WebLayoutProps
  extends
    SharedLayoutProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof SharedLayoutProps | 'children'> {}

function getStructure(header: unknown, footer: unknown) {
  if (header !== undefined && footer !== undefined) return 'header-content-footer';
  if (header !== undefined) return 'header-content';
  if (footer !== undefined) return 'content-footer';
  return 'content';
}

export function Layout({ header, content, footer, className, ...props }: WebLayoutProps) {
  const structure = getStructure(header, footer);
  const classes = ['hn-layout', className].filter(Boolean).join(' ');

  return (
    <div {...props} className={classes} data-layout-structure={structure}>
      {header !== undefined ? (
        <div className="hn-layout__header" data-layout-part="header">
          {header}
        </div>
      ) : null}
      <main className="hn-layout__content" data-layout-part="content">
        {content}
      </main>
      {footer !== undefined ? (
        <div className="hn-layout__footer" data-layout-part="footer">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
