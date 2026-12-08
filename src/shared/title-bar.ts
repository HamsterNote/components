import type { ReactNode } from 'react';

import type { IconName } from './icon-names';

export interface TitleBarAction {
  readonly id: string;
  readonly label: string;
  readonly icon?: IconName;
  readonly text?: ReactNode;
  readonly onPress?: () => void;
  readonly disabled?: boolean;
}

export interface TitleBarMenu {
  readonly label: string;
  readonly icon?: IconName;
  readonly children: ReactNode;
}

export interface TitleBarProps {
  readonly title: ReactNode;
  readonly left?: ReactNode;
  readonly center?: ReactNode;
  readonly right?: ReactNode;
  readonly subtitle?: ReactNode;
  readonly leadingIcon?: IconName;
  readonly leftActions?: readonly TitleBarAction[];
  readonly rightActions?: readonly TitleBarAction[];
  readonly menu?: TitleBarMenu;
  readonly menuOpen?: boolean;
  readonly defaultMenuOpen?: boolean;
  readonly onMenuOpenChange?: (open: boolean) => void;
}
