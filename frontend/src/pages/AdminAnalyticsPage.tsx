import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { generateSyntheticStudents } from '../data/mockData';

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'];

export const AdminAnalyticsPage: React.FC = () => {
  const allStudents = useMemo(() => generateSyntheticStudents(100), []);
  const [deptFilter, setDeptFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const filtered = allStudents.filter((s) => {
    const dOk = deptFilter === 'All' || s.department === deptFilter;
    const pOk = priorityFilter === 'All' || s.priority === priorityFilter;
    return dOk && pOk;
  });

  const avgAttendance = filtered.length
    ? (filtered.reduce((a, b) => a + b.attendance, 0) / filtered.length).toFixed(1)
    : '0';
  const totalFeeGap = filtered.reduce((a, b) => a + b.fee_gap, 0);
  const needingSupport = filtered.filter((s) => s.support_score >= 60).length;
  const scholarshipCoverage = filtered.length
    ? Math.round((filtered.filter((s) => s.has_scholarship).length / filtered.length) * 100)
    : 0;

  const priorityDist = [
    'Low support priority',
    'Moderate support priority',
    'High support priority',
    'Urgent support priority',
  ].map((p) => ({
    name: p.replace(' support priority', ''),
    value: filtered.filter((s) => s.priority === p).length,
  }));

  const deptData = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'B.Sc', 'B.Com'].map((d) => {
    const group = filtered.filter((s) => s.department === d);
    const avg = group.length
      ? Number((group.reduce((a, b) => a + b.support_score, 0) / group.length).toFixed(1))
      : 0;
    return { department: d, avgScore: avg };
  });

  const exportCsv = () => {
    const header = 'ID,Department,Year,Attendance,AcademicPct,Income,FeeGap,Scholarship,Score,Priority\n';
    const rows = filtered
      .map(
        (s) =>
          `${s.id},${s.department},${s.year},${s.attendance},${s.academic_percentage},${s.annual_income},${s.fee_gap},${s.has_scholarship},${s.support_score},"${s.priority}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dropguard-synthetic-students.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">College Administrator Analytics</h1>
          <p className="text-sm text-slate-500">
            100 reproducible synthetic student records (demonstration data only — no real student PII).
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] text-white dark:bg-emerald-600 text-sm font-semibold"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          <option value="All">All Departments</option>
          {['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'B.Sc', 'B.Com'].map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          <option value="All">All Priority Levels</option>
          <option value="Low support priority">Low</option>
          <option value="Moderate support priority">Moderate</option>
          <option value="High support priority">High</option>
          <option value="Urgent support priority">Urgent</option>
        </select>
      </div>

      {/* KPIs */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 uppercase font-semibold">Filtered Students</div>
          <div className="text-3xl font-extrabold mt-1">{filtered.length}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 uppercase font-semibold">High / Urgent Priority</div>
          <div className="text-3xl font-extrabold text-amber-500 mt-1">{needingSupport}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 uppercase font-semibold">Avg Attendance</div>
          <div className="text-3xl font-extrabold text-blue-600 mt-1">{avgAttendance}%</div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 uppercase font-semibold">Est. Fee Gap</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            ₹{totalFeeGap.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-500">{scholarshipCoverage}% scholarship coverage</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="font-bold text-base mb-4">Support Priority Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={priorityDist} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85}>
                  {priorityDist.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="font-bold text-base mb-4">Department-Wise Avg Support Score</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData}>
                <XAxis dataKey="department" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="avgScore" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
