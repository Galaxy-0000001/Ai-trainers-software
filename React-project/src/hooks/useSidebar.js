/**
 * Desktop sidebar state: open/closed and its width, remembered in this browser.
 *   const sidebar = useSidebar();
 *   sidebar.collapsed, sidebar.toggle(), sidebar.width, sidebar.setWidth(px), sidebar.resetWidth()
 */
import { useCallback, useEffect, useState } from 'react';

export const SIDEBAR = { min: 200, max: 400, default: 256, collapsed: 72 };

const KEY = 'ai_trainer_sidebar';

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    const width = Number(saved.width);
    return {
      collapsed: Boolean(saved.collapsed),
      width: width >= SIDEBAR.min && width <= SIDEBAR.max ? width : SIDEBAR.default,
    };
  } catch {
    return { collapsed: false, width: SIDEBAR.default };
  }
}

const clamp = (value) => Math.min(SIDEBAR.max, Math.max(SIDEBAR.min, Math.round(value)));

export function useSidebar() {
  const [state, setState] = useState(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const toggle = useCallback(() => setState((s) => ({ ...s, collapsed: !s.collapsed })), []);
  const setWidth = useCallback((width) => setState((s) => ({ ...s, width: clamp(width) })), []);
  const resetWidth = useCallback(() => setState((s) => ({ ...s, width: SIDEBAR.default })), []);

  return {
    ...state,
    /** What the page should leave free on the left (lg screens and up). */
    space: state.collapsed ? SIDEBAR.collapsed : state.width,
    toggle,
    setWidth,
    resetWidth,
  };
}
