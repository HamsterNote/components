import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { View } from 'react-native';
import { Button } from './button';
import { ModalPanel, type DialogProps } from './modal-panel';

export type ConfirmTone = 'default' | 'danger';
export interface ConfirmProps extends Omit<DialogProps, 'children' | 'onClose'> {
  confirmText?: string;
  cancelText?: string;
  tone?: ConfirmTone;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export type ConfirmOptions = Omit<ConfirmProps, 'open' | 'onConfirm' | 'onCancel'>;
export type ConfirmFunction = (options: ConfirmOptions) => Promise<boolean>;
const ConfirmContext = createContext<ConfirmFunction | null>(null);

export function Confirm(props: ConfirmProps) {
  return <ConfirmPanel {...props} />;
}

function ConfirmPanel({
  onConfirm,
  onCancel,
  confirmText = '确认',
  cancelText = '取消',
  tone = 'default',
  loading = false,
  requestId,
  ...props
}: ConfirmProps & { requestId?: number }) {
  const settled = useRef(false);
  useLayoutEffect(() => {
    settled.current = false;
  }, [props.open, requestId]);
  const settle = (callback: () => void) => {
    if (!props.open || loading || settled.current) return;
    settled.current = true;
    callback();
  };
  return (
    <ModalPanel
      {...props}
      focusKey={requestId}
      dismissDisabled={loading}
      onClose={onCancelAndClose}
      closeOnBackdrop={!loading && (props.closeOnBackdrop ?? true)}
      closeOnSystemBack={!loading && (props.closeOnSystemBack ?? true)}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8 }}>
        <Button disabled={loading} ghost onPress={onCancelAndClose}>
          {cancelText}
        </Button>
        <Button
          disabled={loading}
          variant={tone === 'danger' ? 'danger' : 'primary'}
          onPress={() => settle(onConfirm)}
        >
          {loading ? '处理中…' : confirmText}
        </Button>
      </View>
    </ModalPanel>
  );

  function onCancelAndClose() {
    settle(onCancel);
  }
}

interface Request {
  id: number;
  options: ConfirmOptions;
  resolve: (value: boolean) => void;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const active = useRef(true);
  const sequence = useRef(0);
  const current = useRef<Request | null>(null);
  const [request, setRequest] = useState<Request | null>(null);
  const [lastOptions, setLastOptions] = useState<ConfirmOptions | null>(null);

  useLayoutEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      current.current?.resolve(false);
      current.current = null;
    };
  }, []);

  const confirm = useCallback<ConfirmFunction>(
    (options) =>
      new Promise((resolve) => {
        if (!active.current) {
          resolve(false);
          return;
        }
        current.current?.resolve(false);
        const next = { id: ++sequence.current, options, resolve };
        current.current = next;
        setLastOptions(options);
        setRequest(next);
      }),
    [],
  );

  const settle = (result: boolean) => {
    if (!request || current.current !== request) return;
    current.current = null;
    setRequest(null);
    request.resolve(result);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {lastOptions && (
        <ConfirmPanel
          {...lastOptions}
          requestId={request?.id}
          open={request !== null}
          onConfirm={() => settle(true)}
          onCancel={() => settle(false)}
        />
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmFunction {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm 必须在 ConfirmProvider 内调用。');
  return confirm;
}
