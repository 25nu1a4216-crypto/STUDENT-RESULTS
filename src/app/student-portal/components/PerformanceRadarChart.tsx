'use client';
import React from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip,
} from 'recharts';
import { MarksEntryDB, SubjectDB } from '@/lib/studentService';

interface Props {
  marks: MarksEntryDB[];
  subjects: SubjectDB[];
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { payload: { subject: string; score: number } }[] }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-sm">
        <p className="font-semibold text-slate-700">{payload[0].payload.subject}</p>
        <p className="text-blue-600 font-bold">{Number(payload[0].payload.score).toFixed(1)}%</p>
      </div>
    );
  }
  return null;
};

export default function PerformanceRadarChart({ marks, subjects }: Props) {
  const radarData = subjects.map((sub) => {
    const mark = marks.find((m) => m.subject_id === sub.id);
    return {
      subject: sub.name.replace(' Science', '\nSci.'),
      score: mark ? Number(mark.percentage) : 0,
      fullMark: 100,
    };
  });

  if (marks.length === 0) return null;

  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="font-semibold text-slate-800">Performance Across Subjects</h3>
        <p className="text-xs text-slate-400 mt-0.5">Radar view of subject-wise percentage scores</p>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b' }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#94a3b8' }} tickCount={5} />
          <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}