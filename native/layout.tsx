import type { ReactNode } from 'react';
import { SafeAreaView, View, type StyleProp, type ViewStyle } from 'react-native';

import type { LayoutProps as SharedLayoutProps } from '../src/shared/layout';

export type { LayoutProps } from '../src/shared/layout';

export interface NativeLayoutProps extends SharedLayoutProps {
  style?: StyleProp<ViewStyle>;
}

function Region({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ minWidth: 0 }, style]}>{children}</View>;
}

export function Layout({ header, content, footer, style }: NativeLayoutProps) {
  return (
    <SafeAreaView style={[{ flex: 1, minWidth: 0, minHeight: 0 }, style]}>
      {header !== undefined ? <Region>{header}</Region> : null}
      <Region style={{ flex: 1 }}>{content}</Region>
      {footer !== undefined ? <Region>{footer}</Region> : null}
    </SafeAreaView>
  );
}
