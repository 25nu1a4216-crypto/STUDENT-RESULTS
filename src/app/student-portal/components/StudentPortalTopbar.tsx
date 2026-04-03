'use client';
import React from 'react';
import Link from 'next/link';
import { LogOut, GraduationCap } from 'lucide-react';
import { StudentDB } from '@/lib/studentService';

interface Props {
  student: StudentDB | null;
}

export default function StudentPortalTopbar({ student }: Props) {
  const handleSignOut = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('loggedInStudent');
    }
  };

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-4 lg:px-8 gap-4 shrink-0 sticky top-0 z-20">
      <div className="flex items-center gap-2">
        <span className="font-semibold text-slate-800 text-sm">NSRIT RESULTS</span>
      </div>

      <div className="flex items-center gap-1.5 ml-4 text-xs text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
        <GraduationCap size={13} className="text-blue-500" />
        Student Portal
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-slate-700">{student?.name ?? 'Student'}</p>
          <p className="text-xs text-slate-400 font-mono">{student?.student_id ?? '—'}</p>
        </div>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
          {student?.avatar ?? 'ST'}
        </div>
        <Link href="/student-login" onClick={handleSignOut} className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-600 transition-colors px-2 py-1 rounded-lg hover:bg-red-50">
          <LogOut size={14} />
          <span className="hidden sm:inline">Sign out</span>
        </Link>
      </div>
    </header>
  );
}