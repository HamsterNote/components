import { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import type { LayoutProps as SharedLayoutProps } from '../src/shared/layout';

export type { LayoutProps } from '../src/shared/layout';

export interface NativeLayoutInsets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export interface NativeLayoutProps extends SharedLayoutProps {
  readonly insets?: NativeLayoutInsets;
  readonly style?: StyleProp<ViewStyle>;
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0, minHeight: 0 },
  overlay: { position: 'absolute', left: 0, right: 0, zIndex: 1 },
});

export function Layout({ header, content, footer, insets, style }: NativeLayoutProps) {
  const [headerHeight, setHeaderHeight] = useState<number>();
  const [footerHeight, setFooterHeight] = useState<number>();
  const Root = insets === undefined ? SafeAreaView : View;
  const top = insets?.top ?? 0;
  const bottom = insets?.bottom ?? 0;
  const sides = { paddingLeft: insets?.left ?? 0, paddingRight: insets?.right ?? 0 };

  return (
    <Root style={[styles.fill, style]}>
      <View style={styles.fill}>
        <ScrollView
          automaticallyAdjustContentInsets={false}
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={{
            ...sides,
            paddingTop: header === undefined ? top : (headerHeight ?? top),
            paddingBottom: footer === undefined ? bottom : (footerHeight ?? bottom),
          }}
          style={styles.fill}
        >
          {content}
        </ScrollView>
        {header === undefined ? null : (
          <View
            onLayout={(event) => {
              setHeaderHeight(event.nativeEvent.layout.height);
            }}
            pointerEvents="box-none"
            style={[styles.overlay, sides, { top: 0, paddingTop: top }]}
          >
            {header}
          </View>
        )}
        {footer === undefined ? null : (
          <View
            onLayout={(event) => {
              setFooterHeight(event.nativeEvent.layout.height);
            }}
            pointerEvents="box-none"
            style={[styles.overlay, sides, { bottom: 0, paddingBottom: bottom }]}
          >
            {footer}
          </View>
        )}
      </View>
    </Root>
  );
}
