import React from 'react';
import { BookOpen, UserPlus, FileCheck, Clock } from 'lucide-react';
import { RECENT_ACTIVITY } from '@/lib/mockData';

const TYPE_CONFIG: Record<string, { icon: typeof BookOpen; bg: string; iconColor: string }> = {
  marks: { icon: BookOpen, bg: 'bg-blue-50', iconColor: 'text-blue-600' },
  student: { icon: UserPlus, bg: 'bg-emerald-50', iconColor: 'text-emerald-600' },
  result: { icon: FileCheck, bg: 'bg-amber-50', iconColor: 'text-amber-600' },
};

export default function RecentActivity() {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-slate-400" />
          <h3 className="font-semibold text-slate-800">Recent Activity</h3>
        </div>
        <span className="text-xs text-blue-600 font-medium cursor-pointer hover:underline">View all</span>
      </div>

      <div className="space-y-3">
        {RECENT_ACTIVITY.map((item) => {
          const cfg = TYPE_CONFIG[item.type];
          return (
            <div key={item.id} className="flex items-start gap-3">
              <div className={`p-2 rounded-lg shrink-0 ${cfg.bg}`}>
                <cfg.icon size={14} className={cfg.iconColor} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700">
                  {item.action} — <span className="text-slate-900">{item.student}</span>
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{item.detail}</p>
              </div>
              <span className="text-[11px] text-slate-400 shrink-0 whitespace-nowrap">{item.time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}