import React from 'react';
import AdminLayout from '@/components/AdminLayout';
import MarksResultsClient from './components/MarksResultsClient';
import { BookOpen } from 'lucide-react';

export default function MarksResultsManagementPage() {
  return (
    <AdminLayout>
      <div className="px-6 lg:px-8 xl:px-10 py-6 max-w-screen-2xl mx-auto space-y-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 rounded-xl">
              <BookOpen size={22} className="text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Marks &amp; Results Management</h1>
              <p className="text-sm text-slate-500 mt-0.5">Enter subject-wise marks, auto-compute grades, and view all student results</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1.5 rounded-lg">Pass Mark: 33/100 per subject</span>
          </div>
        </div>

        {/* Grade legend */}
        <div className="card px-4 py-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Grade Scale:</p>
            {[
              { grade: 'A+', range: '90–100%', color: 'text-emerald-700' },
              { grade: 'A', range: '80–89%', color: 'text-blue-700' },
              { grade: 'B+', range: '70–79%', color: 'text-cyan-700' },
              { grade: 'B', range: '60–69%', color: 'text-sky-700' },
              { grade: 'C', range: '50–59%', color: 'text-amber-700' },
              { grade: 'D', range: '33–49%', color: 'text-orange-700' },
              { grade: 'F', range: '0–32%', color: 'text-red-700' },
            ]?.map((g) => (
              <div key={`legend-${g?.grade}`} className="flex items-center gap-1.5">
                <span className={`font-bold text-sm ${g?.color}`}>{g?.grade}</span>
                <span className="text-xs text-slate-400">{g?.range}</span>
              </div>
            ))}
          </div>
        </div>

        <MarksResultsClient />
      </div>
    </AdminLayout>
  );
}