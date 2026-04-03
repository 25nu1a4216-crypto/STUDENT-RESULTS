'use client';
import React, { useState } from 'react';
import { MessageSquare, Send, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { grievanceService, StudentDB, MarksEntryDB, SubjectDB } from '@/lib/studentService';

interface Props {
  student: StudentDB;
  subjects: SubjectDB[];
  marks: MarksEntryDB[];
}

export default function GrievanceForm({ student, subjects, marks }: Props) {
  const [selectedSubject, setSelectedSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject || !message.trim()) {
      toast.error('Please select a subject and enter your complaint message');
      return;
    }
    setSubmitting(true);
    const subjectName = subjects.find((s) => s.id === selectedSubject)?.name ?? selectedSubject;
    const result = await grievanceService.create({
      student_id: student.id,
      student_name: student.name,
      student_code: student.student_id,
      subject: subjectName,
      message: message.trim(),
      status: 'Pending',
      admin_reply: null,
    });
    if (result) {
      toast.success('Grievance submitted successfully! Admin will review your complaint.');
      setSubmitted(true);
      setSelectedSubject('');
      setMessage('');
    } else {
      toast.error('Failed to submit grievance. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2.5 bg-orange-50 rounded-xl">
          <MessageSquare size={20} className="text-orange-600" />
        </div>
        <div>
          <h2 className="font-semibold text-slate-800">Raise a Grievance</h2>
          <p className="text-xs text-slate-400 mt-0.5">If you believe there is an error in your marks, submit a complaint for re-verification</p>
        </div>
      </div>

      {submitted ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
            <CheckCircle size={24} className="text-emerald-600" />
          </div>
          <p className="font-semibold text-slate-800">Grievance Submitted!</p>
          <p className="text-sm text-slate-500">Your complaint has been sent to the admin for review. You will be notified once it is resolved.</p>
          <button
            onClick={() => setSubmitted(false)}
            className="btn-secondary text-sm mt-2"
          >
            Submit Another Grievance
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Student</label>
              <div className="input-field bg-slate-50 text-slate-600 cursor-not-allowed">
                {student.name} ({student.student_id})
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Subject <span className="text-red-500">*</span></label>
              <select
                className="input-field"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                required
              >
                <option value="">Select subject...</option>
                {subjects.map((sub) => {
                  const mark = marks.find((m) => m.subject_id === sub.id);
                  return (
                    <option key={sub.id} value={sub.id}>
                      {sub.name} {mark ? `(Marks: ${mark.marks_obtained})` : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Complaint / Grievance <span className="text-red-500">*</span></label>
            <textarea
              className="input-field resize-none"
              rows={4}
              placeholder="Describe the issue with your marks. E.g., 'I believe my answer to Question 5 was correct and deserves full marks. Please re-verify...'"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <p className="text-xs text-slate-400 mt-1">{message.length}/500 characters</p>
          </div>

          <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <span className="text-amber-600 text-lg">⚠️</span>
            <p className="text-xs text-amber-700">Grievances are reviewed by the admin. Please provide specific details about the discrepancy for faster resolution.</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary gap-2"
          >
            {submitting ? (
              <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg> Submitting...</>
            ) : (
              <><Send size={15} /> Submit Grievance</>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
