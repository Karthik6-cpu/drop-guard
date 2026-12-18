import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  RotateCcw,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { evaluateAssessmentLocal } from '../utils/scoring';
import type { StudentAssessmentInput } from '../types';

export const SimulatorPage: React.FC = () => {
  const { assessmentInput, assessmentResult, saveScenario, savedScenarios } = useApp();

  const [addedScholarship, setAddedScholarship] = useState(0);
  const [targetAttendance, setTargetAttendance] = useState(assessmentInput.attendance_percentage);
  const [targetAcademic, setTargetAcademic] = useState(assessmentInput.academic_percentage);
  const [pendingFeeReduction, setPendingFeeReduction] = useState(0);
  const [backlogsCleared, setBacklogsCleared] = useState(0);
  const [resourcesOn, setResourcesOn] = useState(assessmentInput.learning_resources_available);
  const [internetOn, setInternetOn] = useState(assessmentInput.internet_available);
  const [mentorshipOn, setMentorshipOn] = useState(assessmentInput.academic_guidance_available);
  const [bestIntervention, setBestIntervention] = useState<{
    msg: string;
    preset: 'scholarship' | 'attendance' | 'backlogs' | 'mentorship';
  } | null>(null);

  const maxPending = Math.max(0, assessmentInput.pending_fees);
  const maxBacklogs = Math.max(0, assessmentInput.backlogs);
  const maxAdditionalScholarship = Math.max(0, assessmentInput.annual_fees - assessmentInput.scholarship_amount);

  const simulatedInput: StudentAssessmentInput = useMemo(
    () => ({
      ...assessmentInput,
      scholarship_amount: Math.min(
        assessmentInput.annual_fees,
        assessmentInput.scholarship_amount + addedScholarship
      ),
      pending_fees: Math.max(0, assessmentInput.pending_fees - pendingFeeReduction),
      attendance_percentage: Math.min(100, Math.max(assessmentInput.attendance_percentage, targetAttendance)),
      academic_percentage: Math.min(100, Math.max(assessmentInput.academic_percentage, targetAcademic)),
      backlogs: Math.max(0, assessmentInput.backlogs - backlogsCleared),
      learning_resources_available: resourcesOn,
      internet_available: internetOn,
      academic_guidance_available: mentorshipOn,
    }),
    [
      assessmentInput,
      addedScholarship,
      pendingFeeReduction,
      targetAttendance,
      targetAcademic,
      backlogsCleared,
      resourcesOn,
      internetOn,
      mentorshipOn,
    ]
  );

  const simulatedResult = useMemo(
    () => evaluateAssessmentLocal(simulatedInput),
    [simulatedInput]
  );

  const improvement = Number((assessmentResult.overall_score - simulatedResult.overall_score).toFixed(1));
  const feeGapReduction = Math.max(0, assessmentResult.net_fee_gap - simulatedResult.net_fee_gap);

  const radarData = [
    {
      category: 'Financial',
      Current: assessmentResult.category_scores.financial,
      Simulated: simulatedResult.category_scores.financial,
    },
    {
      category: 'Academic',
      Current: assessmentResult.category_scores.academic,
      Simulated: simulatedResult.category_scores.academic,
    },
    {
      category: 'Attendance',
      Current: assessmentResult.category_scores.attendance,
      Simulated: simulatedResult.category_scores.attendance,
    },
    {
      category: 'Environment',
      Current: assessmentResult.category_scores.environment,
      Simulated: simulatedResult.category_scores.environment,
    },
  ];

  const resetAll = () => {
    setAddedScholarship(0);
    setTargetAttendance(assessmentInput.attendance_percentage);
    setTargetAcademic(assessmentInput.academic_percentage);
    setPendingFeeReduction(0);
    setBacklogsCleared(0);
    setResourcesOn(assessmentInput.learning_resources_available);
    setInternetOn(assessmentInput.internet_available);
    setMentorshipOn(assessmentInput.academic_guidance_available);
    setBestIntervention(null);
  };

  const applyPreset = (preset: 'scholarship' | 'attendance' | 'backlogs' | 'mentorship' | 'combined') => {
    resetAll();
    if (preset === 'scholarship') {
      setAddedScholarship(Math.min(25000, maxAdditionalScholarship));
    } else if (preset === 'attendance') {
      setTargetAttendance(Math.max(assessmentInput.attendance_percentage, 85));
    } else if (preset === 'backlogs') {
      setBacklogsCleared(maxBacklogs);
    } else if (preset === 'mentorship') {
      setMentorshipOn(true);
      setResourcesOn(true);
    } else if (preset === 'combined') {
      setAddedScholarship(Math.min(25000, maxAdditionalScholarship));
      setTargetAttendance(Math.max(assessmentInput.attendance_percentage, 85));
      setBacklogsCleared(maxBacklogs);
      setMentorshipOn(true);
    }
  };

  const findBestIntervention = () => {
    const candidates: {
      name: string;
      preset: 'scholarship' | 'attendance' | 'backlogs' | 'mentorship';
      input: StudentAssessmentInput;
    }[] = [
      {
        name: 'Receive ₹25,000 Scholarship',
        preset: 'scholarship',
        input: {
          ...assessmentInput,
          scholarship_amount: Math.min(assessmentInput.annual_fees, assessmentInput.scholarship_amount + 25000),
        },
      },
      {
        name: 'Improve Attendance to 85%',
        preset: 'attendance',
        input: { ...assessmentInput, attendance_percentage: Math.max(assessmentInput.attendance_percentage, 85) },
      },
      {
        name: 'Clear All Backlogs',
        preset: 'backlogs',
        input: { ...assessmentInput, backlogs: 0 },
      },
      {
        name: 'Enable Mentorship & Resources',
        preset: 'mentorship',
        input: { ...assessmentInput, academic_guidance_available: true, learning_resources_available: true },
      },
    ];

    let best = candidates[0];
    let bestDrop = -1;
    for (const c of candidates) {
      const res = evaluateAssessmentLocal(c.input);
      const drop = assessmentResult.overall_score - res.overall_score;
      if (drop > bestDrop) {
        bestDrop = drop;
        best = c;
      }
    }
    setBestIntervention({
      msg: `Best single intervention: "${best.name}" — reduces support score by ${bestDrop.toFixed(1)} points.`,
      preset: best.preset,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">What-If Future Simulator</h1>
          <p className="text-sm text-slate-500">
            Explore how scholarships, attendance, and academic support change your support score.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={findBestIntervention}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500"
          >
            <Sparkles className="w-4 h-4" />
            Find My Best Intervention
          </button>
          <button
            onClick={() =>
              saveScenario({
                name: `Scenario (${improvement >= 0 ? `-${improvement}` : `+${Math.abs(improvement)}`} pts)`,
                baseline_score: assessmentResult.overall_score,
                simulated_score: simulatedResult.overall_score,
                improvement,
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold"
          >
            <BookmarkPlus className="w-4 h-4" />
            Save Scenario
          </button>
          <button
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {bestIntervention && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-sm font-semibold text-emerald-800 dark:text-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>{bestIntervention.msg}</span>
          <button
            onClick={() => applyPreset(bestIntervention.preset)}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 shrink-0"
          >
            Apply Best Intervention
          </button>
        </div>
      )}

      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'scholarship', label: 'Receive a Scholarship' },
          { id: 'attendance', label: 'Improve Attendance' },
          { id: 'backlogs', label: 'Clear All Backlogs' },
          { id: 'mentorship', label: 'Academic Mentorship' },
          { id: 'combined', label: 'Combined Intervention' },
        ].map((p) => (
          <button
            key={p.id}
            onClick={() => applyPreset(p.id as never)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold uppercase text-slate-500">Current Situation</div>
          <div className="text-4xl font-extrabold mt-2">{assessmentResult.overall_score}</div>
          <div className="text-sm text-slate-500 mt-1">{assessmentResult.priority_level}</div>
        </div>

        <div className="bg-emerald-50 dark:bg-emerald-950/40 p-6 rounded-2xl border border-emerald-200 dark:border-emerald-800">
          <div className="text-xs font-semibold uppercase text-emerald-700 dark:text-emerald-300">
            Simulated Future
          </div>
          <div className="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-2">
            {simulatedResult.overall_score}
          </div>
          <div className="text-sm text-emerald-700 dark:text-emerald-300 mt-1">
            {simulatedResult.priority_level}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div className="text-xs font-semibold uppercase text-slate-500">Score Improvement</div>
          <div className="text-3xl font-extrabold text-blue-600 mt-2 flex items-center gap-2">
            <TrendingDown className="w-6 h-6" />
            {improvement > 0 ? `-${improvement} pts` : `${improvement} pts`}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Fee gap reduced by ₹{feeGapReduction.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Controls + Radar Chart */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="font-bold text-base">Intervention Controls</h2>

          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <span>Additional Scholarship Assistance</span>
              <span>₹{addedScholarship.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(10000, maxAdditionalScholarship)}
              step={1000}
              value={addedScholarship}
              onChange={(e) => setAddedScholarship(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <span>Target Attendance (%)</span>
              <span>{targetAttendance}%</span>
            </div>
            <input
              type="range"
              min={assessmentInput.attendance_percentage}
              max={100}
              step={1}
              value={targetAttendance}
              onChange={(e) => setTargetAttendance(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <span>Target Academic Percentage (%)</span>
              <span>{targetAcademic}%</span>
            </div>
            <input
              type="range"
              min={assessmentInput.academic_percentage}
              max={100}
              step={1}
              value={targetAcademic}
              onChange={(e) => setTargetAcademic(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          {maxPending > 0 && (
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span>Pending Fee Reduction</span>
                <span>₹{pendingFeeReduction.toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min={0}
                max={maxPending}
                step={1000}
                value={pendingFeeReduction}
                onChange={(e) => setPendingFeeReduction(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>
          )}

          {maxBacklogs > 0 && (
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span>Backlogs Cleared</span>
                <span>{backlogsCleared} / {maxBacklogs}</span>
              </div>
              <input
                type="range"
                min={0}
                max={maxBacklogs}
                step={1}
                value={backlogsCleared}
                onChange={(e) => setBacklogsCleared(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-3 pt-2 text-xs font-medium">
            <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <input type="checkbox" checked={resourcesOn} onChange={(e) => setResourcesOn(e.target.checked)} className="accent-emerald-600" />
              Learning Resources
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <input type="checkbox" checked={internetOn} onChange={(e) => setInternetOn(e.target.checked)} className="accent-emerald-600" />
              Internet Access
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <input type="checkbox" checked={mentorshipOn} onChange={(e) => setMentorshipOn(e.target.checked)} className="accent-emerald-600" />
              Mentorship
            </label>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-bold text-base">Before vs. After Comparison</h2>
            <div className="flex items-center gap-3 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Current
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                Simulated
              </span>
            </div>
          </div>
          <div className="h-72 min-h-[288px] w-full">
            <ResponsiveContainer width="100%" height={288}>
              <RadarChart data={radarData} margin={{ top: 16, right: 28, bottom: 16, left: 28 }}>
                <PolarGrid />
                <PolarAngleAxis dataKey="category" tick={{ fontSize: 11 }} />
                <Radar name="Current" dataKey="Current" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.25} />
                <Radar name="Simulated" dataKey="Simulated" stroke="#2563EB" fill="#2563EB" fillOpacity={0.35} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
            {radarData.map((row) => {
              const delta = Number((row.Current - row.Simulated).toFixed(1));
              return (
                <div key={row.category} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-slate-500">{row.category}</div>
                  <div className="font-bold">
                    {row.Current} → {row.Simulated}
                  </div>
                  <div className={delta > 0 ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>
                    {delta > 0 ? `-${delta} pts` : '0 pts'}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 mt-3">
            Note: These are hypothetical scenarios under the scoring model, not guaranteed educational outcomes.
          </p>
        </div>
      </div>

      {savedScenarios.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-sm mb-3">Saved Scenarios</h3>
          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            {savedScenarios.map((s) => (
              <div key={s.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <div className="font-semibold">{s.name}</div>
                <div className="text-slate-500 mt-1">
                  {s.baseline_score} → {s.simulated_score} ({s.created_at})
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
