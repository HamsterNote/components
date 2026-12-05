import { Fragment } from 'react';
import { Text, View, type ViewProps } from 'react-native';
import { useTheme } from './theme';

export interface KbdProps extends ViewProps {
  keys?: readonly string[];
}

export function Kbd({ children, keys, style, ...props }: KbdProps) {
  const { colors, fontSize, radius } = useTheme();
  const keyStyle = {
    backgroundColor: colors.surfaceHover,
    borderColor: colors.borderStrong,
    borderWidth: 1,
    borderRadius: radius.small,
    color: colors.text,
    fontSize: fontSize.small,
    paddingHorizontal: 6,
    paddingVertical: 2,
  };
  return (
    <View
      {...props}
      accessible
      accessibilityLabel={props.accessibilityLabel ?? (keys?.length ? keys.join(' + ') : undefined)}
      style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 }, style]}
    >
      {keys?.length ? (
        keys.map((key, index) => (
          <Fragment key={index}>
            {index > 0 && <Text style={{ color: colors.textMuted }}>+</Text>}
            <Text style={keyStyle}>{key}</Text>
          </Fragment>
        ))
      ) : (
        <Text style={keyStyle}>{children}</Text>
      )}
    </View>
  );
}
