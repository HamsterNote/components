import { Pressable, Text, View, type PressableProps, type ViewProps } from 'react-native';
import { useTheme } from './theme';

export interface NoteCardProps extends Omit<ViewProps, 'children'> {
  title: string;
  excerpt: string;
  meta: string;
  selected?: boolean;
  onPress?: PressableProps['onPress'];
}

export function NoteCard({
  title,
  excerpt,
  meta,
  selected = false,
  onPress,
  style,
  accessibilityState,
  ...props
}: NoteCardProps) {
  const { colors, fontSize, radius, spacing } = useTheme();
  const cardStyle = {
    backgroundColor: selected ? colors.surfaceHover : colors.surface,
    borderColor: selected ? colors.accent : colors.border,
    borderWidth: 1,
    borderRadius: radius.medium,
    padding: spacing.panelPadding,
    gap: spacing.fieldGap,
    minHeight: 44,
  };
  const content = (
    <>
      <Text style={{ color: colors.text, fontSize: fontSize.large, fontWeight: '600' }}>
        {title}
      </Text>
      <Text style={{ color: colors.text, fontSize: fontSize.medium }}>{excerpt}</Text>
      <Text style={{ color: colors.textMuted, fontSize: fontSize.small }}>{meta}</Text>
    </>
  );
  const state = { ...accessibilityState, selected };
  return onPress ? (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityState={state}
      onPress={onPress}
      style={({ pressed }) => [cardStyle, pressed && { opacity: 0.8 }, style]}
    >
      {content}
    </Pressable>
  ) : (
    <View {...props} accessibilityState={state} style={[cardStyle, style]}>
      {content}
    </View>
  );
}
