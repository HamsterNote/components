import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { Platform, type Text, type View } from 'react-native';
import { focusTarget, type FocusRef } from './focus';

export interface ModalFocusProps {
  triggerRef?: FocusRef;
  fallbackFocusRef?: FocusRef;
  initialFocusRef?: FocusRef;
}

export function useModalLifecycle({
  open,
  onClose,
  onBack,
  focusKey = '',
  triggerRef,
  fallbackFocusRef,
  initialFocusRef,
}: ModalFocusProps & {
  open: boolean;
  onClose: () => void;
  onBack?: () => boolean;
  focusKey?: string | number;
}) {
  const titleRef = useRef<Text>(null);
  const closeRef = useRef<View>(null);
  const mounted = useRef(true);
  const closeRequested = useRef(false);
  const generation = useRef(0);
  const frames = useRef(new Set<number>());
  const wasOpen = useRef(false);
  const shown = useRef(false);
  const laidOut = useRef(false);
  const focusedKey = useRef<string | number | null>(null);
  const liveOpen = useRef(open);
  liveOpen.current = open;
  // Target ref identities can change without opening/closing the Modal. Read them
  // at frame execution, rather than making them lifecycle or focus effect inputs.
  const focusTargets = useRef({ initialFocusRef, triggerRef, fallbackFocusRef, focusKey });
  focusTargets.current = { initialFocusRef, triggerRef, fallbackFocusRef, focusKey };
  const schedule = useCallback((fn: () => void) => {
    if (!mounted.current) return;
    const epoch = generation.current;
    const id = requestAnimationFrame(() => {
      frames.current.delete(id);
      if (mounted.current && generation.current === epoch) fn();
    });
    frames.current.add(id);
  }, []);
  const enterFocus = useCallback(() => {
    const key = focusTargets.current.focusKey;
    if (shown.current && laidOut.current && liveOpen.current && focusedKey.current !== key)
      schedule(() => {
        if (
          !liveOpen.current ||
          focusTargets.current.focusKey !== key ||
          focusedKey.current === key
        )
          return;
        focusedKey.current = key;
        if (!focusTarget(focusTargets.current.initialFocusRef))
          focusTarget(titleRef as FocusRef) || focusTarget(closeRef);
      });
  }, [schedule]);
  const restore = useCallback(() => {
    if (!liveOpen.current)
      schedule(() => {
        if (!liveOpen.current)
          focusTarget(focusTargets.current.triggerRef) ||
            focusTarget(focusTargets.current.fallbackFocusRef);
      });
  }, [schedule]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      generation.current++;
      frames.current.forEach(cancelAnimationFrame);
      frames.current.clear();
    };
  }, []);
  useLayoutEffect(() => {
    // restore and its scheduler are stable; only an open transition restarts this lifecycle.
    // Reset before RN Web's Modal can emit onShow from a child passive effect.
    generation.current++;
    frames.current.forEach(cancelAnimationFrame);
    frames.current.clear();
    if (open) {
      closeRequested.current = false;
      wasOpen.current = true;
      shown.current = false;
      laidOut.current = false;
      focusedKey.current = null;
    } else if (wasOpen.current) {
      wasOpen.current = false;
      if (Platform.OS !== 'ios') restore();
    }
  }, [open, restore]);
  useEffect(() => {
    if (open) enterFocus();
  }, [focusKey, open, enterFocus]);
  const requestClose = () => {
    if (!mounted.current || !liveOpen.current || closeRequested.current) return;
    if (onBack?.()) return;
    closeRequested.current = true;
    onClose();
  };
  return {
    titleRef,
    closeRef,
    requestClose,
    onShow() {
      shown.current = true;
      enterFocus();
    },
    onLayout() {
      laidOut.current = true;
      enterFocus();
    },
    onDismiss: restore,
  };
}
