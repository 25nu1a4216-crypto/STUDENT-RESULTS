'use client';
import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface StudentLike {
  name: string;
  student_id?: string;
  studentId?: string;
}

interface Props {
  student: StudentLike;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteConfirmModal({ student, onClose, onConfirm }: Props) {
  const sid = student.student_id ?? student.studentId ?? '';
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-50 rounded-xl">
              <AlertTriangle size={18} className="text-red-600" />
            </div>
            <h2 className="font-semibold text-slate-800">Remove Student</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 transition-colors"><X size={18} /></button>
        </div>

        <div className="px-6 py-5">
          <p className="text-slate-600 text-sm">
            You are about to permanently remove <span className="font-semibold text-slate-800">{student.name}</span> ({sid}) from the system. This will also delete all their marks and results.
          </p>
          <div className="mt-4 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
            <p className="text-xs text-red-600 font-medium">⚠️ This action cannot be undone. All associated marks data will be permanently deleted.</p>
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={onConfirm} className="btn-danger flex-1 justify-center">Delete Student</button>
          </div>
        </div>
      </div>
    </div>
  );
}