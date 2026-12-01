import { Text, type TextProps } from 'react-native';
import { useTheme } from './theme';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface BadgeProps extends TextProps {
  tone?: BadgeTone;
}

export function Badge({ tone = 'neutral', style, ...props }: BadgeProps) {
  const { colors, fontSize, radius } = useTheme();
  const color = tone === 'neutral' ? colors.text : colors[tone];
  return (
    <Text
      {...props}
      style={[
        {
          alignSelf: 'flex-start',
          backgroundColor: colors.surfaceHover,
          borderColor: tone === 'neutral' ? colors.borderStrong : color,
          borderWidth: 1,
          borderRadius: radius.small,
          color,
          fontSize: fontSize.small,
          paddingHorizontal: 8,
          paddingVertical: 2,
        },
        style,
      ]}
    />
  );
}
