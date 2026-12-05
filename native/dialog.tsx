import { ModalPanel, type DialogProps } from './modal-panel';

export type { DialogProps } from './modal-panel';

export function Dialog(props: DialogProps) {
  return <ModalPanel {...props} />;
}
