import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useTheme } from '@/context/ThemeContext';
import { fitWidgetRect, followBoundsChange, getWorkspaceBounds, nextWidgetSlot, type ViewportBounds } from '@/lib/osLayout';
import type { WidgetMeta, WidgetPlacement, WidgetSettings, WidgetVariant } from '@/types';
import { sound } from '@/lib/sound';
import toast from 'react-hot-toast';

interface WidgetsContextValue {
  widgetMeta: Record<string, WidgetMeta>;
  registerWidgets: (meta: WidgetMeta[]) => void;
  widgetPlacements: WidgetPlacement[];
  addWidget: (id: string) => void;
  removeWidget: (instance: string) => void;
  updateWidgetPlacement: (instance: string, patch: Partial<WidgetPlacement>) => void;
  updateWidgetSettings: (instance: string, patch: WidgetSettings) => void;
  moveWidgetVariant: (instance: string, variant: WidgetVariant) => void;
}

const WidgetsContext = createContext<WidgetsContextValue | null>(null);

export function useWidgets(): WidgetsContextValue {
  const ctx = useContext(WidgetsContext);
  if (!ctx) throw new Error('useWidgets must be used within WidgetsProvider');
  return ctx;
}

/** Widget metadata + live placements. Placements are NOT owned here: they live
 *  in `theme.widgets` (ThemeContext) as the single source of truth, so every
 *  mutation goes through `setTheme` and persists in the same row as the theme. */
export function WidgetsProvider({ children }: { children: ReactNode }) {
  const { theme, setTheme } = useTheme();
  const [widgetMetaMap, setWidgetMetaMap] = useState<Record<string, WidgetMeta>>({});
  // Previous workspace bounds for the resize-follow; null until the first
  // reflow captures them (no meaningful "old" position on boot).
  const lastBoundsRef = useRef<ViewportBounds | null>(null);
  // Per-instance, per-variant last-known rect: variant growth clamps the
  // widget's origin (fitWidgetRect shifts it up/left to stay on-screen), so
  // cycling back must restore the exact pre-change spot instead of the
  // clamped one. Session-scoped, like WindowFrame's prevRect.
  const variantRectsRef = useRef(new Map<string, Record<string, { x: number; y: number; w: number; h: number }>>());
  const themeRef = useRef(theme);
  themeRef.current = theme;
  // Memoised so the fallback `[]` is a stable reference: an inline default would
  // change identity on every render and invalidate the context value memo.
  const widgetPlacements = useMemo(() => (Array.isArray(theme.widgets) ? theme.widgets : []), [theme.widgets]);

  const registerWidgets = useCallback((meta: WidgetMeta[]) => {
    setWidgetMetaMap((prev) => {
      const next = { ...prev };
      for (const m of meta) next[m.id] = m;
      return next;
    });
  }, []);

  const addWidget = useCallback(
    (id: string) => {
      const meta = widgetMetaMap[id];
      if (!meta) {
        if (import.meta.env.DEV) {
          console.warn(`[os] addWidget: unknown widget "${id}" (metadata not registered yet)`);
        }
        toast.error(`Could not add widget "${id}"`);
        return;
      }
      const variant = meta.defaultVariant;
      const size = meta.variants[variant] ?? { w: 300, h: 200 };
      const bounds = getWorkspaceBounds(themeRef.current);
      const instance = `${id}#${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
      // Spawn top-right, stacking down and wrapping left — fitted so new
      // widgets never spawn inside the header, cut off, or overlapping.
      const slot = nextWidgetSlot(Array.isArray(themeRef.current.widgets) ? themeRef.current.widgets : [], size, bounds);
      const fitted = fitWidgetRect({ ...slot, w: size.w, h: size.h }, bounds);
      setTheme((prev) => ({ widgets: [...(Array.isArray(prev.widgets) ? prev.widgets : []), { id, instance, ...fitted, variant }] }));
      sound.click();
      toast.success(`${meta.name} added`);
    },
    [widgetMetaMap, setTheme],
  );

  const removeWidget = useCallback(
    (instance: string) => {
      const currentWidgets = Array.isArray(themeRef.current.widgets) ? themeRef.current.widgets : [];
      const meta = currentWidgets.find((p) => p.instance === instance);
      variantRectsRef.current.delete(instance);
      setTheme((prev) => ({ widgets: (Array.isArray(prev.widgets) ? prev.widgets : []).filter((p) => p.instance !== instance) }));
      sound.close();
      toast.success(meta ? `${widgetMetaMap[meta.id]?.name ?? 'Widget'} removed` : 'Widget removed');
    },
    [widgetMetaMap, setTheme],
  );

  const updateWidgetPlacement = useCallback(
    (instance: string, patch: Partial<WidgetPlacement>) => {
      // Safety net: placements can never leave the workspace (nor enter the header).
      const currentWidgets = Array.isArray(themeRef.current.widgets) ? themeRef.current.widgets : [];
      const fitted = fitWidgetRect(
        { ...(currentWidgets.find((w) => w.instance === instance) ?? { x: 0, y: 0, w: 0, h: 0 }), ...patch },
        lastBoundsRef.current ?? getWorkspaceBounds(themeRef.current),
      );
      setTheme((prev) => ({
        widgets: (Array.isArray(prev.widgets) ? prev.widgets : []).map((p) =>
          p.instance === instance ? { ...p, ...fitWidgetRect({ ...p, ...patch }, lastBoundsRef.current ?? getWorkspaceBounds(themeRef.current)) } : p,
        ),
      }));
      // A drag/resize re-homes the widget: drop the old spot so a variant
      // round-trip restores where it actually now sits.
      const current = themeRef.current.widgets?.find((w) => w.instance === instance);
      if (current) {
        const byVariant = variantRectsRef.current.get(current.instance) ?? {};
        byVariant[current.variant] = { x: fitted.x, y: fitted.y, w: fitted.w, h: fitted.h };
        variantRectsRef.current.set(current.instance, byVariant);
      }
    },
    [setTheme],
  );

  const updateWidgetSettings = useCallback(
    (instance: string, patch: WidgetSettings) => {
      setTheme((prev) => ({
        widgets: (Array.isArray(prev.widgets) ? prev.widgets : []).map((p) =>
          p.instance === instance ? { ...p, settings: { ...(p.settings ?? {}), ...patch } } : p,
        ),
      }));
    },
    [setTheme],
  );

  const moveWidgetVariant = useCallback(
    (instance: string, variant: WidgetVariant) => {
      setTheme((prev) => ({
        widgets: (Array.isArray(prev.widgets) ? prev.widgets : []).map((p) => {
          if (p.instance !== instance) return p;
          const meta = widgetMetaMap[p.id];
          const targetSize = meta?.variants[variant] ?? { w: p.w, h: p.h };
          const currentSize = meta?.variants[p.variant as WidgetVariant] ?? { w: p.w, h: p.h };
          const bounds = lastBoundsRef.current ?? getWorkspaceBounds(themeRef.current);
          const byVariant = variantRectsRef.current.get(instance) ?? {};
          // Remember the exact spot we're leaving so a later shrink can
          // return to it rather than the clamped origin.
          byVariant[p.variant] = { x: p.x, y: p.y, w: p.w, h: p.h };
          // Shrinking restores where that smaller variant last was; growing
          // anchors at the widget's CURRENT spot (which may follow a drag),
          // never a stale position cached from an earlier full-size cycle.
          const shrinking = targetSize.w * targetSize.h < currentSize.w * currentSize.h;
          const prior = shrinking ? byVariant[variant] : undefined;
          const base = prior ? { ...p, ...prior } : p;
          const fitted = fitWidgetRect({ ...base, w: targetSize.w, h: targetSize.h }, bounds);
          byVariant[variant] = { x: fitted.x, y: fitted.y, w: fitted.w, h: fitted.h };
          variantRectsRef.current.set(instance, byVariant);
          return { ...p, variant, w: fitted.w, h: fitted.h, x: fitted.x, y: fitted.y };
        }),
      }));
    },
    [widgetMetaMap, setTheme],
  );

  // Let placements follow the screen edges when the viewport resizes (or the
  // bars change): each widget keeps the margin to its nearest edges from the
  // previous bounds, so it tracks the boundary dynamically instead of either
  // staying as absolute px or being clamped and lost. Windows instead restore
  // their pre-clamp geometry (see WindowsContext).
  useEffect(() => {
    const reflow = () => {
      const b = getWorkspaceBounds(themeRef.current);
      const prev = lastBoundsRef.current;
      const widgets = (Array.isArray(themeRef.current.widgets) ? themeRef.current.widgets : []).map((p) => {
        const cur = { x: p.x, y: p.y, w: p.w, h: p.h };
        // First run (or after a bar overhaul): just clamp into place; there
        // is no meaningful "old" position to follow.
        const next = prev ? followBoundsChange(cur, prev, b) : cur;
        return { ...p, ...fitWidgetRect(next, b) };
      });
      lastBoundsRef.current = b;
      setTheme((prevTheme) => ({ ...prevTheme, widgets }));
    };
    reflow();
    const raf = requestAnimationFrame(reflow);
    const settled = window.setTimeout(reflow, 300);
    let t: number | undefined;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(reflow, 150);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.clearTimeout(t);
      window.clearTimeout(settled);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme.showTopBar, theme.taskbarMode, theme.taskbarStyle]);

  const value = useMemo<WidgetsContextValue>(
    () => ({
      widgetMeta: widgetMetaMap,
      registerWidgets,
      widgetPlacements,
      addWidget,
      removeWidget,
      updateWidgetPlacement,
      updateWidgetSettings,
      moveWidgetVariant,
    }),
    [
      widgetMetaMap, registerWidgets, widgetPlacements,
      addWidget, removeWidget, updateWidgetPlacement, updateWidgetSettings, moveWidgetVariant,
    ],
  );

  return <WidgetsContext.Provider value={value}>{children}</WidgetsContext.Provider>;
}