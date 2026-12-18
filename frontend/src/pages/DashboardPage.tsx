import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Bot,
  Calendar,
  CheckCircle2,
  Download,
  Sliders,
  TrendingDown,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { SCHOLARSHIPS_DATA } from '../data/mockData';
import { matchScholarships } from '../utils/scoring';
import { generateStudentPdfReport } from '../utils/pdfReport';

export const DashboardPage: React.FC = () => {
  const { assessmentInput, assessmentResult, history, addToast } = useApp();
  const matches = matchScholarships(assessmentInput, SCHOLARSHIPS_DATA);
  const eligibleCount = matches.filter((m) => m.status === 'Potentially eligible').length;

  const radarData = [
    { subject: 'Financial', score: assessmentResult.category_scores.financial },
    { subject: 'Academic', score: assessmentResult.category_scores.academic },
    { subject: 'Attendance', score: assessmentResult.category_scores.attendance },
    { subject: 'Environment', score: assessmentResult.category_scores.environment },
  ];

  const priorityColor =
    assessmentResult.overall_score >= 80
      ? 'text-red-600'
      : assessmentResult.overall_score >= 60
      ? 'text-amber-500'
      : assessmentResult.overall_score >= 30
      ? 'text-blue-600'
      : 'text-emerald-600';

  const handleDownloadPdf = () => {
    generateStudentPdfReport(assessmentInput, assessmentResult, matches);
    addToast('Downloaded DropGuard Support Report PDF', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome back, {assessmentInput.display_name || 'Student'}
          </h1>
          <p className="text-sm text-slate-500">
            {assessmentInput.course} • Year {assessmentInput.year_of_study} • {assessmentInput.state}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
          <Link
            to="/simulator"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] text-white dark:bg-emerald-600 text-sm font-semibold"
          >
            <Sliders className="w-4 h-4" />
            Open Simulator
          </Link>
          <Link
            to="/mentor"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500"
          >
            <Bot className="w-4 h-4" />
            Ask Saathi AI
          </Link>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <svg viewBox="0 0 80 80" className="w-16 h-16 shrink-0 -rotate-90">
            <circle cx="40" cy="40" r="32" fill="none" stroke="#E2E8F0" strokeWidth="8" className="dark:stroke-slate-800" />
            <circle
              cx="40"
              cy="40"
              r="32"
              fill="none"
              stroke={
                assessmentResult.overall_score >= 80
                  ? '#EF4444'
                  : assessmentResult.overall_score >= 60
                  ? '#F59E0B'
                  : assessmentResult.overall_score >= 30
                  ? '#3B82F6'
                  : '#10B981'
              }
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 32}
              strokeDashoffset={2 * Math.PI * 32 * (1 - assessmentResult.overall_score / 100)}
              className="transition-all duration-700"
            />
          </svg>
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase">Support Score</div>
            <div className={`text-2xl font-extrabold ${priorityColor}`}>
              {assessmentResult.overall_score}
              <span className="text-xs font-normal text-slate-400">/100</span>
            </div>
            <div className="text-[11px] font-medium mt-0.5">{assessmentResult.priority_level}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-500 uppercase">Financial Concern (40%)</div>
          <div className="text-3xl font-bold mt-2">{assessmentResult.category_scores.financial}</div>
          <div className="text-xs text-slate-500 mt-1">
            Net Fee Gap: ₹{assessmentResult.net_fee_gap.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-500 uppercase">Academic Concern (25%)</div>
          <div className="text-3xl font-bold mt-2">{assessmentResult.category_scores.academic}</div>
          <div className="text-xs text-slate-500 mt-1">
            {assessmentInput.academic_percentage}% • {assessmentInput.backlogs} backlogs
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-500 uppercase">Attendance Concern (20%)</div>
          <div className="text-3xl font-bold mt-2">{assessmentResult.category_scores.attendance}</div>
          <div className="text-xs text-slate-500 mt-1">
            Current: {assessmentInput.attendance_percentage}%
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-500 uppercase">Scholarship Matches</div>
          <div className="text-3xl font-bold text-emerald-600 mt-2">{eligibleCount}</div>
          <Link to="/scholarships" className="text-xs text-blue-600 hover:underline mt-1 inline-block">
            View matched schemes →
          </Link>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="font-bold text-base mb-4">Category Concern Radar</h2>
          <div className="h-64 min-h-[256px]">
            <ResponsiveContainer width="100%" height={256}>
              <RadarChart data={radarData} margin={{ top: 12, right: 28, bottom: 12, left: 28 }}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <Radar
                  name="Concern Score"
                  dataKey="score"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.35}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="font-bold text-base mb-4">Category-Wise Score Breakdown</h2>
          <div className="h-64 min-h-[256px]">
            <ResponsiveContainer width="100%" height={256}>
              <BarChart data={radarData} margin={{ top: 8, right: 8, left: -12, bottom: 16 }}>
                <XAxis dataKey="subject" interval={0} tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={45} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="score" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recommendations & Positives */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="font-bold text-base flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-emerald-600" />
            Recommended Actions
          </h2>
          <ul className="space-y-2 text-sm">
            {assessmentResult.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="font-bold text-base flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
            Positive Protective Factors
          </h2>
          <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
            {assessmentResult.positives.slice(0, 6).map((pos, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>{pos}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Assessment History & Deadlines */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-500" />
            Recent Assessment History
          </h2>
          <div className="space-y-2 text-sm">
            {history.map((h, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50"
              >
                <span>{new Date(h.timestamp).toLocaleTimeString()}</span>
                <span className="font-semibold">Score: {h.overall_score}</span>
                <span className="text-xs text-slate-500">{h.priority_level}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-600" />
            Top Scholarship Opportunities
          </h2>
          <div className="space-y-2 text-sm">
            {matches.slice(0, 3).map((m) => (
              <div
                key={m.scholarship.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50"
              >
                <div>
                  <div className="font-medium">{m.scholarship.name}</div>
                  <div className="text-xs text-slate-500">{m.scholarship.benefit_label}</div>
                </div>
                <span className="text-xs font-semibold px-2 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
