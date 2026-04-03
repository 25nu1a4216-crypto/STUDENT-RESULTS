'use client';
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, GraduationCap, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { studentService, StudentDB } from '@/lib/studentService';
import { useTypewriter, useAnimateOnMount } from '@/hooks/useAnimations';

interface StudentLoginForm {
  studentId: string;
  password: string;
}

export default function StudentLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [students, setStudents] = useState<StudentDB[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [showAllCredentials, setShowAllCredentials] = useState(false);
  const [shake, setShake] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<StudentLoginForm>();

  // Typewriter on heading
  const { displayed: typewriterText, done: typewriterDone } = useTypewriter('NSRIT RESULTS', 90, 300);

  // Fade+slide-up for form card
  const cardVisible = useAnimateOnMount(150);
  const demoVisible = useAnimateOnMount(350);

  useEffect(() => {
    studentService.getAll().then((data) => {
      setStudents(data);
      setLoadingStudents(false);
    });
  }, []);

  const onSubmit = async (data: StudentLoginForm) => {
    setIsLoading(true);
    const student = students.find(
      (s) => s.student_id === data.studentId && s.password === data.password
    );
    if (student) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('loggedInStudent', JSON.stringify({ id: student.id, studentId: student.student_id, name: student.name, avatar: student.avatar }));
      }
      toast.success(`Welcome, ${student.name}!`);
      router.push('/student-portal');
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      toast.error('Invalid credentials — use the demo accounts below to sign in');
    }
    setIsLoading(false);
  };

  const displayedStudents = showAllCredentials ? students : students.slice(0, 3);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 35%, #1d4ed8 70%, #0ea5e9 100%)' }}>
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full opacity-10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-500 rounded-full opacity-10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600 rounded-full opacity-5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md space-y-5">
        {/* Header */}
        <div
          className="text-center space-y-3"
          style={{
            opacity: cardVisible ? 1 : 0,
            transform: cardVisible ? 'translateY(0)' : 'translateY(-20px)',
            transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
          }}
        >
          <div className="flex justify-center">
            <img
              src="/assets/images/image-1775250034906.png"
              alt="NSRIT College Logo"
              className="h-24 w-auto object-contain drop-shadow-lg"
            />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              {typewriterText}
              {!typewriterDone && <span className="animate-pulse">|</span>}
            </h1>
            <div className="flex justify-center mt-1.5 mb-3">
              <div
                className="h-1 rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 transition-all duration-700"
                style={{ width: typewriterDone ? '6rem' : `${(typewriterText.length / 'NSRIT RESULTS'.length) * 6}rem` }}
              />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white/90 text-xs font-semibold mb-2 backdrop-blur-sm border border-white/20">
              <GraduationCap size={12} />
              Student Portal
            </div>
            <h2 className="text-xl font-bold text-white">Access Your Results</h2>
            <p className="text-blue-200 text-sm mt-1">Sign in with your Student ID to view marks and grades.</p>
          </div>
        </div>

        {/* Form card */}
        <div
          className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-white/20"
          style={{
            opacity: cardVisible ? 1 : 0,
            transform: cardVisible ? 'translateY(0)' : 'translateY(32px)',
            transition: 'opacity 0.6s ease-out 100ms, transform 0.6s ease-out 100ms',
          }}
        >
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            style={shake ? { animation: 'shake 0.5s ease-in-out' } : {}}
          >
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Student ID</label>
              <p className="text-xs text-slate-400 mb-1.5">Format: STU-YYYY-XXX (e.g. STU-2024-001)</p>
              <input
                type="text"
                className={`input-field font-mono ${errors.studentId ? 'border-red-400' : ''}`}
                placeholder="STU-2024-001"
                {...register('studentId', {
                  required: 'Student ID is required',
                  pattern: { value: /^STU-\d{4}-\d{3}$/, message: 'Format must be STU-YYYY-XXX' },
                })}
              />
              {errors.studentId && <p className="mt-1 text-xs text-red-500">{errors.studentId.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`input-field pr-10 ${errors.password ? 'border-red-400' : ''}`}
                  placeholder="••••••••"
                  {...register('password', { required: 'Password is required' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full justify-center py-2.5"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Signing in...
                </>
              ) : 'View My Results'}
            </button>
          </form>
        </div>

        {/* Demo accounts */}
        <div
          className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-white/20"
          style={{
            opacity: demoVisible ? 1 : 0,
            transform: demoVisible ? 'translateY(0)' : 'translateY(24px)',
            transition: 'opacity 0.5s ease-out, transform 0.5s ease-out',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BookOpen size={14} className="text-blue-600" />
              <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Demo Student Accounts</p>
            </div>
            {students.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAllCredentials(!showAllCredentials)}
                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                {showAllCredentials ? (
                  <><ChevronUp size={12} /> Show less</>
                ) : (
                  <><ChevronDown size={12} /> Show all {students.length}</>
                )}
              </button>
            )}
          </div>

          {loadingStudents ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-8 rounded-lg"
                  style={{
                    background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 1.5s infinite',
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="grid grid-cols-4 gap-2 text-[10px] font-semibold text-slate-400 uppercase px-2 mb-1">
                <span>Name</span>
                <span>Student ID</span>
                <span>Password</span>
                <span>Action</span>
              </div>
              {displayedStudents.map((s, i) => (
                <div
                  key={`demo-${s.student_id}`}
                  className="grid grid-cols-4 gap-2 items-center px-2 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                  style={{
                    opacity: demoVisible ? 1 : 0,
                    transform: demoVisible ? 'translateX(0)' : 'translateX(-16px)',
                    transition: `opacity 0.4s ease-out ${i * 60}ms, transform 0.4s ease-out ${i * 60}ms`,
                  }}
                >
                  <span className="text-xs text-slate-600 leading-tight truncate">{s.name}</span>
                  <span className="text-xs font-mono text-slate-700">{s.student_id}</span>
                  <span className="text-xs font-mono text-slate-500">{s.password}</span>
                  <button
                    type="button"
                    onClick={() => { setValue('studentId', s.student_id); setValue('password', s.password); }}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium text-left"
                  >
                    Use →
                  </button>
                </div>
              ))}
              {!showAllCredentials && students.length > 3 && (
                <p className="text-center text-[10px] text-slate-400 pt-1">
                  +{students.length - 3} more accounts available
                </p>
              )}
            </div>
          )}
        </div>

        <p className="text-center text-sm text-blue-200">
          Are you an admin?{' '}
          <a href="/admin-login" className="text-white font-medium hover:underline">Admin Login →</a>
        </p>
      </div>

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          15% { transform: translateX(-8px); }
          30% { transform: translateX(8px); }
          45% { transform: translateX(-6px); }
          60% { transform: translateX(6px); }
          75% { transform: translateX(-4px); }
          90% { transform: translateX(4px); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  );
}