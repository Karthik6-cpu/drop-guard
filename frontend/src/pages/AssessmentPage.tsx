import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, ShieldAlert, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SAMPLE_PROFILES } from '../data/mockData';
import type { StudentAssessmentInput } from '../types';

const schema = z.object({
  display_name: z.string().optional(),
  state: z.string().min(2, 'State is required'),
  course: z.string().min(2, 'Course is required'),
  year_of_study: z.coerce.number().min(1).max(6),
  institution_type: z.enum(['Government', 'Aided', 'Private']),

  academic_percentage: z.coerce.number().min(0).max(100),
  attendance_percentage: z.coerce.number().min(0).max(100),
  backlogs: z.coerce.number().min(0).max(30),
  daily_study_hours: z.coerce.number().min(0).max(16),
  learning_resources_available: z.boolean(),

  annual_income: z.coerce.number().min(0),
  annual_fees: z.coerce.number().min(0),
  pending_fees: z.coerce.number().min(0),
  scholarship_amount: z.coerce.number().min(0),
  financial_assistance_available: z.boolean(),

  internet_available: z.boolean(),
  laptop_available: z.boolean(),
  travel_time_minutes: z.coerce.number().min(0).max(300),
  family_responsibilities: z.enum(['low', 'moderate', 'high']),
  academic_guidance_available: z.boolean(),
});

const STEPS = [
  'Educational Info',
  'Academic Info',
  'Financial Info',
  'Learning Environment',
  'Review & Submit',
];

export const AssessmentPage: React.FC = () => {
  const { assessmentInput, submitAssessment, addToast } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<StudentAssessmentInput>({
    resolver: zodResolver(schema) as never,
    defaultValues: assessmentInput,
  });

  const values = watch();

  const onSubmit = async (data: StudentAssessmentInput) => {
    await submitAssessment(data);
    navigate('/dashboard');
  };

  const autofillSample = (idx: number) => {
    const profile = SAMPLE_PROFILES[idx];
    if (profile) {
      reset(profile.data);
      addToast(`Autofilled: ${profile.label}`, 'info');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Student Support Assessment</h1>
          <p className="text-sm text-slate-500">
            Transparent 4-part evaluation. No Aadhaar, bank details, or sensitive IDs required.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => autofillSample(0)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 hover:bg-blue-100"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Sample Autofill
          </button>
          <button
            type="button"
            onClick={() => {
              reset(SAMPLE_PROFILES[0].data);
              setStep(0);
              addToast('Assessment reset', 'info');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs font-medium mb-2">
          <span>Step {step + 1} of {STEPS.length}: {STEPS[step]}</span>
          <span>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6"
      >
        {step === 0 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Display Name (Optional)</label>
              <input
                {...register('display_name')}
                placeholder="e.g. Ananya R."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">State</label>
              <input
                {...register('state')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
              {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Course</label>
              <input
                {...register('course')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
              {errors.course && <p className="text-xs text-red-500 mt-1">{errors.course.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Year of Study</label>
              <input
                type="number"
                {...register('year_of_study')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Institution Type</label>
              <select
                {...register('institution_type')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              >
                <option value="Government">Government</option>
                <option value="Aided">Aided</option>
                <option value="Private">Private</option>
              </select>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Academic Percentage (%)</label>
              <input
                type="number"
                step="0.1"
                {...register('academic_percentage')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Attendance Percentage (%)</label>
              <input
                type="number"
                step="0.1"
                {...register('attendance_percentage')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Active Backlogs</label>
              <input
                type="number"
                {...register('backlogs')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Daily Study Hours</label>
              <input
                type="number"
                step="0.5"
                {...register('daily_study_hours')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <label className="sm:col-span-2 flex items-center gap-2.5 text-sm font-medium pt-2">
              <input type="checkbox" {...register('learning_resources_available')} className="w-4 h-4 accent-emerald-600" />
              Access to textbooks, notes, and learning resources
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Annual Family Income (₹)</label>
              <input
                type="number"
                {...register('annual_income')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Annual College Fees (₹)</label>
              <input
                type="number"
                {...register('annual_fees')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Pending College Fees (₹)</label>
              <input
                type="number"
                {...register('pending_fees')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Current Scholarship Amount (₹)</label>
              <input
                type="number"
                {...register('scholarship_amount')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <label className="sm:col-span-2 flex items-center gap-2.5 text-sm font-medium pt-2">
              <input type="checkbox" {...register('financial_assistance_available')} className="w-4 h-4 accent-emerald-600" />
              External financial assistance / education loan available
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">One-way Travel Time (minutes)</label>
              <input
                type="number"
                {...register('travel_time_minutes')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Family Responsibilities</label>
              <select
                {...register('family_responsibilities')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
              </select>
            </div>
            <label className="flex items-center gap-2.5 text-sm font-medium">
              <input type="checkbox" {...register('internet_available')} className="w-4 h-4 accent-emerald-600" />
              Reliable internet access at home
            </label>
            <label className="flex items-center gap-2.5 text-sm font-medium">
              <input type="checkbox" {...register('laptop_available')} className="w-4 h-4 accent-emerald-600" />
              Personal laptop / computer available
            </label>
            <label className="sm:col-span-2 flex items-center gap-2.5 text-sm font-medium">
              <input type="checkbox" {...register('academic_guidance_available')} className="w-4 h-4 accent-emerald-600" />
              Regular faculty mentorship / academic guidance available
            </label>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h3 className="font-bold text-base">Review Your Assessment Details</h3>
            <div className="grid sm:grid-cols-2 gap-3 text-sm bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
              <div><span className="text-slate-500">Course:</span> {values.course} (Year {values.year_of_study})</div>
              <div><span className="text-slate-500">State:</span> {values.state}</div>
              <div><span className="text-slate-500">Academic %:</span> {values.academic_percentage}%</div>
              <div><span className="text-slate-500">Attendance %:</span> {values.attendance_percentage}%</div>
              <div><span className="text-slate-500">Backlogs:</span> {values.backlogs}</div>
              <div><span className="text-slate-500">Annual Income:</span> ₹{Number(values.annual_income).toLocaleString('en-IN')}</div>
              <div><span className="text-slate-500">Annual Fees:</span> ₹{Number(values.annual_fees).toLocaleString('en-IN')}</div>
              <div><span className="text-slate-500">Pending Fees:</span> ₹{Number(values.pending_fees).toLocaleString('en-IN')}</div>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 text-xs">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Privacy & Model Notice: DropGuard uses a transparent heuristic scoring model to
                identify support needs. It is not a scientifically validated dropout predictor and
                never denies opportunities.
              </span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0F172A] text-white dark:bg-emerald-600 text-sm font-semibold"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500"
            >
              <CheckCircle2 className="w-4 h-4" />
              Calculate Support Score
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
