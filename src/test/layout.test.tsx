import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Layout } from '../index';

describe('Layout', () => {
  it.each([
    ['header-content', <div data-testid="header">标题栏</div>, undefined, true, false],
    [
      'header-content-footer',
      <div data-testid="header">标题栏</div>,
      <div data-testid="footer">底栏</div>,
      true,
      true,
    ],
    ['content-footer', undefined, <div data-testid="footer">底栏</div>, false, true],
  ])(
    'Given %s structure, When rendered, Then only declared regions exist',
    (structure, header, footer, hasHeader, hasFooter) => {
      render(
        <Layout content={<div data-testid="content">内容</div>} footer={footer} header={header} />,
      );

      expect(screen.getByTestId('content')).toBeInTheDocument();
      expect(document.querySelector(`[data-layout-structure="${structure}"]`)).toBeInTheDocument();
      if (hasHeader) {
        expect(screen.getByTestId('header')).toBeInTheDocument();
      } else {
        expect(screen.queryByTestId('header')).not.toBeInTheDocument();
      }
      if (hasFooter) {
        expect(screen.getByTestId('footer')).toBeInTheDocument();
      } else {
        expect(screen.queryByTestId('footer')).not.toBeInTheDocument();
      }
    },
  );

  it('Given content-only structure, When rendered, Then header and footer are absent', () => {
    render(<Layout content={<div data-testid="content">内容</div>} />);

    expect(document.querySelector('[data-layout-structure="content"]')).toBeInTheDocument();
    expect(screen.queryByTestId('header')).not.toBeInTheDocument();
    expect(screen.queryByTestId('footer')).not.toBeInTheDocument();
  });

  it('clears measured insets when contentInset is disabled', () => {
    const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(48);
    try {
      const props = { content: '内容', header: '标题栏', footer: '底栏' };
      const { rerender } = render(<Layout {...props} />);
      const scrollRegion = screen.getByRole('main');
      expect(scrollRegion.style.getPropertyValue('--hn-layout-inset-top')).toBe('48px');
      expect(scrollRegion.style.getPropertyValue('--hn-layout-inset-bottom')).toBe('48px');

      rerender(<Layout {...props} contentInset={false} />);
      expect(scrollRegion.style.getPropertyValue('--hn-layout-inset-top')).toBe('');
      expect(scrollRegion.style.getPropertyValue('--hn-layout-inset-bottom')).toBe('');
    } finally {
      height.mockRestore();
    }
  });
});
