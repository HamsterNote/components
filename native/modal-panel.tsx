import type { ReactNode } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Button } from './button';
import { useModalLifecycle, type ModalFocusProps } from './modal-lifecycle';
import { useTheme } from './theme';

export interface DialogProps extends ModalFocusProps {
  open: boolean;
  title: string;
  description?: string;
  children?: ReactNode;
  onClose: () => void;
  closeLabel?: string;
  closeOnBackdrop?: boolean;
  closeOnSystemBack?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ModalPanel({
  open,
  title,
  description,
  children,
  onClose,
  closeLabel = '关闭',
  closeOnBackdrop = true,
  closeOnSystemBack = true,
  style,
  triggerRef,
  fallbackFocusRef,
  initialFocusRef,
  containerStyle,
  panelStyle,
  focusKey,
  dismissDisabled = false,
}: DialogProps & {
  containerStyle?: ViewStyle;
  panelStyle?: ViewStyle;
  focusKey?: number;
  dismissDisabled?: boolean;
}) {
  const { colors, fontSize, radius, spacing } = useTheme();
  const modal = useModalLifecycle({
    open,
    onClose,
    triggerRef,
    fallbackFocusRef,
    initialFocusRef,
    focusKey,
  });
  return (
    <Modal
      visible={open}
      transparent
      animationType="none"
      onShow={modal.onShow}
      onDismiss={modal.onDismiss}
      onRequestClose={closeOnSystemBack ? modal.requestClose : () => {}}
    >
      <View
        accessibilityViewIsModal
        onAccessibilityEscape={closeOnSystemBack ? modal.requestClose : undefined}
        style={[
          { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
          containerStyle,
        ]}
      >
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.45)' }]}
          onPress={closeOnBackdrop ? modal.requestClose : undefined}
        />
        <View
          onLayout={modal.onLayout}
          style={[
            {
              width: '100%',
              maxWidth: 460,
              maxHeight: '100%',
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: radius.large,
              padding: spacing.panelPadding,
              gap: spacing.fieldGap,
            },
            panelStyle,
            style,
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text
              ref={modal.titleRef}
              accessible
              accessibilityRole="header"
              style={{ flex: 1, color: colors.text, fontSize: fontSize.large, fontWeight: '600' }}
            >
              {title}
            </Text>
            <Button
              ref={modal.closeRef}
              ghost
              accessibilityLabel={closeLabel}
              disabled={dismissDisabled}
              onPress={modal.requestClose}
            >
              ×
            </Button>
          </View>
          {description && <Text style={{ color: colors.textMuted }}>{description}</Text>}
          <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0, flexShrink: 1 }}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
