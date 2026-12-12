import type { WidgetMeta, WidgetSettings } from '@/types';

export function resolveWidgetSettings(meta: WidgetMeta, stored?: WidgetSettings): WidgetSettings {
  const resolved: WidgetSettings = { ...(stored ?? {}) };
  for (const field of meta.settings ?? []) {
    resolved[field.key] = stored?.[field.key] ?? field.defaultValue;
  }
  return resolved;
}

export function isWidgetSettingsDefault(meta: WidgetMeta, stored?: WidgetSettings): boolean {
  return (meta.settings ?? []).every(
    (field) => (stored?.[field.key] ?? field.defaultValue) === field.defaultValue,
  );
}
