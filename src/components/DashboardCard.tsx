import { LucideIcon } from 'lucide-react';

interface DashboardCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'orange';
  subtitle?: string;
}

const COLOR_MAP = {
  blue:   { bg: 'bg-blue-500/10',   border: 'border-blue-500/20',   icon: 'text-blue-400 bg-blue-500/15',   text: 'text-blue-400'   },
  green:  { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: 'text-emerald-400 bg-emerald-500/15', text: 'text-emerald-400' },
  red:    { bg: 'bg-red-500/10',     border: 'border-red-500/20',     icon: 'text-red-400 bg-red-500/15',     text: 'text-red-400'    },
  yellow: { bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   icon: 'text-amber-400 bg-amber-500/15',  text: 'text-amber-400'  },
  purple: { bg: 'bg-purple-500/10',  border: 'border-purple-500/20',  icon: 'text-purple-400 bg-purple-500/15', text: 'text-purple-400' },
  orange: { bg: 'bg-orange-500/10',  border: 'border-orange-500/20',  icon: 'text-orange-400 bg-orange-500/15', text: 'text-orange-400' },
};

export default function DashboardCard({ title, value, icon: Icon, color, subtitle }: DashboardCardProps) {
  const c = COLOR_MAP[color];
  return (
    <div className={`${c.bg} ${c.border} border rounded-2xl p-5 flex flex-col gap-3 hover:brightness-110 transition-all`}>
      <div className={`${c.icon} rounded-xl p-2.5 w-fit`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{title}</p>
        <p className={`text-3xl font-extrabold ${c.text} mt-0.5 leading-none`}>{value}</p>
        {subtitle && <p className="text-xs text-slate-500 mt-1.5">{subtitle}</p>}
      </div>
    </div>
  );
}
