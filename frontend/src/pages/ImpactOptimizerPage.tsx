import React, { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { generateSyntheticStudents } from '../data/mockData';

interface StrategyResult {
  name: string;
  studentsAssisted: number;
  amountAllocated: number;
  remainingBudget: number;
  avgScoreReduction: number;
  explanation: string;
}

export const ImpactOptimizerPage: React.FC = () => {
  const students = useMemo(() => generateSyntheticStudents(100), []);
  const [budget, setBudget] = useState(100000);

  const strategies: StrategyResult[] = useMemo(() => {
    const withGap = students.filter((s) => s.fee_gap > 0);

    // 1. Equal distribution
    let remEq = budget;
    let assistedEq = 0;
    let redEq = 0;
    const perStudent = withGap.length ? Math.floor(budget / withGap.length) : 0;
    if (perStudent > 0) {
      for (const s of withGap) {
        const grant = Math.min(s.fee_gap, perStudent, remEq);
        if (grant > 0) {
          remEq -= grant;
          assistedEq += 1;
          redEq += (grant / Math.max(s.fee_gap, 1)) * 18;
        }
      }
    }

    // 2. Financial need-based (lowest income first)
    let remNeed = budget;
    let assistedNeed = 0;
    let redNeed = 0;
    const byNeed = [...withGap].sort((a, b) => a.annual_income - b.annual_income);
    for (const s of byNeed) {
      if (remNeed <= 0) break;
      const grant = Math.min(s.fee_gap, remNeed);
      if (grant > 0) {
        remNeed -= grant;
        assistedNeed += 1;
        redNeed += (grant / Math.max(s.fee_gap, 1)) * 24;
      }
    }

    // 3. Highest estimated support score improvement
    let remImp = budget;
    let assistedImp = 0;
    let redImp = 0;
    const byImpact = [...withGap].sort((a, b) => b.support_score - a.support_score);
    for (const s of byImpact) {
      if (remImp <= 0) break;
      const grant = Math.min(s.fee_gap, remImp);
      if (grant > 0) {
        remImp -= grant;
        assistedImp += 1;
        redImp += (grant / Math.max(s.fee_gap, 1)) * 28;
      }
    }

    return [
      {
        name: 'Equal Distribution',
        studentsAssisted: assistedEq,
        amountAllocated: budget - remEq,
        remainingBudget: remEq,
        avgScoreReduction: Number((redEq / Math.max(assistedEq, 1)).toFixed(1)),
        explanation: 'Divides budget evenly across students with an outstanding fee gap, capped at each student’s gap.',
      },
      {
        name: 'Need-Based',
        studentsAssisted: assistedNeed,
        amountAllocated: budget - remNeed,
        remainingBudget: remNeed,
        avgScoreReduction: Number((redNeed / Math.max(assistedNeed, 1)).toFixed(1)),
        explanation: 'Prioritizes students with the lowest annual family income first.',
      },
      {
        name: 'Max Score Impact',
        studentsAssisted: assistedImp,
        amountAllocated: budget - remImp,
        remainingBudget: remImp,
        avgScoreReduction: Number((redImp / Math.max(assistedImp, 1)).toFixed(1)),
        explanation: 'Prioritizes students with the highest overall support priority score.',
      },
    ];
  }, [students, budget]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-emerald-600" />
          Scholarship Impact Optimizer
        </h1>
        <p className="text-sm text-slate-500">
          Decision-support simulation using 100 synthetic student records. Never exceeds budget or individual fee gaps.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold">Illustrative Institutional Budget (₹)</label>
          <span className="text-lg font-extrabold text-emerald-600">
            ₹{budget.toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={25000}
          max={1000000}
          step={25000}
          value={budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          className="w-full accent-emerald-600"
        />
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {strategies.map((st) => (
          <div
            key={st.name}
            className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <h2 className="font-bold text-lg">{st.name}</h2>
            <div className="text-xs text-slate-500">{st.explanation}</div>
            <div className="pt-2 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Students Assisted:</span>
                <span className="font-bold">{st.studentsAssisted}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Allocated:</span>
                <span className="font-bold">₹{st.amountAllocated.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Remaining:</span>
                <span className="font-bold">₹{st.remainingBudget.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Est. Avg Score Drop:</span>
                <span className="font-bold text-emerald-600">-{st.avgScoreReduction} pts</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="font-bold text-base mb-4">Breadth: Students Assisted (Count)</h2>
          <div className="h-64 min-h-[256px]">
            <ResponsiveContainer width="100%" height={256}>
              <BarChart data={strategies} margin={{ top: 8, right: 8, left: -12, bottom: 18 }}>
                <XAxis dataKey="name" interval={0} tick={{ fontSize: 10 }} angle={-15} textAnchor="end" height={48} />
                <YAxis />
                <Tooltip />
                <Legend verticalAlign="top" />
                <Bar dataKey="studentsAssisted" name="Students Assisted" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="font-bold text-base mb-4">Depth: Avg Support Score Reduction (Points)</h2>
          <div className="h-64 min-h-[256px]">
            <ResponsiveContainer width="100%" height={256}>
              <BarChart data={strategies} margin={{ top: 8, right: 8, left: -12, bottom: 18 }}>
                <XAxis dataKey="name" interval={0} tick={{ fontSize: 10 }} angle={-15} textAnchor="end" height={48} />
                <YAxis />
                <Tooltip />
                <Legend verticalAlign="top" />
                <Bar dataKey="avgScoreReduction" name="Avg Score Drop (pts)" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
