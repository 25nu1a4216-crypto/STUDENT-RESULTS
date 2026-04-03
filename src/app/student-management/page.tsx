'use client';
import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import StudentTable from './components/StudentTable';
import { Users } from 'lucide-react';
import { studentService } from '@/lib/studentService';

export default function StudentManagementPage() {
  const [stats, setStats] = useState({ total: 0, complete: 0, pending: 0, failed: 0 });

  useEffect(() => {
    studentService?.getAll()?.then((students) => {
      setStats({
        total: students?.length,
        complete: students?.filter((s) => s?.marks_status === 'Complete')?.length,
        pending: students?.filter((s) => s?.marks_status === 'Pending' || s?.marks_status === 'Partial')?.length,
        failed: students?.filter((s) => s?.overall_grade === 'F')?.length,
      });
    });
  }, []);

  return (
    <AdminLayout>
      <div className="px-6 lg:px-8 xl:px-10 py-6 max-w-screen-2xl mx-auto space-y-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 rounded-xl">
              <Users size={22} className="text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Student Management</h1>
              <p className="text-sm text-slate-500 mt-0.5">Add, edit, and manage all enrolled students · Academic Year 2024–25</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 bg-emerald-500 rounded-full" />
            <span>{stats?.total} active students</span>
          </div>
        </div>

        {/* Stats summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Students', value: String(stats?.total), color: 'blue' },
            { label: 'Results Complete', value: String(stats?.complete), color: 'emerald' },
            { label: 'Marks Pending', value: String(stats?.pending), color: 'amber' },
            { label: 'Failed Students', value: String(stats?.failed), color: 'red' },
          ]?.map((s) => (
            <div key={`stat-${s?.label}`} className={`card px-4 py-3 border-l-4 border-${s?.color}-400`}>
              <p className={`text-xl font-bold text-${s?.color}-600 tabular-nums`}>{s?.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s?.label}</p>
            </div>
          ))}
        </div>

        <StudentTable />
      </div>
    </AdminLayout>
  );
}