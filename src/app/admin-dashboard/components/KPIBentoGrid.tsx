'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Users, TrendingUp, Award, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const KPI_CARDS = [
  { id: 'kpi-total', label: 'Total Enrolled', value: 12, displayValue: '12', sub: '4 classes · 2 sections', icon: Users, color: 'blue', trend: null, span2: false, isNumber: true },
  { id: 'kpi-avg', label: 'Class Average', value: 72.8, displayValue: '72.8%', sub: '+3.2% from last term', icon: TrendingUp, color: 'cyan', trend: 'up', span2: false, isNumber: true, suffix: '%', decimals: 1 },
  { id: 'kpi-pass', label: 'Pass Rate', value: 83.3, displayValue: '83.3%', sub: '10 of 12 students passed', icon: CheckCircle, color: 'emerald', trend: 'up', span2: false, isNumber: true, suffix: '%', decimals: 1 },
  { id: 'kpi-topper', label: 'Class Topper', value: 95.2, displayValue: '95.2%', sub: 'Pooja Verma · STU-2024-012', icon: Award, color: 'amber', trend: null, span2: true, isNumber: true, suffix: '%', decimals: 1 },
  { id: 'kpi-pending', label: 'Results Pending', value: 2, displayValue: '2', sub: 'Marks incomplete — action needed', icon: Clock, color: 'orange', trend: null, span2: false, isNumber: true },
  { id: 'kpi-failed', label: 'Students Failed', value: 1, displayValue: '1', sub: 'Rahul Gupta · 28.5%', icon: AlertTriangle, color: 'red', trend: 'down', span2: false, isNumber: true },
];

const COLOR_MAP: Record<string, { bg: string; icon: string; badge: string; border: string }> = {
  blue: { bg: 'bg-blue-50', icon: 'text-blue-600', badge: 'bg-blue-100 text-blue-700', border: 'border-blue-100' },
  cyan: { bg: 'bg-cyan-50', icon: 'text-cyan-600', badge: 'bg-cyan-100 text-cyan-700', border: 'border-cyan-100' },
  emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700', border: 'border-emerald-100' },
  amber: { bg: 'bg-amber-50', icon: 'text-amber-600', badge: 'bg-amber-100 text-amber-700', border: 'border-amber-100' },
  orange: { bg: 'bg-orange-50', icon: 'text-orange-600', badge: 'bg-orange-100 text-orange-700', border: 'border-orange-100' },
  red: { bg: 'bg-red-50', icon: 'text-red-600', badge: 'bg-red-100 text-red-700', border: 'border-red-100' },
};

function AnimatedNumber({ target, suffix = '', decimals = 0, delay = 0 }: { target: number; suffix?: string; decimals?: number; delay?: number }) {
  const [count, setCount] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const duration = 1200;
      const start = performance.now();
      const animate = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCount(parseFloat((eased * target).toFixed(decimals)));
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(animate);
        }
      };
      rafRef.current = requestAnimationFrame(animate);
    }, delay);
    return () => {
      clearTimeout(timeout);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, delay, decimals]);

  return <>{decimals > 0 ? count.toFixed(decimals) : count}{suffix}</>;
}

export default function KPIBentoGrid() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
      {KPI_CARDS.map((card, index) => {
        const c = COLOR_MAP[card.color];
        return (
          <div
            key={card.id}
            className={`card p-5 flex flex-col gap-3 hover:shadow-md transition-shadow ${card.span2 ? 'md:col-span-1 xl:col-span-2' : ''}`}
            style={{
              opacity: 0,
              animation: `fadeSlideUp 0.5s ease-out ${index * 80}ms forwards`,
            }}
          >
            <div className="flex items-start justify-between">
              <div className={`p-2.5 rounded-xl ${c.bg}`}>
                <card.icon size={20} className={c.icon} />
              </div>
              {card.trend && (
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${c.badge}`}>
                  {card.trend === 'up' ? '▲' : '▼'} {card.trend === 'up' ? 'Above avg' : 'Below avg'}
                </span>
              )}
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 tabular-nums">
                <AnimatedNumber
                  target={card.value}
                  suffix={(card as any).suffix ?? ''}
                  decimals={(card as any).decimals ?? 0}
                  delay={index * 80 + 200}
                />
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mt-0.5">{card.label}</p>
              <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
            </div>
          </div>
        );
      })}

      <style jsx>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}