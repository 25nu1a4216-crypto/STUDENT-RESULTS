import React from 'react';
import { Award, TrendingUp } from 'lucide-react';
import { STUDENTS } from '@/lib/mockData';

const GRADE_COLOR: Record<string, string> = {
  'A+': 'bg-emerald-100 text-emerald-700',
  'A': 'bg-blue-100 text-blue-700',
  'B+': 'bg-cyan-100 text-cyan-700',
  'B': 'bg-sky-100 text-sky-700',
  'C': 'bg-amber-100 text-amber-700',
  'D': 'bg-orange-100 text-orange-700',
  'F': 'bg-red-100 text-red-700',
};

const toppers = STUDENTS
  .filter((s) => s.overallPercentage !== null)
  .sort((a, b) => (b.overallPercentage ?? 0) - (a.overallPercentage ?? 0))
  .slice(0, 5);

const RANK_COLORS = ['text-amber-500', 'text-slate-400', 'text-orange-600', 'text-slate-500', 'text-slate-500'];
const RANK_LABELS = ['🥇', '🥈', '🥉', '4th', '5th'];

export default function ToppersList() {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Award size={18} className="text-amber-500" />
          <div>
            <h3 className="font-semibold text-slate-800">Top Performers</h3>
            <p className="text-xs text-slate-400">Ranked by overall percentage</p>
          </div>
        </div>
        <TrendingUp size={16} className="text-slate-300" />
      </div>

      <div className="space-y-2">
        {toppers.map((student, i) => (
          <div key={`topper-${student.id}`} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors hover:bg-slate-50 ${i === 0 ? 'bg-amber-50 border border-amber-100' : ''}`}>
            <span className={`text-lg w-8 text-center font-bold ${RANK_COLORS[i]}`}>{RANK_LABELS[i]}</span>
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold shrink-0">
              {student.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-700 truncate">{student.name}</p>
              <p className="text-xs text-slate-400 font-mono">{student.studentId} · Class {student.class}{student.section}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-bold text-slate-800 tabular-nums">{student.overallPercentage?.toFixed(1)}%</p>
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${GRADE_COLOR[student.overallGrade ?? 'F']}`}>
                {student.overallGrade}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}