import React, { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SCHOLARSHIPS_DATA } from '../data/mockData';
import { matchScholarships } from '../utils/scoring';

export const ScholarshipsPage: React.FC = () => {
  const { assessmentInput, savedScholarships, toggleSaveScholarship } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const matches = useMemo(
    () => matchScholarships(assessmentInput, SCHOLARSHIPS_DATA),
    [assessmentInput]
  );

  const filtered = matches.filter((m) => {
    const matchesSearch =
      m.scholarship.name.toLowerCase().includes(search.toLowerCase()) ||
      m.scholarship.provider.toLowerCase().includes(search.toLowerCase());
    const matchesCat =
      categoryFilter === 'All' || m.scholarship.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Scholarship Intelligence Engine</h1>
        <p className="text-sm text-slate-500">
          Personalized matching for {assessmentInput.state} & Indian undergraduate students.
          Demo scholarships are clearly labelled.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scholarships or providers..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          <option value="All">All Categories</option>
          <option value="State Government">State Government</option>
          <option value="Central Government">Central Government</option>
          <option value="Demo">Demo Scholarships</option>
        </select>
      </div>

      {/* Scholarship Cards */}
      <div className="grid md:grid-cols-2 gap-5">
        {filtered.map(({ scholarship: s, status, explanation }) => {
          const isSaved = savedScholarships.includes(s.id);
          const badgeColor =
            status === 'Potentially eligible'
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
              : status === 'Additional information required'
              ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

          return (
            <div
              key={s.id}
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${badgeColor}`}>
                    {status}
                  </span>
                  <button
                    onClick={() => toggleSaveScholarship(s.id)}
                    aria-label="Save scholarship"
                    className={`p-1.5 rounded-lg border ${
                      isSaved
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-400'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                <h2 className="font-bold text-lg">{s.name}</h2>
                <div className="text-xs text-slate-500">
                  {s.provider} • {s.state}
                </div>
                <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  {s.benefit_label}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
                  <strong>Why matched:</strong> {explanation}
                </p>
                <div className="text-xs text-slate-500">
                  <strong>Documents:</strong> {s.required_documents.join(', ')}
                </div>
                <div className="text-xs text-slate-500">
                  <strong>Deadline:</strong> {s.deadline}
                </div>
              </div>

              <a
                href={s.official_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] text-white dark:bg-emerald-600 text-xs font-semibold hover:opacity-90"
              >
                Official Portal
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
};
