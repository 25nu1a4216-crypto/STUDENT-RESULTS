'use client';
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Save, Calculator, ChevronDown } from 'lucide-react';
import { studentService, subjectService, marksService, computeGrade, StudentDB, SubjectDB, MarksEntryDB } from '@/lib/studentService';

interface MarksForm {
  [subjectId: string]: string;
}

const GRADE_COLOR: Record<string, string> = {
  'A+': 'text-emerald-700 bg-emerald-50',
  'A': 'text-blue-700 bg-blue-50',
  'B+': 'text-cyan-700 bg-cyan-50',
  'B': 'text-sky-700 bg-sky-50',
  'C': 'text-amber-700 bg-amber-50',
  'D': 'text-orange-700 bg-orange-50',
  'F': 'text-red-700 bg-red-50',
};

interface Props {
  onResultComputed: (result: {
    studentId: string;
    studentName: string;
    total: number;
    maxTotal: number;
    percentage: number;
    grade: string;
    passed: boolean;
    entries: any[];
  }) => void;
}

export default function MarksEntryPanel({ onResultComputed }: Props) {
  const [students, setStudents] = useState<StudentDB[]>([]);
  const [subjects, setSubjects] = useState<SubjectDB[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [existingMarks, setExistingMarks] = useState<MarksEntryDB[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savedRowIds, setSavedRowIds] = useState<Set<string>>(new Set());
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<MarksForm>();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [studs, subs] = await Promise.all([studentService.getAll(), subjectService.getAll()]);
      setStudents(studs);
      setSubjects(subs);
      if (studs.length > 0) setSelectedStudentId(studs[0].id);
      setLoading(false);
    };
    load();
  }, []);

  useEffect(() => {
    if (!selectedStudentId) return;
    marksService.getByStudent(selectedStudentId).then((marks) => {
      setExistingMarks(marks);
      // Pre-fill form with existing marks
      const defaults: Record<string, string> = {};
      marks.forEach((m) => { defaults[m.subject_id] = String(m.marks_obtained); });
      reset(defaults);
    });
  }, [selectedStudentId, reset]);

  const student = students.find((s) => s.id === selectedStudentId);
  const watchedValues = watch();

  const computeLive = () => {
    let total = 0;
    let maxTotal = 0;
    let allFilled = true;
    const entries: any[] = [];

    subjects.forEach((sub) => {
      const existing = existingMarks.find((m) => m.subject_id === sub.id);
      const raw = watchedValues[sub.id];
      const val = raw !== undefined && raw !== '' ? parseInt(raw) : (existing?.marks_obtained ?? null);

      if (val === null || isNaN(val as number)) { allFilled = false; return; }
      const marks = val as number;
      const pct = (marks / sub.max_marks) * 100;
      const grade = computeGrade(pct);
      total += marks;
      maxTotal += sub.max_marks;
      entries.push({
        student_id: selectedStudentId,
        subject_id: sub.id,
        marks_obtained: marks,
        max_marks: sub.max_marks,
        percentage: pct,
        grade,
        is_passed: marks >= sub.pass_marks,
      });
    });

    if (!allFilled || entries.length < subjects.length) return null;
    const pct = (total / maxTotal) * 100;
    return { total, maxTotal, percentage: pct, grade: computeGrade(pct), passed: entries.every((e) => e.is_passed), entries };
  };

  const liveResult = computeLive();

  const onSubmit = async (data: MarksForm) => {
    if (!liveResult || !student) {
      toast.warning('Please enter marks for all subjects before saving');
      return;
    }
    setIsSaving(true);
    const ok = await marksService.upsertMarks(liveResult.entries);
    if (ok) {
      // Update student overall grade and percentage
      const overallGrade = computeGrade(liveResult.percentage);
      await studentService.update(selectedStudentId, {
        overall_grade: overallGrade,
        overall_percentage: parseFloat(liveResult.percentage.toFixed(2)),
        marks_status: 'Complete',
      });
      onResultComputed({ studentId: selectedStudentId, studentName: student.name, ...liveResult });
      toast.success(`Marks saved and result generated for ${student.name}`);

      // Green pulse highlight on all subject rows
      const subjectIds = new Set(subjects.map((s) => s.id));
      setSavedRowIds(subjectIds);
      setTimeout(() => setSavedRowIds(new Set()), 1800);

      // Refresh existing marks
      const updatedMarks = await marksService.getByStudent(selectedStudentId);
      setExistingMarks(updatedMarks);
    } else {
      toast.error('Failed to save marks. Please try again.');
    }
    setIsSaving(false);
  };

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
    <div className="card p-5 space-y-5">
      <div>
        <h3 className="font-semibold text-slate-800">Enter / Update Marks</h3>
        <p className="text-xs text-slate-400 mt-0.5">Select a student and enter subject-wise marks. Grade is computed automatically.</p>
      </div>

      {/* Student selector */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Select Student</label>
        <div className="relative">
          <select
            className="input-field appearance-none pr-8"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
          >
            {students.map((s) => (
              <option key={`sel-${s.id}`} value={s.id}>{s.student_id} — {s.name} (Class {s.class}{s.section})</option>
            ))}
          </select>
          <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {student && (
        <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-sm font-bold">{student.avatar}</div>
          <div>
            <p className="text-sm font-semibold text-slate-800">{student.name}</p>
            <p className="text-xs text-slate-400">{student.student_id} · Class {student.class} Section {student.section}</p>
          </div>
          <span className={`ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full ${student.marks_status === 'Complete' ? 'bg-emerald-100 text-emerald-700' : student.marks_status === 'Partial' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
            {student.marks_status}
          </span>
        </div>
      )}

      {/* Marks form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Subject</th>
                <th className="px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Max</th>
                <th className="px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Pass</th>
                <th className="px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Marks Obtained</th>
                <th className="px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subjects.map((sub) => {
                const existing = existingMarks.find((m) => m.subject_id === sub.id);
                const rawVal = watchedValues[sub.id];
                const currentVal = rawVal !== undefined && rawVal !== '' ? parseInt(rawVal) : (existing?.marks_obtained ?? null);
                const pct = currentVal !== null && !isNaN(currentVal) ? (currentVal / sub.max_marks) * 100 : null;
                const grade = pct !== null ? computeGrade(pct) : null;
                const isPassed = currentVal !== null ? currentVal >= sub.pass_marks : null;
                const isPulsing = savedRowIds.has(sub.id);

                return (
                  <tr
                    key={`marks-row-${sub.id}`}
                    className="hover:bg-slate-50 transition-colors"
                    style={isPulsing ? { animation: 'greenPulse 1.5s ease-out' } : {}}
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-700">{sub.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{sub.code}</p>
                    </td>
                    <td className="px-4 py-3 text-center text-slate-500 tabular-nums">{sub.max_marks}</td>
                    <td className="px-4 py-3 text-center text-slate-500 tabular-nums">{sub.pass_marks}</td>
                    <td className="px-4 py-3 text-center">
                      <input
                        type="number"
                        min={0}
                        max={sub.max_marks}
                        placeholder={existing ? String(existing.marks_obtained) : '—'}
                        className={`w-20 text-center input-field py-1.5 tabular-nums ${errors[sub.id] ? 'border-red-400' : ''} ${isPassed === false ? 'border-red-300 bg-red-50' : isPassed === true ? 'border-emerald-300 bg-emerald-50' : ''}`}
                        {...register(sub.id, {
                          min: { value: 0, message: 'Min 0' },
                          max: { value: sub.max_marks, message: `Max ${sub.max_marks}` },
                        })}
                      />
                      {errors[sub.id] && <p className="text-[10px] text-red-500 mt-0.5">{errors[sub.id]?.message}</p>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {grade ? (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${GRADE_COLOR[grade]}`}>{grade}</span>
                      ) : existing ? (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${GRADE_COLOR[existing.grade]}`}>{existing.grade}</span>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Live result preview */}
        {liveResult && (
          <div className={`rounded-xl border px-4 py-3 flex items-center gap-4 ${liveResult.passed ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
            <Calculator size={18} className={liveResult.passed ? 'text-emerald-600' : 'text-red-600'} />
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-700">Live Result Preview</p>
              <p className="text-xs text-slate-500">Total: {liveResult.total}/{liveResult.maxTotal} · {liveResult.percentage.toFixed(2)}%</p>
            </div>
            <span className={`text-sm font-bold px-3 py-1 rounded-full ${GRADE_COLOR[liveResult.grade]}`}>{liveResult.grade}</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${liveResult.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
              {liveResult.passed ? 'PASS' : 'FAIL'}
            </span>
          </div>
        )}

        <button type="submit" disabled={isSaving} className="btn-primary w-full justify-center py-2.5">
          {isSaving ? (
            <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg> Saving Marks...</>
          ) : (
            <><Save size={15} />Save Marks &amp; Generate Result</>
          )}
        </button>
      </form>

      <style jsx>{`
        @keyframes greenPulse {
          0% { background-color: transparent; }
          20% { background-color: rgba(16, 185, 129, 0.2); }
          60% { background-color: rgba(16, 185, 129, 0.1); }
          100% { background-color: transparent; }
        }
      `}</style>
    </div>
  );
}