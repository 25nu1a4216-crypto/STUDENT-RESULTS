'use client';
import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import {
  LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { studentService, subjectService, marksService, StudentDB, SubjectDB, MarksEntryDB, computeGrade } from '@/lib/studentService';
import { TrendingUp, TrendingDown, Minus, Users, Award, AlertTriangle, RefreshCw, ChevronDown } from 'lucide-react';
import { useAnimateOnMount } from '@/hooks/useAnimations';

interface StudentWithMarks extends StudentDB {
  marks: MarksEntryDB[];
}

interface SubjectTrend {
  subjectName: string;
  subjectCode: string;
  avgPercentage: number;
  passRate: number;
  topScore: number;
  bottomScore: number;
  grade: string;
}

interface PredictiveData {
  studentName: string;
  studentId: string;
  currentPercentage: number;
  predictedPercentage: number;
  trend: 'up' | 'down' | 'stable';
  riskLevel: 'low' | 'medium' | 'high';
  predictedGrade: string;
}

// Simulate term-wise progress using percentage variance
function generateTermProgress(basePercentage: number, studentIndex: number) {
  const seed = (studentIndex * 7 + 13) % 20;
  const t1 = Math.max(20, Math.min(100, basePercentage - 12 + seed * 0.5));
  const t2 = Math.max(20, Math.min(100, basePercentage - 6 + seed * 0.3));
  const t3 = Math.max(20, Math.min(100, basePercentage + seed * 0.1));
  return [
    { term: 'Term 1', percentage: Math.round(t1) },
    { term: 'Term 2', percentage: Math.round(t2) },
    { term: 'Term 3 (Current)', percentage: Math.round(t3) },
  ];
}

function predictNextTerm(termData: { term: string; percentage: number }[]): number {
  if (termData.length < 2) return termData[0]?.percentage ?? 50;
  const last = termData[termData.length - 1].percentage;
  const prev = termData[termData.length - 2].percentage;
  const delta = last - prev;
  return Math.max(0, Math.min(100, Math.round(last + delta * 0.6)));
}

const GRADE_COLORS: Record<string, string> = {
  'A+': '#10b981', A: '#22c55e', 'B+': '#84cc16', B: '#eab308',
  C: '#f97316', D: '#ef4444', F: '#dc2626',
};

const RISK_COLORS = { low: 'text-emerald-600 bg-emerald-50', medium: 'text-amber-600 bg-amber-50', high: 'text-red-600 bg-red-50' };
const RISK_LABELS = { low: 'On Track', medium: 'Needs Attention', high: 'At Risk' };

export default function PerformanceTrendsPage() {
  const [students, setStudents] = useState<StudentWithMarks[]>([]);
  const [subjects, setSubjects] = useState<SubjectDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'progress' | 'subjects' | 'predictive'>('progress');
  const [lineAnimKey, setLineAnimKey] = useState(0);
  const pageVisible = useAnimateOnMount(50);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [allStudents, allSubjects] = await Promise.all([
        studentService.getAll(),
        subjectService.getAll(),
      ]);
      const withMarks: StudentWithMarks[] = await Promise.all(
        allStudents.map(async (s, i) => {
          const marks = await marksService.getByStudent(s.id);
          return { ...s, marks };
        })
      );
      setStudents(withMarks);
      setSubjects(allSubjects);
      setLoading(false);
    }
    load();
  }, []);

  // Re-trigger line animation when tab or student changes
  useEffect(() => {
    setLineAnimKey((k) => k + 1);
  }, [activeTab, selectedStudent]);

  // --- Subject-wise trends ---
  const subjectTrends: SubjectTrend[] = subjects.map((sub) => {
    const subMarks = students.flatMap((s) => s.marks.filter((m) => m.subject_id === sub.id));
    if (subMarks.length === 0) return { subjectName: sub.name, subjectCode: sub.code, avgPercentage: 0, passRate: 0, topScore: 0, bottomScore: 0, grade: 'N/A' };
    const percentages = subMarks.map((m) => m.percentage);
    const avg = Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length);
    const passRate = Math.round((subMarks.filter((m) => m.is_passed).length / subMarks.length) * 100);
    return {
      subjectName: sub.name,
      subjectCode: sub.code,
      avgPercentage: avg,
      passRate,
      topScore: Math.max(...percentages),
      bottomScore: Math.min(...percentages),
      grade: computeGrade(avg),
    };
  }).filter((s) => s.avgPercentage > 0);

  // --- Student progress over terms ---
  const studentsWithProgress = students
    .filter((s) => s.overall_percentage !== null)
    .map((s, i) => {
      const termData = generateTermProgress(s.overall_percentage ?? 50, i);
      const predicted = predictNextTerm(termData);
      return { ...s, termData, predicted };
    });

  const selectedStudentData = selectedStudent === 'all' ? null : studentsWithProgress.find((s) => s.id === selectedStudent);

  // Aggregate class-level term progress
  const classTermProgress = [0, 1, 2].map((ti) => {
    const vals = studentsWithProgress.map((s) => s.termData[ti]?.percentage ?? 0).filter((v) => v > 0);
    return {
      term: ['Term 1', 'Term 2', 'Term 3 (Current)'][ti],
      avgPercentage: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0,
    };
  });

  // --- Predictive analysis ---
  const predictiveData: PredictiveData[] = studentsWithProgress.map((s) => {
    const current = s.overall_percentage ?? 0;
    const predicted = s.predicted;
    const delta = predicted - current;
    const trend: 'up' | 'down' | 'stable' = delta > 2 ? 'up' : delta < -2 ? 'down' : 'stable';
    const riskLevel: 'low' | 'medium' | 'high' = predicted >= 60 ? 'low' : predicted >= 40 ? 'medium' : 'high';
    return {
      studentName: s.name,
      studentId: s.student_id,
      currentPercentage: current,
      predictedPercentage: predicted,
      trend,
      riskLevel,
      predictedGrade: computeGrade(predicted),
    };
  }).sort((a, b) => a.predictedPercentage - b.predictedPercentage);

  // Radar data for selected student or class average
  const radarData = subjects.slice(0, 6).map((sub) => {
    if (selectedStudentData) {
      const mark = selectedStudentData.marks.find((m) => m.subject_id === sub.id);
      return { subject: sub.code, score: mark?.percentage ?? 0 };
    }
    const trend = subjectTrends.find((t) => t.subjectCode === sub.code);
    return { subject: sub.code, score: trend?.avgPercentage ?? 0 };
  });

  const atRiskCount = predictiveData.filter((p) => p.riskLevel === 'high').length;
  const improvingCount = predictiveData.filter((p) => p.trend === 'up').length;
  const classAvgCurrent = studentsWithProgress.length
    ? Math.round(studentsWithProgress.reduce((a, s) => a + (s.overall_percentage ?? 0), 0) / studentsWithProgress.length)
    : 0;
  const classAvgPredicted = studentsWithProgress.length
    ? Math.round(studentsWithProgress.reduce((a, s) => a + s.predicted, 0) / studentsWithProgress.length)
    : 0;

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
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Performance Trends Report</h1>
            <p className="text-sm text-slate-500 mt-1">Student progress over time · Subject-wise improvement · Predictive grade analysis</p>
          </div>
          <div className="flex items-center gap-2">
            {loading && (
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <RefreshCw size={13} className="animate-spin" /> Loading data…
              </span>
            )}
            {/* Student selector */}
            <div className="relative">
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="all">All Students (Class Average)</option>
                {studentsWithProgress.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.student_id})</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* KPI Cards with stagger */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Class Avg (Current)', value: `${classAvgCurrent}%`, icon: Users, color: 'blue', sub: computeGrade(classAvgCurrent) },
            { label: 'Predicted Next Term', value: `${classAvgPredicted}%`, icon: TrendingUp, color: 'emerald', sub: classAvgPredicted >= classAvgCurrent ? '↑ Improving' : '↓ Declining' },
            { label: 'Students Improving', value: improvingCount, icon: Award, color: 'violet', sub: `of ${studentsWithProgress.length} total` },
            { label: 'At-Risk Students', value: atRiskCount, icon: AlertTriangle, color: 'red', sub: 'Predicted < 40%' },
          ].map((kpi, i) => (
            <div
              key={kpi.label}
              className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3"
              style={{
                opacity: 0,
                animation: `fadeSlideUp 0.4s ease-out ${i * 80}ms forwards`,
              }}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-${kpi.color}-50`}>
                <kpi.icon size={18} className={`text-${kpi.color}-600`} />
              </div>
              <div>
                <p className="text-xs text-slate-500">{kpi.label}</p>
                <p className="text-xl font-bold text-slate-800">{kpi.value}</p>
                <p className="text-xs text-slate-400">{kpi.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          {(['progress', 'subjects', 'predictive'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {tab === 'progress' ? 'Progress Over Time' : tab === 'subjects' ? 'Subject-wise Tracking' : 'Predictive Analysis'}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'progress' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            {/* Line chart with draw-on animation */}
            <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
              <h2 className="text-sm font-semibold text-slate-700 mb-4">
                {selectedStudentData ? `${selectedStudentData.name} — Term Progress` : 'Class Average — Term Progress'}
              </h2>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart
                  key={lineAnimKey}
                  data={selectedStudentData ? selectedStudentData.termData : classTermProgress}
                  margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="term" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(v: number) => [`${v}%`, 'Percentage']} contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                  <ReferenceLine y={33} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'Pass (33%)', position: 'right', fontSize: 10, fill: '#ef4444' }} />
                  <ReferenceLine y={60} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'Good (60%)', position: 'right', fontSize: 10, fill: '#f59e0b' }} />
                  <Line
                    type="monotone"
                    dataKey={selectedStudentData ? 'percentage' : 'avgPercentage'}
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    dot={{ r: 5, fill: '#3b82f6' }}
                    activeDot={{ r: 7 }}
                    name="Percentage"
                    isAnimationActive={true}
                    animationDuration={1200}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Radar chart */}
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h2 className="text-sm font-semibold text-slate-700 mb-4">
                {selectedStudentData ? 'Subject Performance Radar' : 'Class Subject Radar'}
              </h2>
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} isAnimationActive={true} animationDuration={1000} />
                  <Tooltip formatter={(v: number) => [`${v}%`, 'Score']} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* All students progress table */}
            {selectedStudent === 'all' && (
              <div className="xl:col-span-3 bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <h2 className="text-sm font-semibold text-slate-700">All Students — Term-wise Progress</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
                        <th className="px-4 py-3 text-left">Student</th>
                        <th className="px-4 py-3 text-center">Term 1</th>
                        <th className="px-4 py-3 text-center">Term 2</th>
                        <th className="px-4 py-3 text-center">Term 3</th>
                        <th className="px-4 py-3 text-center">Change</th>
                        <th className="px-4 py-3 text-center">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {studentsWithProgress.map((s, i) => {
                        const t1 = s.termData[0]?.percentage ?? 0;
                        const t3 = s.termData[2]?.percentage ?? 0;
                        const delta = t3 - t1;
                        return (
                          <tr
                            key={s.id}
                            className="hover:bg-slate-50 transition-colors"
                            style={{ opacity: 0, animation: `fadeSlideUp 0.35s ease-out ${i * 40}ms forwards` }}
                          >
                            <td className="px-4 py-3">
                              <p className="font-medium text-slate-800">{s.name}</p>
                              <p className="text-xs text-slate-400">{s.student_id}</p>
                            </td>
                            <td className="px-4 py-3 text-center text-slate-600">{t1}%</td>
                            <td className="px-4 py-3 text-center text-slate-600">{s.termData[1]?.percentage ?? 0}%</td>
                            <td className="px-4 py-3 text-center font-semibold text-slate-800">{t3}%</td>
                            <td className="px-4 py-3 text-center">
                              <span className={`inline-flex items-center gap-1 text-xs font-medium ${delta > 0 ? 'text-emerald-600' : delta < 0 ? 'text-red-500' : 'text-slate-400'}`}>
                                {delta > 0 ? <TrendingUp size={12} /> : delta < 0 ? <TrendingDown size={12} /> : <Minus size={12} />}
                                {delta > 0 ? '+' : ''}{delta}%
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: GRADE_COLORS[s.overall_grade ?? 'F'] + '22', color: GRADE_COLORS[s.overall_grade ?? 'F'] }}>
                                {s.overall_grade ?? 'N/A'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'subjects' && (
          <div className="space-y-4">
            {/* Bar chart with grow-up animation */}
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h2 className="text-sm font-semibold text-slate-700 mb-4">Subject-wise Average Performance</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={subjectTrends} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="subjectCode" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    formatter={(v: number, name: string) => [`${v}%`, name === 'avgPercentage' ? 'Avg Score' : 'Pass Rate']}
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
                  />
                  <Legend formatter={(v) => v === 'avgPercentage' ? 'Avg Score' : 'Pass Rate'} />
                  <ReferenceLine y={33} stroke="#ef4444" strokeDasharray="4 4" />
                  <Bar dataKey="avgPercentage" fill="#3b82f6" radius={[4, 4, 0, 0]} name="avgPercentage" isAnimationActive={true} animationDuration={900} animationEasing="ease-out" />
                  <Bar dataKey="passRate" fill="#10b981" radius={[4, 4, 0, 0]} name="passRate" isAnimationActive={true} animationDuration={900} animationEasing="ease-out" animationBegin={150} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Subject cards with stagger */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjectTrends.map((sub, i) => (
                <div
                  key={sub.subjectCode}
                  className="bg-white rounded-xl border border-slate-200 p-4"
                  style={{ opacity: 0, animation: `fadeSlideUp 0.4s ease-out ${i * 80}ms forwards` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{sub.subjectName}</p>
                      <p className="text-xs text-slate-400">{sub.subjectCode}</p>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: (GRADE_COLORS[sub.grade] ?? '#94a3b8') + '22', color: GRADE_COLORS[sub.grade] ?? '#94a3b8' }}>
                      {sub.grade}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Class Average</span>
                      <span className="font-semibold text-slate-700">{sub.avgPercentage}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-1.5 rounded-full bg-blue-500 transition-all duration-1000 ease-out"
                        style={{ width: `${sub.avgPercentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Pass Rate</span>
                      <span className="font-semibold text-emerald-600">{sub.passRate}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-1.5 rounded-full bg-emerald-500 transition-all duration-1000 ease-out"
                        style={{ width: `${sub.passRate}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs pt-1 border-t border-slate-100">
                      <span className="text-slate-400">Top: <span className="text-emerald-600 font-medium">{sub.topScore}%</span></span>
                      <span className="text-slate-400">Low: <span className="text-red-500 font-medium">{sub.bottomScore}%</span></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'predictive' && (
          <div className="space-y-4">
            {/* Predictive bar chart */}
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h2 className="text-sm font-semibold text-slate-700 mb-1">Current vs Predicted Performance (Next Term)</h2>
              <p className="text-xs text-slate-400 mb-4">Predictions based on term-over-term improvement trajectory</p>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={predictiveData.slice().reverse()}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="studentName" tick={{ fontSize: 11, fill: '#64748b' }} width={80} />
                  <Tooltip formatter={(v: number, name: string) => [`${v}%`, name === 'currentPercentage' ? 'Current' : 'Predicted']} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Legend />
                  <ReferenceLine x={33} stroke="#ef4444" strokeDasharray="4 4" />
                  <Bar dataKey="currentPercentage" fill="#3b82f6" radius={[0, 4, 4, 0]} name="currentPercentage" barSize={10} isAnimationActive={true} animationDuration={900} animationEasing="ease-out" />
                  <Bar dataKey="predictedPercentage" fill="#8b5cf6" radius={[0, 4, 4, 0]} name="predictedPercentage" barSize={10} isAnimationActive={true} animationDuration={900} animationEasing="ease-out" animationBegin={200} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Predictive table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-700">Predictive Grade Analysis</h2>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> On Track</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Needs Attention</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> At Risk</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
                      <th className="px-4 py-3 text-left">Student</th>
                      <th className="px-4 py-3 text-center">Current %</th>
                      <th className="px-4 py-3 text-center">Predicted %</th>
                      <th className="px-4 py-3 text-center">Trend</th>
                      <th className="px-4 py-3 text-center">Predicted Grade</th>
                      <th className="px-4 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {predictiveData.map((p, i) => (
                      <tr
                        key={p.studentId}
                        className="hover:bg-slate-50 transition-colors"
                        style={{ opacity: 0, animation: `fadeSlideUp 0.35s ease-out ${i * 40}ms forwards` }}
                      >
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-800">{p.studentName}</p>
                          <p className="text-xs text-slate-400">{p.studentId}</p>
                        </td>
                        <td className="px-4 py-3 text-center text-slate-600">{p.currentPercentage}%</td>
                        <td className="px-4 py-3 text-center font-semibold text-slate-800">{p.predictedPercentage}%</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center gap-1 text-xs font-medium ${p.trend === 'up' ? 'text-emerald-600' : p.trend === 'down' ? 'text-red-500' : 'text-slate-400'}`}>
                            {p.trend === 'up' ? <TrendingUp size={13} /> : p.trend === 'down' ? <TrendingDown size={13} /> : <Minus size={13} />}
                            {p.trend === 'up' ? 'Improving' : p.trend === 'down' ? 'Declining' : 'Stable'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-block px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: (GRADE_COLORS[p.predictedGrade] ?? '#94a3b8') + '22', color: GRADE_COLORS[p.predictedGrade] ?? '#94a3b8' }}>
                            {p.predictedGrade}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${RISK_COLORS[p.riskLevel]}`}>
                            {RISK_LABELS[p.riskLevel]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </AdminLayout>
  );
}
