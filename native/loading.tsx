import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ActivityIndicator, Modal, Text, View, type ViewProps } from 'react-native';
import { useTheme } from './theme';

export type LoadingSize = 'small' | 'medium' | 'large';
export interface LoadingOptions {
  text?: string;
  size?: LoadingSize;
}
export interface LoadingProps extends ViewProps, LoadingOptions {}

const sizes: Record<LoadingSize, 'small' | 'large'> = {
  small: 'small',
  medium: 'small',
  large: 'large',
};

export function Loading({
  text,
  size = 'medium',
  style,
  accessibilityLabel,
  ...props
}: LoadingProps) {
  const { colors, fontSize } = useTheme();
  return (
    <View
      {...props}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? text ?? '正在加载'}
      accessibilityState={{ busy: true }}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: 8 }, style]}
    >
      <ActivityIndicator
        color={colors.accent}
        size={sizes[size]}
        style={size === 'small' ? { transform: [{ scale: 0.8 }] } : undefined}
      />
      {text && (
        <Text style={{ color: colors.text, fontSize: fontSize[size], flexShrink: 1 }}>{text}</Text>
      )}
    </View>
  );
}

export type ShowLoading = (options?: LoadingOptions) => () => void;
const LoadingContext = createContext<ShowLoading | null>(null);

export function LoadingProvider({ children }: { children: ReactNode }) {
  const active = useRef(true);
  const requests = useRef(new Map<symbol, LoadingOptions>());
  const [latest, setLatest] = useState<LoadingOptions>();
  const update = useCallback(() => setLatest(Array.from(requests.current.values()).at(-1)), []);

  useLayoutEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      requests.current.clear();
    };
  }, []);

  const show = useCallback<ShowLoading>(
    (options = {}) => {
      if (!active.current) return () => {};
      const id = Symbol();
      requests.current.set(id, options);
      update();
      return () => {
        if (requests.current.delete(id) && active.current) update();
      };
    },
    [update],
  );

  return (
    <LoadingContext.Provider value={show}>
      {children}
      <Modal visible={latest !== undefined} transparent onRequestClose={() => {}}>
        <View
          accessibilityViewIsModal
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0,0,0,0.5)',
          }}
        >
          <Loading {...latest} />
        </View>
      </Modal>
    </LoadingContext.Provider>
  );
}

export function useLoading(): ShowLoading {
  const show = useContext(LoadingContext);
  if (!show) throw new Error('useLoading 必须在 LoadingProvider 内调用。');
  return show;
}
