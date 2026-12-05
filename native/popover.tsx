import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { ThemeProvider, useTheme } from './theme';
import type { FocusRef } from './focus';
import { useModalLifecycle } from './modal-lifecycle';
import { placePanel, type Placement, type Rect } from './position';
export type { FocusRef, FocusTarget } from './focus';
export type { Placement } from './position';
export interface PopoverProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  accessibilityLabel: string;
  anchorRef?: RefObject<View | null>;
  triggerRef?: FocusRef;
  fallbackFocusRef?: FocusRef;
  initialFocusRef?: FocusRef;
  placement?: Placement;
  anchorOffset?: number;
  viewportMargin?: number;
  /** Supply host safe-area insets (e.g. useSafeAreaInsets); library has no Expo dependency. */
  safeAreaInsets?: { top: number; right: number; bottom: number; left: number };
  style?: StyleProp<ViewStyle>;
  onBack?: () => boolean;
  focusKey?: string;
  closeLabel?: string;
}
export function Popover({
  open,
  onClose,
  children,
  accessibilityLabel,
  anchorRef,
  triggerRef,
  fallbackFocusRef,
  initialFocusRef,
  placement = 'bottom',
  anchorOffset = 8,
  viewportMargin = 12,
  safeAreaInsets,
  style,
  onBack,
  focusKey = '',
  closeLabel = '关闭',
}: PopoverProps) {
  const theme = useTheme();
  const dimensions = useWindowDimensions();
  const modal = useModalLifecycle({
    open,
    onClose,
    onBack,
    focusKey,
    initialFocusRef,
    triggerRef,
    fallbackFocusRef,
  });
  const [anchor, setAnchor] = useState<Rect | null>(null);
  const [panel, setPanel] = useState({ width: 280, height: 100 });
  const [keyboardTop, setKeyboardTop] = useState<number | null>(null);
  useEffect(() => {
    if (!open) {
      setKeyboardTop(null);
      return;
    }
    setKeyboardTop(Keyboard.metrics?.()?.screenY ?? null);
    const show = Keyboard.addListener('keyboardDidShow', (e) =>
      setKeyboardTop(e.endCoordinates.screenY),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardTop(null));
    return () => {
      show.remove();
      hide.remove();
    };
  }, [open]);
  const insets = safeAreaInsets ?? {
    top: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0,
    right: 0,
    bottom: 0,
    left: 0,
  };
  const bounds = {
    x: insets.left + viewportMargin,
    y: insets.top + viewportMargin,
    width: Math.max(1, dimensions.width - insets.left - insets.right - 2 * viewportMargin),
    height: Math.max(
      1,
      Math.min(dimensions.height - insets.bottom, keyboardTop ?? dimensions.height) -
        insets.top -
        2 * viewportMargin,
    ),
  };
  useEffect(() => {
    if (!open) return;
    let active = true;
    const node = anchorRef?.current;
    setAnchor(null);
    node?.measureInWindow?.((x, y, width, height) => {
      if (active && anchorRef?.current === node) setAnchor({ x, y, width, height });
    });
    return () => {
      active = false;
    };
  }, [
    open,
    anchorRef,
    dimensions.width,
    dimensions.height,
    keyboardTop,
    insets.top,
    insets.right,
    insets.bottom,
    insets.left,
    focusKey,
  ]);
  const position = placePanel(
    anchorRef?.current ? anchor : null,
    { width: Math.min(panel.width, bounds.width), height: Math.min(panel.height, bounds.height) },
    bounds,
    placement,
    anchorOffset,
  );
  return (
    <Modal
      visible={open}
      transparent
      animationType="none"
      statusBarTranslucent
      onShow={modal.onShow}
      onDismiss={modal.onDismiss}
      onRequestClose={modal.requestClose}
    >
      <ThemeProvider theme={theme}>
        <View
          style={StyleSheet.absoluteFill}
          accessibilityViewIsModal
          onAccessibilityEscape={modal.requestClose}
        >
          <Pressable
            accessible={false}
            importantForAccessibility="no"
            style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.2)' }]}
            onPress={modal.requestClose}
          />
          <View
            onLayout={(e) => {
              setPanel(e.nativeEvent.layout);
              modal.onLayout();
            }}
            style={[
              {
                position: 'absolute',
                width: Math.min(320, bounds.width),
                maxWidth: bounds.width,
                maxHeight: bounds.height,
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.large,
                borderWidth: 1,
                borderColor: theme.colors.border,
                zIndex: theme.layer.popover,
                padding: theme.spacing.panelPadding,
              },
              style,
              { ...position, maxWidth: bounds.width, maxHeight: bounds.height },
            ]}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text
                {...(Platform.OS === 'web' ? { tabIndex: -1 as const } : {})}
                ref={modal.titleRef}
                accessible
                accessibilityRole="header"
                style={{ color: theme.colors.text, fontSize: theme.fontSize.large, flexShrink: 1 }}
              >
                {accessibilityLabel}
              </Text>
              <Pressable
                ref={modal.closeRef}
                accessibilityRole="button"
                accessibilityLabel={closeLabel}
                onPress={modal.requestClose}
                style={{
                  minWidth: 44,
                  minHeight: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: theme.colors.text }}>×</Text>
              </Pressable>
            </View>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={{ flexShrink: 1 }}
              contentContainerStyle={{ gap: 4 }}
            >
              {children}
            </ScrollView>
          </View>
        </View>
      </ThemeProvider>
    </Modal>
  );
}
