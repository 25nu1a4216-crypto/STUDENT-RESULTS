'use client';
import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, ReferenceLine,
} from 'recharts';
import { SUBJECT_AVERAGES } from '@/lib/mockData';

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-sm">
        <p className="font-semibold text-slate-700">{label}</p>
        <p className="text-blue-600 font-bold mt-1">Avg: {payload[0].value.toFixed(1)}%</p>
      </div>
    );
  }
  return null;
};

// Animated bar shape that grows from bottom
const AnimatedBar = (props: any) => {
  const { x, y, width, height, fill, index } = props;
  const [animatedHeight, setAnimatedHeight] = useState(0);
  const [animatedY, setAnimatedY] = useState(y + height);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const duration = 800;
      const start = performance.now();
      const animate = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setAnimatedHeight(height * eased);
        setAnimatedY(y + height - height * eased);
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }, index * 80);
    return () => clearTimeout(timeout);
  }, [height, y, index]);

  return (
    <rect
      x={x}
      y={animatedY}
      width={width}
      height={animatedHeight}
      fill={fill}
      rx={6}
      ry={6}
    />
  );
};

export default function SubjectAveragesChart() {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-slate-800">Subject-wise Average Marks</h3>
          <p className="text-xs text-slate-400 mt-0.5">Current term · All sections combined</p>
        </div>
        <span className="badge-info">Term 2, 2024</span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={SUBJECT_AVERAGES} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis dataKey="subject" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={33} stroke="#f87171" strokeDasharray="4 4" label={{ value: 'Pass', position: 'right', fontSize: 10, fill: '#f87171' }} />
          <Bar dataKey="average" radius={[6, 6, 0, 0]} maxBarSize={40} shape={(props: any) => <AnimatedBar {...props} />}>
            {SUBJECT_AVERAGES.map((entry, i) => (
              <Cell
                key={`bar-cell-${i}`}
                fill={entry.average >= 70 ? '#3b82f6' : entry.average >= 50 ? '#f59e0b' : '#ef4444'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" /><span className="text-xs text-slate-500">≥70% (Good)</span></div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" /><span className="text-xs text-slate-500">50–69% (Average)</span></div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-red-500 inline-block" /><span className="text-xs text-slate-500">&lt;50% (Below avg)</span></div>
      </div>
    </div>
  );
}