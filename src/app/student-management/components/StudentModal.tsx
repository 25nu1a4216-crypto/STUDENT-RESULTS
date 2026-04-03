'use client';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, User } from 'lucide-react';
import { StudentDB } from '@/lib/studentService';

interface StudentFormData {
  name: string;
  class: string;
  section: string;
  gender: 'Male' | 'Female';
  email: string;
  phone: string;
}

interface Props {
  student: StudentDB | null;
  onClose: () => void;
  onSave: (data: Partial<StudentDB>) => void;
}

export default function StudentModal({ student, onClose, onSave }: Props) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<StudentFormData>();

  useEffect(() => {
    if (student) {
      reset({ name: student.name, class: student.class, section: student.section, gender: student.gender as 'Male' | 'Female', email: student.email, phone: student.phone });
    } else {
      reset({ name: '', class: '11', section: 'A', gender: 'Male', email: '', phone: '' });
    }
  }, [student, reset]);

  const onSubmit = async (data: StudentFormData) => {
    onSave(data);
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-xl">
              <User size={18} className="text-blue-600" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">{student ? 'Edit Student Record' : 'Add New Student'}</h2>
              <p className="text-xs text-slate-400">{student ? `Editing: ${student.student_id}` : 'Fill in all required fields'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name <span className="text-red-500">*</span></label>
            <input className={`input-field ${errors.name ? 'border-red-400' : ''}`} placeholder="e.g. Arjun Sharma" {...register('name', { required: 'Full name is required', minLength: { value: 2, message: 'Name must be at least 2 characters' } })} />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Class <span className="text-red-500">*</span></label>
              <select className="input-field" {...register('class', { required: true })}>
                <option value="9">Class 9</option>
                <option value="10">Class 10</option>
                <option value="11">Class 11</option>
                <option value="12">Class 12</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Section <span className="text-red-500">*</span></label>
              <select className="input-field" {...register('section', { required: true })}>
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Gender <span className="text-red-500">*</span></label>
            <div className="flex gap-4">
              {['Male', 'Female'].map((g) => (
                <label key={`gender-${g}`} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" value={g} className="accent-blue-600" {...register('gender', { required: true })} />
                  <span className="text-sm text-slate-700">{g}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address <span className="text-red-500">*</span></label>
            <input type="email" className={`input-field ${errors.email ? 'border-red-400' : ''}`} placeholder="student@school.edu" {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' } })} />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number <span className="text-red-500">*</span></label>
            <input type="tel" className={`input-field ${errors.phone ? 'border-red-400' : ''}`} placeholder="9876543210" {...register('phone', { required: 'Phone is required', pattern: { value: /^\d{10}$/, message: 'Enter a valid 10-digit number' } })} />
            {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>}
          </div>

          <p className="text-xs text-slate-400"><span className="text-red-500">*</span> Required fields</p>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center">
              {isSubmitting ? (
                <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg> Saving...</>
              ) : student ? 'Update Student' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}