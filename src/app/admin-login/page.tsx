'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, GraduationCap, Copy, Check, Shield, BookOpen, Users } from 'lucide-react';
import { useTypewriter, useAnimateOnMount } from '@/hooks/useAnimations';

interface LoginForm {
  email: string;
  password: string;
  remember: boolean;
}

const DEMO_CREDENTIAL = { email: 'admin@springdale.edu', password: 'Admin@2024' };

export default function AdminLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<LoginForm>();

  // Typewriter on heading
  const { displayed: typewriterText, done: typewriterDone } = useTypewriter('NSRIT RESULTS', 90, 400);

  // Fade+slide-up for card
  const cardVisible = useAnimateOnMount(200);

  // Feature items stagger
  const features = [
    { icon: Users, label: 'Student Management', desc: 'Add, edit, and manage all enrolled students' },
    { icon: BookOpen, label: 'Marks Entry', desc: 'Enter subject-wise marks with auto grade computation' },
    { icon: GraduationCap, label: 'Result Generation', desc: 'Instant totals, percentages, and grade cards' },
  ];

  const handleCopy = (field: 'email' | 'password') => {
    navigator.clipboard.writeText(DEMO_CREDENTIAL[field]);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    if (data.email === DEMO_CREDENTIAL.email && data.password === DEMO_CREDENTIAL.password) {
      toast.success('Welcome back, Admin!');
      router.push('/admin-dashboard');
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      toast.error('Invalid credentials — use the demo account below to sign in');
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left brand panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] xl:w-[560px] p-10 text-white shrink-0"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 40%, #1d4ed8 100%)' }}
      >
        <div className="flex items-center gap-3">
          <div>
            <span className="font-black text-2xl tracking-tight text-white">
              {typewriterText}
              {!typewriterDone && <span className="animate-pulse">|</span>}
            </span>
            <div
              className="h-1 mt-1 rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 transition-all duration-700"
              style={{ width: typewriterDone ? '4rem' : `${(typewriterText.length / 'NSRIT RESULTS'.length) * 4}rem` }}
            />
          </div>
        </div>

        <div className="space-y-6">
          <div
            className="transition-all duration-700"
            style={{ opacity: cardVisible ? 1 : 0, transform: cardVisible ? 'translateY(0)' : 'translateY(20px)' }}
          >
            <h1 className="text-4xl font-bold leading-tight">Academic Result Management</h1>
            <p className="mt-3 text-blue-200 text-lg">Track marks, generate results, and monitor student performance — all in one place.</p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {features.map((f, i) => (
              <div
                key={`feature-${f.label}`}
                className="flex items-start gap-3 bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10"
                style={{
                  opacity: cardVisible ? 1 : 0,
                  transform: cardVisible ? 'translateY(0)' : 'translateY(20px)',
                  transition: `opacity 0.5s ease-out ${200 + i * 120}ms, transform 0.5s ease-out ${200 + i * 120}ms`,
                }}
              >
                <div className="p-2 bg-white/20 rounded-lg shrink-0">
                  <f.icon size={18} />
                </div>
                <div>
                  <p className="font-semibold text-sm">{f.label}</p>
                  <p className="text-blue-200 text-xs mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-blue-300 text-sm">Springdale Public School · Academic Year 2024–25</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gradient-to-br from-slate-50 via-blue-50/40 to-cyan-50/30">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-72 h-72 bg-blue-100 rounded-full opacity-30 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-cyan-100 rounded-full opacity-30 blur-3xl" />
        </div>

        <div
          className="relative w-full max-w-md space-y-6 transition-all duration-600"
          style={{
            opacity: cardVisible ? 1 : 0,
            transform: cardVisible ? 'translateY(0)' : 'translateY(32px)',
            transition: 'opacity 0.6s ease-out 100ms, transform 0.6s ease-out 100ms',
          }}
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex flex-col items-center gap-1 justify-center mb-2">
            <span className="font-black text-2xl text-slate-800 tracking-tight">
              {typewriterText}
              {!typewriterDone && <span className="animate-pulse">|</span>}
            </span>
            <div
              className="h-1 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-700"
              style={{ width: typewriterDone ? '5rem' : `${(typewriterText.length / 'NSRIT RESULTS'.length) * 5}rem` }}
            />
          </div>

          {/* NSRIT College Logo */}
          <div className="flex justify-center">
            <img
              src="/assets/images/image-1775250034906.png"
              alt="NSRIT College Logo"
              className="h-24 w-auto object-contain"
            />
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield size={18} className="text-blue-600" />
              <span className="text-xs font-semibold uppercase tracking-widest text-blue-600">Admin Portal</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Sign in to your account</h2>
            <p className="text-slate-500 text-sm mt-1">Enter your credentials to access the admin dashboard.</p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className={`space-y-4 ${shake ? 'animate-shake' : ''}`}
            style={shake ? { animation: 'shake 0.5s ease-in-out' } : {}}
          >
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email address</label>
              <input
                type="email"
                className={`input-field ${errors.email ? 'border-red-400 focus:border-red-400 focus:ring-red-500/20' : ''}`}
                placeholder="admin@school.edu"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
                })}
              />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`input-field pr-10 ${errors.password ? 'border-red-400 focus:border-red-400 focus:ring-red-500/20' : ''}`}
                  placeholder="••••••••"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' },
                  })}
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

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-blue-600 accent-blue-600" {...register('remember')} />
                <span className="text-sm text-slate-600">Remember me</span>
              </label>
              <button type="button" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                Forgot password?
              </button>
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
              ) : 'Sign in to Dashboard'}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-blue-600" />
              <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Demo Admin Credentials</p>
            </div>
            <div className="space-y-2">
              {(['email', 'password'] as const).map((field) => (
                <div key={`cred-${field}`} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-blue-100">
                  <div>
                    <p className="text-[10px] font-medium text-slate-400 uppercase">{field}</p>
                    <p className="text-sm font-mono text-slate-700">{DEMO_CREDENTIAL[field]}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleCopy(field);
                      setValue(field, DEMO_CREDENTIAL[field]);
                    }}
                    className="p-1.5 rounded-md text-blue-500 hover:bg-blue-100 transition-colors"
                  >
                    {copiedField === field ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  </button>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-blue-600">Click the copy icon to autofill the field.</p>
          </div>

          <p className="text-center text-sm text-slate-500">
            Are you a student?{' '}
            <a href="/student-login" className="text-blue-600 font-medium hover:underline">Sign in to Student Portal →</a>
          </p>
        </div>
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
      `}</style>
    </div>
  );
}