import { useEffect, useState } from 'react';
import { useApp } from '@/context';
import { services } from '@/i18n';
import { Icon } from '@/components/Icon';

export function ServiceTicker() {
  const { isFa } = useApp();
  const activeServices = services.filter((s) => !s.soon);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeServices.length);
    }, 2600);
    return () => clearInterval(id);
  }, [activeServices.length]);

  const current = activeServices[index];

  return (
    <div className="inline-flex items-center h-8 overflow-hidden text-sm text-zinc-700 dark:text-zinc-300">
      <div key={index} className="inline-flex items-center gap-2 animate-slide-in">
        <Icon name={current.icon} className="w-4 h-4 text-primary-600 dark:text-primary-400 shrink-0" />
        <span className="font-medium text-zinc-800 dark:text-zinc-200 whitespace-nowrap">
          {isFa ? current.title.fa : current.title.en}
        </span>
      </div>
    </div>
  );
}
