import type { ViewStyle } from 'react-native';
import { ModalPanel, type DialogProps } from './modal-panel';
import type { Placement } from './position';

export type DrawerPlacement = Placement;
export interface DrawerProps extends DialogProps {
  placement?: DrawerPlacement;
}

const containers: Record<DrawerPlacement, ViewStyle> = {
  top: { padding: 0, alignItems: 'stretch', justifyContent: 'flex-start' },
  bottom: { padding: 0, alignItems: 'stretch', justifyContent: 'flex-end' },
  left: { padding: 0, alignItems: 'flex-start', justifyContent: 'center' },
  right: { padding: 0, alignItems: 'flex-end', justifyContent: 'center' },
};

export function Drawer({ placement = 'right', ...props }: DrawerProps) {
  const horizontal = placement === 'left' || placement === 'right';
  return (
    <ModalPanel
      {...props}
      containerStyle={containers[placement]}
      panelStyle={
        horizontal
          ? { width: '88%', height: '100%', maxWidth: 420 }
          : { width: '100%', maxWidth: '100%', maxHeight: '88%' }
      }
    />
  );
}
