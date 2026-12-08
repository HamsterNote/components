import { useLayoutEffect, useRef, type HTMLAttributes } from 'react';

import type { LayoutProps as SharedLayoutProps } from '../../shared/layout';

export type { LayoutProps } from '../../shared/layout';

export interface WebLayoutProps
  extends
    SharedLayoutProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof SharedLayoutProps | 'children'> {
  /** Reserve space for overlay bars at the ends of the scroll area. Defaults to true. */
  readonly contentInset?: boolean;
}

function getStructure(header: unknown, footer: unknown) {
  if (header !== undefined && footer !== undefined) return 'header-content-footer';
  if (header !== undefined) return 'header-content';
  if (footer !== undefined) return 'content-footer';
  return 'content';
}

export function Layout({
  header,
  content,
  footer,
  contentInset = true,
  className,
  ...props
}: WebLayoutProps) {
  const structure = getStructure(header, footer);
  const classes = ['hn-layout', className].filter(Boolean).join(' ');
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const scrollRegion = contentRef.current;
    if (!contentInset || scrollRegion === null) return;

    const headerRegion = headerRef.current;
    const footerRegion = footerRef.current;
    const updateInsets = () => {
      if (headerRegion !== null) {
        scrollRegion.style.setProperty(
          '--hn-layout-inset-top',
          String(headerRegion.offsetHeight) + 'px',
        );
      }
      if (footerRegion !== null) {
        scrollRegion.style.setProperty(
          '--hn-layout-inset-bottom',
          String(footerRegion.offsetHeight) + 'px',
        );
      }
    };
    updateInsets();
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(updateInsets);
    if (headerRegion !== null) observer?.observe(headerRegion, { box: 'border-box' });
    if (footerRegion !== null) observer?.observe(footerRegion, { box: 'border-box' });
    return () => {
      observer?.disconnect();
      scrollRegion.style.removeProperty('--hn-layout-inset-top');
      scrollRegion.style.removeProperty('--hn-layout-inset-bottom');
    };
  }, [contentInset, structure]);

  return (
    <div {...props} className={classes} data-layout-structure={structure}>
      {header !== undefined ? (
        <div className="hn-layout__header" data-layout-part="header" ref={headerRef}>
          {header}
        </div>
      ) : null}
      <main className="hn-layout__content" data-layout-part="content" ref={contentRef}>
        {content}
      </main>
      {footer !== undefined ? (
        <div className="hn-layout__footer" data-layout-part="footer" ref={footerRef}>
          {footer}
        </div>
      ) : null}
    </div>
  );
}
