'use client';
import React from 'react';
import { Award, CheckCircle, XCircle, BookOpen } from 'lucide-react';
import { SUBJECTS } from '@/lib/mockData';
import { MarksEntry } from '@/lib/mockData';

interface ResultData {
  studentId: string;
  studentName: string;
  total: number;
  maxTotal: number;
  percentage: number;
  grade: string;
  passed: boolean;
  entries: MarksEntry[];
}

interface Props {
  result: ResultData | null;
}

const GRADE_COLOR: Record<string, string> = {
  'A+': 'text-emerald-700 bg-emerald-100 border-emerald-200',
  'A': 'text-blue-700 bg-blue-100 border-blue-200',
  'B+': 'text-cyan-700 bg-cyan-100 border-cyan-200',
  'B': 'text-sky-700 bg-sky-100 border-sky-200',
  'C': 'text-amber-700 bg-amber-100 border-amber-200',
  'D': 'text-orange-700 bg-orange-100 border-orange-200',
  'F': 'text-red-700 bg-red-100 border-red-200',
};

export default function ResultSummaryPanel({ result }: Props) {
  if (!result) {
    return (
      <div className="card p-5 flex flex-col items-center justify-center text-center min-h-[400px] gap-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
          <Award size={28} className="text-slate-300" />
        </div>
        <div>
          <p className="font-semibold text-slate-600">No Result Generated Yet</p>
          <p className="text-xs text-slate-400 mt-1 max-w-[200px]">Select a student, enter marks for all subjects, and click Save to generate their result.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-800">Result Summary</h3>
          <p className="text-xs text-slate-400 mt-0.5">Generated result for selected student</p>
        </div>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${result.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
          {result.passed ? '✓ PASSED' : '✗ FAILED'}
        </span>
      </div>

      {/* Student header */}
      <div className={`rounded-xl p-4 ${result.passed ? 'bg-emerald-50 border border-emerald-100' : 'bg-red-50 border border-red-100'}`}>
        <p className="font-bold text-slate-800 text-lg">{result.studentName}</p>
        <div className="flex items-center gap-4 mt-2">
          <div>
            <p className="text-[10px] font-semibold text-slate-400 uppercase">Total Marks</p>
            <p className="text-xl font-bold text-slate-800 tabular-nums">{result.total}<span className="text-sm font-normal text-slate-400">/{result.maxTotal}</span></p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-slate-400 uppercase">Percentage</p>
            <p className="text-xl font-bold text-slate-800 tabular-nums">{result.percentage.toFixed(2)}%</p>
          </div>
          <div className="ml-auto">
            <p className="text-[10px] font-semibold text-slate-400 uppercase mb-1">Final Grade</p>
            <span className={`text-3xl font-black px-4 py-1.5 rounded-xl border-2 ${GRADE_COLOR[result.grade]}`}>{result.grade}</span>
          </div>
        </div>
      </div>

      {/* Subject breakdown */}
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Subject-wise Breakdown</p>
        <div className="space-y-2">
          {result.entries.map((entry) => {
            const subject = SUBJECTS.find((s) => s.id === entry.subjectId);
            return (
              <div key={`result-entry-${entry.id}`} className="flex items-center gap-3">
                {entry.isPassed ? <CheckCircle size={14} className="text-emerald-500 shrink-0" /> : <XCircle size={14} className="text-red-500 shrink-0" />}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-medium text-slate-700">{subject?.name ?? 'Subject'}</span>
                    <span className="text-xs text-slate-500 tabular-nums">{entry.marksObtained}/{entry.maxMarks}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${entry.isPassed ? 'bg-emerald-500' : 'bg-red-500'}`}
                      style={{ width: `${entry.percentage}%` }}
                    />
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${GRADE_COLOR[entry.grade]}`}>{entry.grade}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Print/export */}
      <button className="btn-secondary w-full justify-center text-xs gap-1.5">
        <BookOpen size={13} />
        Print Grade Card
      </button>
    </div>
  );
}