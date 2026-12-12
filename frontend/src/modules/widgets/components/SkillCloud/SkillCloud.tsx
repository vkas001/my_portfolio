import { useSkills } from '@/modules/skills';
import { useContent } from '@/context/ContentContext';
import type { WidgetProps } from '@/types';

export default function SkillCloud({ settings }: WidgetProps) {
  const skills = useSkills();
  const { loading } = useContent();
  const maxSkills = Math.max(1, Number(settings.maxSkills ?? 6) || 6);
  const safeSkills = Array.isArray(skills) ? skills : [];

  const top = [...safeSkills].sort((a, b) => b.proficiency - a.proficiency).slice(0, maxSkills);

  return (
    <div className="flex flex-wrap gap-1.5 content-start h-full overflow-hidden">
      {top.map((s) => (
        <span
          key={s.id}
          className="chip"
          style={{ fontSize: `${Math.max(10, Math.min(13, s.proficiency / 9))}px` }}
          title={`${s.name} — ${s.proficiency}%`}
        >
          {s.name}
        </span>
      ))}
      {!safeSkills.length && <p className="text-xs" style={{ color: 'var(--text-low)' }}>{loading ? 'Loading skills…' : 'No skills yet.'}</p>}
    </div>
  );
}
