import { useEffect, useState } from 'react';
import { useProjects } from '@/modules/projects';
import { useContent } from '@/context/ContentContext';
import { ExternalLink, Github } from 'lucide-react';
import type { WidgetProps } from '@/types';

export default function ProjectShowcase({ settings }: WidgetProps) {
  const projects = useProjects();
  const { loading } = useContent();
  const featuredOnly = settings.featuredOnly !== false;
  const safeProjects = Array.isArray(projects) ? projects : [];
  const pool = featuredOnly ? safeProjects.filter((p) => p.featured) : safeProjects;
  const rotateSeconds = Math.max(0, Number(settings.rotateSeconds ?? 5) || 0);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (pool.length < 2 || rotateSeconds <= 0) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % pool.length), rotateSeconds * 1000);
    return () => clearInterval(t);
  }, [pool.length, rotateSeconds]);

  const p = pool.length ? pool[idx % pool.length] : undefined;

  if (!p) {
    return (
      <p className="text-xs" style={{ color: 'var(--text-low)' }}>
        {loading ? 'Loading projects…' : featuredOnly ? 'No featured projects yet.' : 'No projects yet.'}
      </p>
    );
  }

  return (
    <div key={p.id} className="flex flex-col h-full gap-1.5 fade-in">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold truncate">{p.title}</span>
        <span className="chip text-[10px] !py-0.5 !px-2">{p.category}</span>
      </div>
      <p className="text-xs leading-relaxed line-clamp-3 whitespace-pre-line" style={{ color: 'var(--text-mid)' }}>
        {p.description}
      </p>
      <div className="flex flex-wrap gap-1 mt-auto">
        {p.techStack.slice(0, 4).map((t) => (
          <span key={t} className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            {t}
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        {p.liveUrl && (
          <a href={p.liveUrl} target="_blank" rel="noreferrer" className="icon-btn w-6 h-6" title="Live demo">
            <ExternalLink size={12} />
          </a>
        )}
        {p.githubUrl && (
          <a href={p.githubUrl} target="_blank" rel="noreferrer" className="icon-btn w-6 h-6" title="Source">
            <Github size={12} />
          </a>
        )}
      </div>
    </div>
  );
}
