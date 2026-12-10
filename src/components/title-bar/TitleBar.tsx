import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type CSSProperties,
} from 'react';

import { Icon } from '../icon/Icon';
import { Menu } from '../menu/Menu';
import { Popover } from '../popover/Popover';
import { useThemeScope } from '../theme/theme-context';
import type { TitleBarAction, TitleBarProps } from '../../shared/title-bar';

export type { TitleBarAction, TitleBarMenu, TitleBarProps } from '../../shared/title-bar';

export interface WebTitleBarProps
  extends TitleBarProps, Omit<HTMLAttributes<HTMLElement>, keyof TitleBarProps | 'children'> {}

function ActionContent({ action }: { readonly action: TitleBarAction }) {
  const content =
    action.text === undefined || action.text === null || action.text === false
      ? action.label
      : action.text;
  return (
    <>
      {action.icon !== undefined ? <Icon aria-hidden="true" name={action.icon} /> : null}
      {typeof content === 'string' || typeof content === 'number' ? (
        <span className="hn-title-bar__action-text">{content}</span>
      ) : (
        content
      )}
    </>
  );
}

function ActionButton({ action }: { readonly action: TitleBarAction }) {
  return (
    <button
      aria-label={action.label}
      className="hn-title-bar__action"
      disabled={action.disabled}
      onClick={action.onPress}
      type="button"
    >
      <ActionContent action={action} />
    </button>
  );
}

function ThemeScope({ children }: { readonly children: ReactNode }) {
  const theme = useThemeScope();
  if (theme === null) {
    return children;
  }
  return (
    <div className="hn-theme" data-accent={theme.accent} data-mode={theme.mode} style={theme.style}>
      {children}
    </div>
  );
}

export function TitleBar({
  title,
  left,
  center,
  right,
  subtitle,
  leadingIcon,
  leftActions = [],
  rightActions = [],
  menu,
  menuOpen,
  defaultMenuOpen = false,
  onMenuOpenChange,
  className,
  ...props
}: WebTitleBarProps) {
  const [uncontrolledMenuOpen, setUncontrolledMenuOpen] = useState(defaultMenuOpen);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuPopoverRef = useRef<HTMLDivElement>(null);
  const leadingRef = useRef<HTMLDivElement>(null);
  const trailingRef = useRef<HTMLDivElement>(null);
  const [menuButton, setMenuButton] = useState<HTMLButtonElement | null>(null);
  const [sideWidth, setSideWidth] = useState(0);
  const isMenuControlled = menuOpen !== undefined;
  const isMenuOpen = menuOpen ?? uncontrolledMenuOpen;
  const shouldRenderMenu = right === undefined && menu !== undefined;
  const theme = useThemeScope();
  const classes = ['hn-title-bar', className].filter(Boolean).join(' ');

  useEffect(() => {
    const updateSideWidth = () => {
      setSideWidth(
        Math.max(
          leadingRef.current?.getBoundingClientRect().width ?? 0,
          trailingRef.current?.getBoundingClientRect().width ?? 0,
        ),
      );
    };

    updateSideWidth();
    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(updateSideWidth);
    if (leadingRef.current !== null) {
      observer.observe(leadingRef.current);
    }
    if (trailingRef.current !== null) {
      observer.observe(trailingRef.current);
    }
    return () => {
      observer.disconnect();
    };
  }, []);

  const setMenuOpen = useCallback(
    (nextOpen: boolean) => {
      if (!isMenuControlled) {
        setUncontrolledMenuOpen(nextOpen);
      }
      onMenuOpenChange?.(nextOpen);
    },
    [isMenuControlled, onMenuOpenChange],
  );

  const setMenuButtonRef = (element: HTMLButtonElement | null) => {
    menuButtonRef.current = element;
    setMenuButton(element);
  };

  useEffect(() => {
    if (!shouldRenderMenu || !isMenuOpen) {
      return;
    }
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      if (menuButtonRef.current?.contains(target) || menuPopoverRef.current?.contains(target)) {
        return;
      }
      setMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen, setMenuOpen, shouldRenderMenu]);

  const handleMenuClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }
    const item = target.closest<HTMLElement>('[role="menuitem"]');
    if (item === null || item.getAttribute('aria-haspopup') === 'menu') {
      return;
    }
    setMenuOpen(false);
  };

  return (
    <header
      {...props}
      className={classes}
      style={
        { ...props.style, '--hn-title-bar-side-width': `${String(sideWidth)}px` } as CSSProperties
      }
    >
      <div className="hn-title-bar__leading" ref={leadingRef}>
        {left !== undefined
          ? left
          : leftActions.map((action) => <ActionButton action={action} key={action.id} />)}
      </div>
      <div className="hn-title-bar__title-group">
        {center !== undefined ? (
          <div className="hn-title-bar__center">{center}</div>
        ) : (
          <>
            {leadingIcon !== undefined ? <Icon aria-hidden="true" name={leadingIcon} /> : null}
            <div className="hn-title-bar__titles">
              <div aria-level={2} className="hn-title-bar__title" role="heading">
                {title}
              </div>
              {subtitle !== undefined ? <p className="hn-title-bar__subtitle">{subtitle}</p> : null}
            </div>
          </>
        )}
      </div>
      <div className="hn-title-bar__trailing" ref={trailingRef}>
        {right !== undefined ? (
          right
        ) : (
          <>
            {rightActions.map((action) => (
              <ActionButton action={action} key={action.id} />
            ))}
            {shouldRenderMenu ? (
              <button
                aria-expanded={isMenuOpen}
                aria-haspopup="menu"
                aria-label={menu.label}
                className="hn-title-bar__action"
                onClick={() => {
                  setMenuOpen(!isMenuOpen);
                }}
                ref={setMenuButtonRef}
                type="button"
              >
                {menu.icon !== undefined ? <Icon aria-hidden="true" name={menu.icon} /> : null}
                <span className="hn-title-bar__action-text">{menu.label}</span>
              </button>
            ) : null}
          </>
        )}
      </div>
      {shouldRenderMenu && isMenuOpen ? (
        <Popover
          anchor={menuButton}
          aria-label={menu.label}
          onClick={handleMenuClick}
          placement="bottom-end"
          ref={menuPopoverRef}
          theme={theme?.mode ?? 'dark'}
        >
          <ThemeScope>
            <Menu aria-label={menu.label}>{menu.children}</Menu>
          </ThemeScope>
        </Popover>
      ) : null}
    </header>
  );
}
