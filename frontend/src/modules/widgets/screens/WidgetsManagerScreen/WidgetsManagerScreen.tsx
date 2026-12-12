import { Blocks, LayoutDashboard, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useShellUI } from '@/context/ShellUIContext';
import { useWidgets } from '@/context/WidgetsContext';
import { WIDGET_DEFS } from '@/modules/widgets';
import { isWidgetSettingsDefault, resolveWidgetSettings } from '@/modules/widgets/lib/settings';
import CompactPageHero from '@/components/ui/CompactPageHero/CompactPageHero';
import Input from '@/components/ui/Input/Input';
import SectionCard from '@/components/ui/SectionCard/SectionCard';
import { SegmentedControl, SettingRow, Toggle } from '@/modules/settings/components/primitives';
import type { WidgetSettingField, WidgetSettingValue, WidgetVariant } from '@/types';

const variantLabel = (v: string) => v[0].toUpperCase() + v.slice(1);

function WidgetSettingControl({
  field,
  value,
  onChange,
}: {
  field: WidgetSettingField;
  value: WidgetSettingValue | undefined;
  onChange: (value: WidgetSettingValue) => void;
}) {
  if (field.type === 'toggle') {
    return (
      <SettingRow label={field.label} description={field.description}>
        <Toggle enabled={value !== false} onChange={onChange} />
      </SettingRow>
    );
  }

  if (field.type === 'select') {
    const current =
      typeof value === 'string' || typeof value === 'number'
        ? value
        : field.options?.[0]?.value ?? '';
    return (
      <div className="flex flex-col gap-1.5 py-1">
        <div>
          <p className="text-[13px] font-bold" style={{ color: 'var(--text-hi)' }}>{field.label}</p>
          {field.description && (
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-low)' }}>{field.description}</p>
          )}
        </div>
        <SegmentedControl<string | number>
          value={current}
          options={field.options ?? []}
          onChange={onChange}
        />
      </div>
    );
  }

  return (
    <Input
      label={field.label}
      value={typeof value === 'string' ? value : ''}
      placeholder={field.placeholder}
      maxLength={field.maxLength}
      hint={field.description}
      spellCheck={false}
      autoComplete="off"
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export default function WidgetsManagerScreen() {
  const { isAdmin } = useAuth();
  const { widgetsOpen, setWidgetsOpen } = useShellUI();
  const {
    widgetMeta,
    widgetPlacements,
    addWidget,
    removeWidget,
    moveWidgetVariant,
    updateWidgetSettings,
  } = useWidgets();

  if (!isAdmin) {
    return (
      <div className="max-w-xl space-y-5">
        <CompactPageHero
          icon={<LayoutDashboard size={18} />}
          title="Widgets"
          subtitle="Admin only"
        />
        <div
          className="rounded-[var(--radius)] border p-5 text-sm"
          style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)', color: 'var(--text-mid)' }}
        >
          Widget layout is managed by the site admin. Sign in to arrange and
          configure the desktop widgets.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl space-y-5">
      <CompactPageHero
        icon={<LayoutDashboard size={18} />}
        title="Widgets"
        subtitle={`${widgetPlacements.length} on desktop`}
      />

      <SectionCard title="Desktop widgets" icon={<Blocks size={13} />}>
        <SettingRow label="Show widgets" description="Master visibility for the desktop layer">
          <Toggle enabled={widgetsOpen} onChange={setWidgetsOpen} />
        </SettingRow>
        <div className="space-y-3 pt-1">
          {widgetPlacements.map((p) => {
            const meta = widgetMeta[p.id] ?? WIDGET_DEFS.find((m) => m.id === p.id);
            const variants = meta ? Object.keys(meta.variants) : [];
            const fields = meta?.settings ?? [];
            const settings = meta ? resolveWidgetSettings(meta, p.settings) : {};
            const atDefaults = meta ? isWidgetSettingsDefault(meta, p.settings) : true;
            return (
              <div
                key={p.instance}
                className="flex flex-col gap-2 rounded-[var(--radius-sm)] border p-2.5"
                style={{ borderColor: 'var(--border)' }}
              >
                <div
                  className="flex items-center gap-2 text-xs rounded-[var(--radius-sm)] px-3 py-2"
                  style={{ background: 'var(--accent-soft)' }}
                >
                  <span className="flex-1 font-bold" style={{ color: 'var(--text-hi)' }}>
                    {meta?.name ?? p.id}
                  </span>
                  <span className="text-[10px] tabular-nums shrink-0" style={{ color: 'var(--text-low)' }}>
                    {p.w}×{p.h} · {p.variant}
                  </span>
                  {!atDefaults && (
                    <button
                      className="icon-btn w-6 h-6 shrink-0"
                      onClick={() => updateWidgetSettings(
                        p.instance,
                        Object.fromEntries(fields.map((field) => [field.key, field.defaultValue])),
                      )}
                      title={`Reset ${meta?.name ?? p.id} settings`}
                      aria-label={`Reset ${meta?.name ?? p.id} settings`}
                    >
                      <RotateCcw size={12} />
                    </button>
                  )}
                  <button
                    className="icon-btn w-6 h-6 shrink-0"
                    onClick={() => removeWidget(p.instance)}
                    title={`Remove ${meta?.name ?? p.id}`}
                    aria-label={`Remove ${meta?.name ?? p.id}`}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                {variants.length > 1 && (
                  <SegmentedControl<WidgetVariant>
                    value={p.variant as WidgetVariant}
                    options={variants.map((v) => ({ value: v as WidgetVariant, label: variantLabel(v) }))}
                    onChange={(v) => moveWidgetVariant(p.instance, v)}
                  />
                )}
                {fields.length > 0 && (
                  <div className="flex flex-col gap-1">
                    {fields.map((field) => (
                      <WidgetSettingControl
                        key={field.key}
                        field={field}
                        value={settings[field.key]}
                        onChange={(value) => updateWidgetSettings(p.instance, { [field.key]: value })}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {!widgetPlacements.length && (
            <p className="text-xs" style={{ color: 'var(--text-low)' }}>
              No widgets on the desktop — add some below.
            </p>
          )}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {WIDGET_DEFS.map((w) => (
              <button key={w.id} className="chip cursor-pointer" onClick={() => addWidget(w.id)}>
                <Plus size={11} /> {w.name}
              </button>
            ))}
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
