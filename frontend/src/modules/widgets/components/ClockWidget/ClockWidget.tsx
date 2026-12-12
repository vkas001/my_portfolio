import { useEffect, useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import type { WidgetProps } from '@/types';

export default function ClockWidget({ settings }: WidgetProps) {
  const { theme } = useTheme();
  const [now, setNow] = useState(new Date());
  const format = settings.format === '12h' || settings.format === '24h' ? settings.format : theme.clockFormat;

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const time = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: format === '12h',
  });

  const date = theme.dateFormat === 'long'
    ? now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    : now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="flex flex-col items-center justify-center h-full gap-1">
      <p className="text-3xl font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
        {time}
      </p>
      {settings.showDate !== false && (
        <p className="text-xs" style={{ color: 'var(--text-mid)' }}>
          {date}
        </p>
      )}
    </div>
  );
}
