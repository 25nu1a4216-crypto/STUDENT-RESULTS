'use client';
import React, { useState, useEffect } from 'react';
import StudentPortalTopbar from './components/StudentPortalTopbar';
import StudentProfileHeader from './components/StudentProfileHeader';
import SubjectMarksTable from './components/SubjectMarksTable';
import PerformanceRadarChart from './components/PerformanceRadarChart';
import GrievanceForm from './components/GrievanceForm';
import { Download, Printer } from 'lucide-react';
import { studentService, marksService, subjectService, StudentDB, MarksEntryDB, SubjectDB } from '@/lib/studentService';
import { exportStudentResultPDF } from '@/lib/pdfExport';

export default function StudentPortalPage() {
  const [student, setStudent] = useState<StudentDB | null>(null);
  const [marks, setMarks] = useState<MarksEntryDB[]>([]);
  const [subjects, setSubjects] = useState<SubjectDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      let studentInfo: StudentDB | null = null;

      // Get logged-in student from localStorage
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('loggedInStudent');
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            const allStudents = await studentService.getAll();
            studentInfo = allStudents.find((s) => s.id === parsed.id) ?? null;
          } catch {}
        }
      }

      // Fallback: show first student with marks
      if (!studentInfo) {
        const allStudents = await studentService.getAll();
        studentInfo = allStudents.find((s) => s.marks_status === 'Complete') ?? allStudents[0] ?? null;
      }

      if (studentInfo) {
        setStudent(studentInfo);
        const [studentMarks, allSubjects] = await Promise.all([
          marksService.getByStudent(studentInfo.id),
          subjectService.getAll(),
        ]);
        setMarks(studentMarks);
        setSubjects(allSubjects);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  const handleDownloadPDF = async () => {
    if (!student || marks.length === 0) return;
    setExporting(true);
    try {
      await exportStudentResultPDF(student, marks, subjects);
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setExporting(false);
    }
  };

  const totalObtained = marks.reduce((sum, m) => sum + m.marks_obtained, 0);
  const totalMax = marks.reduce((sum, m) => sum + m.max_marks, 0);
  const overallPct = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  const allPassed = marks.length > 0 && marks.every((m) => m.is_passed);
  const bestMark = marks.length > 0 ? marks.reduce((best, m) => m.marks_obtained > best.marks_obtained ? m : best, marks[0]) : null;
  const worstMark = marks.length > 0 ? marks.reduce((worst, m) => m.marks_obtained < worst.marks_obtained ? m : worst, marks[0]) : null;
  const bestSubject = bestMark ? subjects.find((s) => s.id === bestMark.subject_id) : null;
  const worstSubject = worstMark ? subjects.find((s) => s.id === worstMark.subject_id) : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin w-8 h-8 text-blue-600" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <p className="text-slate-500 text-sm">Loading your results...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <StudentPortalTopbar student={student} />
      <main className="flex-1 px-4 lg:px-8 xl:px-10 py-6 max-w-screen-2xl mx-auto w-full space-y-5">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">My Result Card</h1>
            <p className="text-sm text-slate-500 mt-0.5">Term 2 Examination · Academic Year 2024–25 · Springdale Public School</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPDF}
              disabled={exporting || marks.length === 0}
              className="btn-secondary text-xs gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Download size={13} />
              {exporting ? 'Exporting...' : 'Download PDF'}
            </button>
            <button className="btn-secondary text-xs gap-1.5">
              <Printer size={13} />
              Print
            </button>
          </div>
        </div>

        {/* Profile + result header */}
        <StudentProfileHeader student={student} totalObtained={totalObtained} totalMax={totalMax} overallPct={overallPct} />

        {/* Main content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 2xl:grid-cols-3 gap-5">
          {/* Marks table - spans 2 cols */}
          <div className="xl:col-span-2">
            <SubjectMarksTable marks={marks} subjects={subjects} />
          </div>

          {/* Right panel */}
          <div className="space-y-5">
            <PerformanceRadarChart marks={marks} subjects={subjects} />

            {/* Achievement card */}
            {student?.overall_percentage !== null && student?.overall_percentage !== undefined && (
              <div className="card p-5 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">{(student.overall_percentage ?? 0) >= 90 ? '🏆' : (student.overall_percentage ?? 0) >= 70 ? '🎖️' : '📊'}</span>
                  <div>
                    <p className="font-bold text-amber-800">{(student.overall_percentage ?? 0) >= 90 ? 'Excellent Performance' : (student.overall_percentage ?? 0) >= 70 ? 'Good Performance' : 'Result Summary'}</p>
                    <p className="text-xs text-amber-600">Academic Year 2024–25</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-amber-700">Your Score</span>
                    <span className="font-bold text-amber-900">{student.overall_percentage?.toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 bg-amber-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: `${student.overall_percentage ?? 0}%` }} />
                  </div>
                  <p className="text-[10px] text-amber-600">Grade: {student.overall_grade} · {allPassed ? 'All subjects passed' : 'Some subjects failed'}</p>
                </div>
              </div>
            )}

            {/* Subjects summary */}
            <div className="card p-5">
              <h3 className="font-semibold text-slate-700 text-sm mb-3">Result Summary</h3>
              <div className="space-y-2.5">
                {[
                  { label: 'Subjects Appeared', value: String(marks.length), color: 'text-slate-700' },
                  { label: 'Subjects Passed', value: String(marks.filter((m) => m.is_passed).length), color: 'text-emerald-600' },
                  { label: 'Subjects Failed', value: String(marks.filter((m) => !m.is_passed).length), color: 'text-red-500' },
                  { label: 'Best Subject', value: bestSubject ? `${bestSubject.name} (${bestMark?.marks_obtained})` : '—', color: 'text-blue-600' },
                  { label: 'Lowest Subject', value: worstSubject ? `${worstSubject.name} (${worstMark?.marks_obtained})` : '—', color: 'text-slate-500' },
                ]?.map((item) => (
                  <div key={`summary-${item?.label}`} className="flex items-center justify-between py-1 border-b border-slate-50 last:border-0">
                    <span className="text-xs text-slate-500">{item?.label}</span>
                    <span className={`text-xs font-semibold ${item?.color}`}>{item?.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Grievance Form */}
        {student && marks.length > 0 && (
          <GrievanceForm student={student} subjects={subjects} marks={marks} />
        )}

        {/* Footer note */}
        <div className="text-center py-4 border-t border-slate-200">
          <p className="text-xs text-slate-400">
            This is a computer-generated result card. For any discrepancies, contact the examination department at <span className="text-blue-500">exams@springdale.edu</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">Generated on: April 3, 2026 · Springdale Public School, Academic Year 2024–25</p>
        </div>
      </main>
    </div>
  );
}