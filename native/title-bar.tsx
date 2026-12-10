import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from './icon';
import { Menu } from './menu';
import { useTheme } from './theme';
import type { TitleBarAction, TitleBarMenu, TitleBarProps } from '../src/shared/title-bar';

export type { TitleBarAction, TitleBarMenu, TitleBarProps } from '../src/shared/title-bar';

export interface NativeTitleBarProps extends TitleBarProps {
  style?: StyleProp<ViewStyle>;
}

function renderSlot(children: ReactNode, color: string): ReactNode {
  return Children.map(children, (child) => {
    if (typeof child === 'string' || typeof child === 'number' || typeof child === 'bigint') {
      return <Text style={{ color }}>{child}</Text>;
    }
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
      return cloneElement(child, {}, renderSlot(child.props.children, color));
    }
    return child;
  });
}

function ActionContent({ action }: { action: TitleBarAction }) {
  const content =
    action.text === undefined || action.text === null || action.text === false
      ? action.label
      : action.text;
  return (
    <>
      {action.icon !== undefined ? <Icon name={action.icon} size={20} /> : null}
      {typeof content === 'string' || typeof content === 'number' ? (
        <Text>{content}</Text>
      ) : (
        content
      )}
    </>
  );
}

function ActionButton({ action }: { action: TitleBarAction }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityLabel={action.label}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(action.disabled) }}
      disabled={action.disabled}
      onPress={action.onPress}
      style={({ pressed }) => ({
        alignItems: 'center',
        borderRadius: theme.radius.medium,
        flexDirection: 'row',
        gap: theme.spacing.buttonGap,
        justifyContent: 'center',
        minHeight: 44,
        minWidth: 44,
        opacity: action.disabled ? 0.42 : pressed ? 0.8 : 1,
        paddingHorizontal: theme.spacing.panelPadding,
      })}
    >
      <ActionContent action={action} />
    </Pressable>
  );
}

function MenuTrigger({
  menu,
  open,
  onPress,
  triggerRef,
}: {
  menu: TitleBarMenu;
  open: boolean;
  onPress: () => void;
  triggerRef: RefObject<View | null>;
}) {
  const theme = useTheme();
  return (
    <Pressable
      ref={triggerRef}
      accessibilityLabel={menu.label}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={onPress}
      style={({ pressed }) => ({
        alignItems: 'center',
        borderRadius: theme.radius.medium,
        flexDirection: 'row',
        gap: theme.spacing.buttonGap,
        justifyContent: 'center',
        minHeight: 44,
        minWidth: 44,
        opacity: pressed ? 0.8 : 1,
        paddingHorizontal: theme.spacing.panelPadding,
      })}
    >
      {menu.icon !== undefined ? <Icon name={menu.icon} size={20} /> : null}
      <Text style={{ color: theme.colors.text }}>{menu.label}</Text>
    </Pressable>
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
  style,
}: NativeTitleBarProps) {
  const theme = useTheme();
  const [uncontrolledMenuOpen, setUncontrolledMenuOpen] = useState(defaultMenuOpen);
  const [sideWidth, setSideWidth] = useState(0);
  const sideWidths = useRef({ left: 0, right: 0 });
  const menuTriggerRef = useRef<View>(null);
  const isMenuControlled = menuOpen !== undefined;
  const isMenuOpen = menuOpen ?? uncontrolledMenuOpen;
  const shouldRenderMenu = right === undefined && menu !== undefined;

  const setMenuOpen = (nextOpen: boolean) => {
    if (!isMenuControlled) {
      setUncontrolledMenuOpen(nextOpen);
    }
    onMenuOpenChange?.(nextOpen);
  };

  const updateSideWidth = (side: 'left' | 'right', width: number) => {
    sideWidths.current[side] = width;
    setSideWidth(Math.max(sideWidths.current.left, sideWidths.current.right));
  };

  return (
    <View
      accessibilityRole="header"
      style={[
        {
          alignItems: 'center',
          borderBottomColor: theme.colors.border,
          borderBottomWidth: 1,
          flexDirection: 'row',
          gap: theme.spacing.buttonGap,
          minHeight: 56,
          paddingHorizontal: theme.spacing.panelPadding,
          paddingVertical: theme.spacing.fieldGap,
          position: 'relative',
        },
        style,
      ]}
    >
      <View
        onLayout={(event) => updateSideWidth('left', event.nativeEvent.layout.width)}
        style={{
          alignItems: 'center',
          bottom: 0,
          flexDirection: 'row',
          gap: theme.spacing.buttonGap,
          left: 0,
          maxWidth: '50%',
          overflow: 'hidden',
          position: 'absolute',
          top: 0,
          zIndex: 1,
        }}
      >
        {left !== undefined
          ? renderSlot(left, theme.colors.text)
          : leftActions.map((action) => <ActionButton action={action} key={action.id} />)}
      </View>
      <View
        pointerEvents="box-none"
        style={{
          alignItems: 'center',
          bottom: 0,
          gap: theme.spacing.buttonGap,
          justifyContent: 'center',
          left: 0,
          paddingHorizontal: sideWidth,
          position: 'absolute',
          right: 0,
          top: 0,
        }}
      >
        {center !== undefined ? (
          renderSlot(center, theme.colors.text)
        ) : (
          <>
            {leadingIcon !== undefined ? <Icon name={leadingIcon} size={20} /> : null}
            <View style={{ flexShrink: 1 }}>
              <Text
                accessibilityRole="header"
                numberOfLines={1}
                style={{
                  color: theme.colors.text,
                  fontSize: theme.fontSize.large,
                  fontWeight: '600',
                  textAlign: 'center',
                }}
              >
                {title}
              </Text>
              {subtitle !== undefined ? (
                <Text
                  numberOfLines={1}
                  style={{
                    color: theme.colors.textMuted,
                    fontSize: theme.fontSize.small,
                    textAlign: 'center',
                  }}
                >
                  {subtitle}
                </Text>
              ) : null}
            </View>
          </>
        )}
      </View>
      <View
        onLayout={(event) => updateSideWidth('right', event.nativeEvent.layout.width)}
        style={{
          alignItems: 'center',
          bottom: 0,
          flexDirection: 'row',
          gap: theme.spacing.buttonGap,
          justifyContent: 'flex-end',
          maxWidth: '50%',
          overflow: 'hidden',
          position: 'absolute',
          right: 0,
          top: 0,
          zIndex: 1,
        }}
      >
        {right !== undefined ? (
          renderSlot(right, theme.colors.text)
        ) : (
          <>
            {rightActions.map((action) => (
              <ActionButton action={action} key={action.id} />
            ))}
            {shouldRenderMenu ? (
              <MenuTrigger
                menu={menu}
                onPress={() => setMenuOpen(!isMenuOpen)}
                open={isMenuOpen}
                triggerRef={menuTriggerRef}
              />
            ) : null}
          </>
        )}
      </View>
      {shouldRenderMenu ? (
        <Menu
          accessibilityLabel={menu.label}
          anchorRef={menuTriggerRef}
          fallbackFocusRef={menuTriggerRef}
          onClose={() => setMenuOpen(false)}
          open={isMenuOpen}
          triggerRef={menuTriggerRef}
        >
          {menu.children}
        </Menu>
      ) : null}
    </View>
  );
}
