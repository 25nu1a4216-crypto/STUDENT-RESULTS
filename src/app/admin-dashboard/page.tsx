'use client';
import React, { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import KPIBentoGrid from './components/KPIBentoGrid';
import SubjectAveragesChart from './components/SubjectAveragesChart';
import ScoreDistributionChart from './components/ScoreDistributionChart';
import ToppersList from './components/ToppersList';
import RecentActivity from './components/RecentActivity';
import { RefreshCw, Download } from 'lucide-react';
import { studentService, marksService, subjectService } from '@/lib/studentService';
import { exportAdminReportPDF } from '@/lib/pdfExport';
import { useAnimateOnMount } from '@/hooks/useAnimations';

function AnimatedProgressBar({ value, color = 'bg-blue-500', delay = 0 }: { value: number; color?: string; delay?: number }) {
  const visible = useAnimateOnMount(delay);
  return (
    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
      <div
        className={`h-full ${color} rounded-full transition-all duration-1000 ease-out`}
        style={{ width: visible ? `${value}%` : '0%' }}
      />
    </div>
  );
}

export default function AdminDashboardPage() {
  const [exporting, setExporting] = useState(false);
  const pageVisible = useAnimateOnMount(50);

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const [students, subjects] = await Promise.all([
        studentService?.getAll(),
        subjectService?.getAll(),
      ]);
      const allMarksArrays = await Promise.all(students?.map((s) => marksService?.getByStudent(s?.id)));
      const allMarks = allMarksArrays?.flat();
      await exportAdminReportPDF(students, allMarks, subjects);
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <AdminLayout>
      <div
        className="px-6 lg:px-8 xl:px-10 py-6 max-w-screen-2xl mx-auto space-y-6"
        style={{
          opacity: pageVisible ? 1 : 0,
          transform: pageVisible ? 'translateY(0)' : 'translateY(12px)',
          transition: 'opacity 0.4s ease-out, transform 0.4s ease-out',
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
            <p className="text-sm text-slate-500 mt-1">Academic Year 2024–25 · Term 2 · Last updated: Apr 3, 2026 at 7:55 PM</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-secondary text-xs gap-1.5">
              <RefreshCw size={14} />
              Refresh
            </button>
            <button
              onClick={handleExportPDF}
              disabled={exporting}
              className="btn-secondary text-xs gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Download size={14} />
              {exporting ? 'Exporting...' : 'Export PDF'}
            </button>
            <a href="/student-management" className="btn-primary text-xs">
              + Add Student
            </a>
          </div>
        </div>

        {/* Alert banner */}
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <span className="text-amber-600 text-lg">⚠️</span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-800">2 students have incomplete marks</p>
            <p className="text-xs text-amber-600">Amit Singh (STU-2024-007) and Ananya Iyer (STU-2024-010) are missing subject marks. Results cannot be generated until marks are complete.</p>
          </div>
          <a href="/marks-results-management" className="text-xs font-semibold text-amber-700 hover:underline shrink-0">Enter Marks →</a>
        </div>

        {/* KPI Grid */}
        <KPIBentoGrid />

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2">
            <SubjectAveragesChart />
          </div>
          <div>
            <ScoreDistributionChart />
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-5 2xl:grid-cols-5 gap-4">
          <div className="xl:col-span-3">
            <ToppersList />
          </div>
          <div className="xl:col-span-2">
            <RecentActivity />
          </div>
        </div>

        {/* Grade distribution summary */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Grade Distribution Overview</h3>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
            {[
              { grade: 'A+', count: 2, color: 'emerald', pct: 17 },
              { grade: 'A', count: 2, color: 'blue', pct: 17 },
              { grade: 'B+', count: 2, color: 'cyan', pct: 17 },
              { grade: 'B', count: 1, color: 'sky', pct: 8 },
              { grade: 'C', count: 1, color: 'amber', pct: 8 },
              { grade: 'D', count: 1, color: 'orange', pct: 8 },
              { grade: 'F', count: 1, color: 'red', pct: 8 },
            ]?.map((g, i) => (
              <div key={`grade-dist-${g?.grade}`} className={`rounded-xl p-3 text-center bg-${g?.color}-50 border border-${g?.color}-100`}>
                <p className={`text-2xl font-bold text-${g?.color}-700`}>{g?.count}</p>
                <p className={`text-xs font-semibold text-${g?.color}-600 mt-0.5`}>Grade {g?.grade}</p>
                <div className="mt-2">
                  <AnimatedProgressBar value={g.pct} color={`bg-${g.color}-400`} delay={300 + i * 80} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}