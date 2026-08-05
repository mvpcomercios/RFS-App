import type { ReactNode } from 'react';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function SectionHeader({ title, subtitle, action, icon }: SectionHeaderProps) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div className="flex items-center gap-2.5">
        {icon && <span className="text-primary-600">{icon}</span>}
        <div>
          <h2 className="text-lg font-bold text-surface-900 sm:text-xl">{title}</h2>
          {subtitle && (
            <p className="text-sm text-surface-500">{subtitle}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}
