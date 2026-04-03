'use client';
import React, { useState, useEffect } from 'react';
import { Search, ChevronUp, ChevronDown } from 'lucide-react';
import { studentService, StudentDB } from '@/lib/studentService';

const GRADE_COLOR: Record<string, string> = {
  'A+': 'badge-success',
  'A': 'badge-info',
  'B+': 'bg-cyan-50 text-cyan-700 border border-cyan-100 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
  'B': 'badge-info',
  'C': 'badge-warning',
  'D': 'bg-orange-50 text-orange-700 border border-orange-100 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
  'F': 'badge-danger',
};

type SortKey = 'name' | 'class' | 'overall_percentage';

export default function AllResultsTable() {
  const [students, setStudents] = useState<StudentDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('overall_percentage');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    studentService.getAll().then((data) => {
      setStudents(data);
      setLoading(false);
    });
  }, []);

  const withResults = students.filter((s) => s.overall_percentage !== null);

  const filtered = withResults
    .filter((s) => {
      const q = search.toLowerCase();
      return !q || s.name.toLowerCase().includes(q) || s.student_id.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      const av = sortKey === 'overall_percentage' ? (a.overall_percentage ?? -1) : ((a as any)[sortKey] ?? '');
      const bv = sortKey === 'overall_percentage' ? (b.overall_percentage ?? -1) : ((b as any)[sortKey] ?? '');
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  const SortIcon = ({ col }: { col: SortKey }) => (
    <span className="inline-flex flex-col ml-1">
      <ChevronUp size={10} className={sortKey === col && sortDir === 'asc' ? 'text-blue-600' : 'text-slate-300'} />
      <ChevronDown size={10} className={sortKey === col && sortDir === 'desc' ? 'text-blue-600' : 'text-slate-300'} />
    </span>
  );

  if (loading) {
    return (
      <div className="card p-12 flex items-center justify-center">
        <svg className="animate-spin w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      </div>
    );
  }

  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-800">All Student Results</h3>
          <p className="text-xs text-slate-400 mt-0.5">{withResults.length} results generated · {students.length - withResults.length} pending</p>
        </div>
        <div className="relative w-56">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Search students..." className="input-field pl-9 text-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Rank</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 cursor-pointer hover:text-slate-600" onClick={() => handleSort('name')}>
                Student <SortIcon col="name" />
              </th>
              <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 cursor-pointer hover:text-slate-600" onClick={() => handleSort('class')}>
                Class <SortIcon col="class" />
              </th>
              <th className="px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total</th>
              <th className="px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400 cursor-pointer hover:text-slate-600" onClick={() => handleSort('overall_percentage')}>
                Percentage <SortIcon col="overall_percentage" />
              </th>
              <th className="px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Grade</th>
              <th className="px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Result</th>
              <th className="px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Performance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((student, idx) => {
              const isPassed = student.overall_grade !== 'F';
              return (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <span className={`text-sm font-bold ${idx === 0 ? 'text-amber-500' : idx === 1 ? 'text-slate-400' : idx === 2 ? 'text-orange-600' : 'text-slate-400'}`}>
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-[10px] font-bold shrink-0">{student.avatar}</div>
                      <div>
                        <p className="font-medium text-slate-800">{student.name}</p>
                        <p className="text-[10px] font-mono text-slate-400">{student.student_id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{student.class}{student.section}</td>
                  <td className="px-4 py-3 text-center font-mono text-slate-700 tabular-nums text-xs">
                    {student.overall_percentage !== null ? Math.round((student.overall_percentage / 100) * 600) : '—'}/600
                  </td>
                  <td className="px-4 py-3 text-center font-bold tabular-nums text-slate-800">
                    {student.overall_percentage?.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={GRADE_COLOR[student.overall_grade ?? 'F'] ?? 'badge-neutral'}>
                      {student.overall_grade}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${isPassed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {isPassed ? 'PASS' : 'FAIL'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden min-w-[60px]">
                        <div
                          className={`h-full rounded-full ${(student.overall_percentage ?? 0) >= 70 ? 'bg-emerald-500' : (student.overall_percentage ?? 0) >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${student.overall_percentage ?? 0}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 tabular-nums w-8 text-right">{student.overall_percentage?.toFixed(0)}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-slate-400 text-sm">No results match your search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}