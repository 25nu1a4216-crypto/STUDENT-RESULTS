import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { MarksEntryDB, SubjectDB } from '@/lib/studentService';

// Color-coded grade badges: A=green, B=blue, C=yellow, F=red
const GRADE_BADGE: Record<string, string> = {
  'A+': 'text-emerald-700 bg-emerald-100 border-emerald-200 font-bold',
  'A':  'text-green-700 bg-green-100 border-green-200 font-bold',
  'B+': 'text-blue-700 bg-blue-100 border-blue-200 font-bold',
  'B':  'text-blue-700 bg-blue-100 border-blue-200 font-bold',
  'C':  'text-yellow-700 bg-yellow-100 border-yellow-200 font-bold',
  'D':  'text-orange-700 bg-orange-100 border-orange-200 font-bold',
  'F':  'text-red-700 bg-red-100 border-red-200 font-bold',
};

interface Props {
  marks: MarksEntryDB[];
  subjects: SubjectDB[];
}

export default function SubjectMarksTable({ marks, subjects }: Props) {
  const totalObtained = marks.reduce((sum, m) => sum + m.marks_obtained, 0);
  const totalMax = marks.reduce((sum, m) => sum + m.max_marks, 0);
  const overallPct = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  const allPassed = marks.length > 0 && marks.every((m) => m.is_passed);

  if (marks.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="text-slate-400 text-sm">No marks have been entered yet. Please check back later.</p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <h2 className="font-semibold text-slate-800">Subject-wise Marks</h2>
        <p className="text-xs text-slate-400 mt-0.5">Term 2 Examination · Academic Year 2024–25</p>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
            <tr>
              <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50">Subject</th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50">Code</th>
              <th className="px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50">Max</th>
              <th className="px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50">Pass</th>
              <th className="px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50">Obtained</th>
              <th className="px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50">Grade</th>
              <th className="px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50">Status</th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50">Progress</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {subjects.map((subject) => {
              const mark = marks.find((m) => m.subject_id === subject.id);
              if (!mark) return null;
              const pct = Number(mark.percentage);
              // Pass/fail colored left border
              const rowBorder = mark.is_passed ? 'border-l-4 border-l-emerald-400' : 'border-l-4 border-l-red-400';
              return (
                <tr key={`smark-${subject.id}`} className={`hover:bg-slate-50 transition-colors ${rowBorder}`}>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-800">{subject.name}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{subject.code}</span>
                  </td>
                  <td className="px-5 py-3.5 text-center text-slate-600 tabular-nums">{mark.max_marks}</td>
                  <td className="px-5 py-3.5 text-center text-slate-500 tabular-nums">{subject.pass_marks}</td>
                  <td className="px-5 py-3.5 text-center">
                    <span className="font-black text-slate-800 tabular-nums text-base">{mark.marks_obtained}</span>
                    <span className="text-xs text-slate-400 ml-1">/ {mark.max_marks}</span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span className={`text-sm px-2.5 py-0.5 rounded-lg border ${GRADE_BADGE[mark.grade] ?? 'text-slate-700 bg-slate-100 border-slate-200 font-bold'}`}>
                      {mark.grade}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    {mark.is_passed ? (
                      <div className="flex items-center justify-center gap-1 text-emerald-600">
                        <CheckCircle size={15} />
                        <span className="text-xs font-semibold">Pass</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-1 text-red-500">
                        <XCircle size={15} />
                        <span className="text-xs font-semibold">Fail</span>
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="min-w-[120px]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-slate-400 tabular-nums">{pct.toFixed(1)}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            pct >= 80 ? 'bg-emerald-500' :
                            pct >= 60 ? 'bg-blue-500' :
                            pct >= 33 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-blue-50 border-t-2 border-blue-200">
            <tr>
              <td colSpan={3} className="px-5 py-3.5 font-bold text-slate-800">Total / Overall</td>
              <td className="px-5 py-3.5 text-center text-slate-500 tabular-nums text-xs">—</td>
              <td className="px-5 py-3.5 text-center">
                <span className="font-black text-blue-700 text-lg tabular-nums">{totalObtained}</span>
                <span className="text-xs text-blue-400 ml-1">/ {totalMax}</span>
              </td>
              <td className="px-5 py-3.5 text-center">
                <span className={`font-black text-sm px-2.5 py-0.5 rounded-lg border ${GRADE_BADGE[marks[0]?.grade] ?? 'text-emerald-700 bg-emerald-100 border-emerald-200 font-bold'}`}>
                  {marks.length > 0 ? marks[0].grade : '—'}
                </span>
              </td>
              <td className="px-5 py-3.5 text-center">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${allPassed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                  {allPassed ? 'PASSED' : 'FAILED'}
                </span>
              </td>
              <td className="px-5 py-3.5">
                <div className="min-w-[120px]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-blue-700 tabular-nums">{overallPct.toFixed(1)}%</span>
                  </div>
                  <div className="h-2.5 bg-blue-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full transition-all duration-700" style={{ width: `${overallPct}%` }} />
                  </div>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}