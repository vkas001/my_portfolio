import { useProfile } from '@/modules/about';
import { Mail, Github, Linkedin } from 'lucide-react';
import { useWindows } from '@/context/WindowsContext';
import type { WidgetProps } from '@/types';

export default function ContactQuick({ settings }: WidgetProps) {
  const profile = useProfile();
  const email = profile?.email ?? '';
  const socials = Array.isArray(profile?.socials) ? profile.socials : [];
  const github = socials.find((s) => s.icon === 'github')?.url;
  const linkedin = socials.find((s) => s.icon === 'linkedin')?.url;
  const { launchApp } = useWindows();
  const showEmail = settings.showEmail !== false && Boolean(email);
  const showGithub = settings.showGithub !== false && Boolean(github);
  const showLinkedin = settings.showLinkedin !== false && Boolean(linkedin);

  return (
    <div className="flex flex-col gap-2 h-full justify-center">
      <button className="btn-accent text-xs justify-center" onClick={() => launchApp('contact')}>
        <Mail size={13} /> Open contact form
      </button>
      <div className="flex gap-2 justify-center">
        {showEmail && (
          <a className="icon-btn w-8 h-8" href={`mailto:${email}`} title="Email">
            <Mail size={14} />
          </a>
        )}
        {showGithub && (
          <a className="icon-btn w-8 h-8" href={github} target="_blank" rel="noreferrer" title="GitHub">
            <Github size={14} />
          </a>
        )}
        {showLinkedin && (
          <a className="icon-btn w-8 h-8" href={linkedin} target="_blank" rel="noreferrer" title="LinkedIn">
            <Linkedin size={14} />
          </a>
        )}
      </div>
    </div>
  );
}
