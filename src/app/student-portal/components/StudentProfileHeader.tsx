import React from 'react';
import { GraduationCap, Mail, Phone, Calendar } from 'lucide-react';
import { StudentDB } from '@/lib/studentService';

const GRADE_COLOR: Record<string, string> = {
  'A+': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'A': 'bg-blue-100 text-blue-700 border-blue-200',
  'B+': 'bg-cyan-100 text-cyan-700 border-cyan-200',
  'B': 'bg-sky-100 text-sky-700 border-sky-200',
  'C': 'bg-amber-100 text-amber-700 border-amber-200',
  'D': 'bg-orange-100 text-orange-700 border-orange-200',
  'F': 'bg-red-100 text-red-700 border-red-200',
};

interface Props {
  student: StudentDB | null;
  totalObtained: number;
  totalMax: number;
  overallPct: number;
}

export default function StudentProfileHeader({ student, totalObtained, totalMax, overallPct }: Props) {
  if (!student) return null;
  const isPassed = student.overall_grade && student.overall_grade !== 'F';

  return (
    <div className="card p-6">
      <div className="flex flex-col sm:flex-row items-start gap-5">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            {student.avatar}
          </div>
          {isPassed && (
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-white">
              <span className="text-white text-[10px]">✓</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{student.name}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-1.5">
                <span className="font-mono text-sm text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{student.student_id}</span>
                <span className="text-sm text-slate-500">Class {student.class} · Section {student.section}</span>
                {student.overall_grade && (
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${isPassed ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                    {isPassed ? '✓ Passed' : '✗ Failed'}
                  </span>
                )}
              </div>
            </div>

            {student.overall_grade && (
              <div className="text-center">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">Final Grade</p>
                <span className={`text-4xl font-black px-5 py-2 rounded-2xl border-2 ${GRADE_COLOR[student.overall_grade] ?? 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                  {student.overall_grade}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
            <div className="flex items-center gap-2">
              <Mail size={14} className="text-slate-400 shrink-0" />
              <span className="text-xs text-slate-500 truncate">{student.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={14} className="text-slate-400 shrink-0" />
              <span className="text-xs text-slate-500 font-mono">{student.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-slate-400 shrink-0" />
              <span className="text-xs text-slate-500">Enrolled: {student.enrollment_date}</span>
            </div>
            <div className="flex items-center gap-2">
              <GraduationCap size={14} className="text-slate-400 shrink-0" />
              <span className="text-xs text-slate-500">Academic Year 2024–25</span>
            </div>
          </div>
        </div>
      </div>

      {/* Result summary strip */}
      {totalMax > 0 && (
        <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-slate-100">
          <div className="text-center">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Total Marks</p>
            <p className="text-2xl font-bold text-slate-800 tabular-nums mt-1">
              {totalObtained}<span className="text-sm font-normal text-slate-400">/{totalMax}</span>
            </p>
          </div>
          <div className="text-center border-x border-slate-100">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Overall %</p>
            <p className="text-2xl font-bold text-slate-800 tabular-nums mt-1">{overallPct.toFixed(2)}%</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Grade</p>
            <p className="text-2xl font-bold text-slate-800 tabular-nums mt-1">{student.overall_grade ?? '—'}</p>
          </div>
        </div>
      )}
    </div>
  );
}