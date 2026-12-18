import React from 'react';
import { Cloud, Database, Lock, Server, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AwsArchitecturePage: React.FC = () => {
  const { mode, apiUrl } = useApp();

  const services = [
    {
      name: 'AWS Amplify Hosting',
      role: 'Hosts the React + TypeScript + Vite frontend with HTTPS and CI/CD.',
      status: 'Configured (amplify.yml)',
      icon: Cloud,
    },
    {
      name: 'Amazon API Gateway (HTTP API)',
      role: 'Routes /assessment, /simulate, /scholarships, /mentor, and /health with CORS.',
      status: 'Defined in SAM template.yaml',
      icon: Server,
    },
    {
      name: 'AWS Lambda (Python 3.12)',
      role: 'Executes explainable weighted scoring, simulation, and Bedrock orchestration.',
      status: 'Implemented in backend/functions/handlers.py',
      icon: Sparkles,
    },
    {
      name: 'Amazon DynamoDB',
      role: 'Stores scholarship records with PAY_PER_REQUEST billing and least-privilege IAM.',
      status: 'Defined in SAM template.yaml',
      icon: Database,
    },
    {
      name: 'Amazon Bedrock',
      role: 'Powers Saathi AI multilingual mentoring with configurable model ID and offline fallback.',
      status: 'Integrated in mentor_handler',
      icon: Lock,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Powered by AWS</h1>
        <p className="text-sm text-slate-500">
          Serverless architecture designed for cost efficiency, privacy, and zero-idle-cost scaling.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm flex items-center justify-between">
        <span>
          Current Runtime Mode:{' '}
          <strong className="text-emerald-600">
            {mode === 'cloud' ? 'Cloud Mode (Connected)' : 'Demo Mode (Local Engine)'}
          </strong>
        </span>
        <span className="text-xs text-slate-500">
          {apiUrl ? `Endpoint: ${apiUrl}` : 'No VITE_API_URL configured (running locally)'}
        </span>
      </div>

      {/* Original SVG Architecture Diagram */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <h2 className="font-bold text-base mb-4">Serverless Data Flow</h2>
        <svg viewBox="0 0 820 180" className="w-full min-w-[600px] h-44">
          {[
            { x: 20, label: 'React Frontend', sub: 'AWS Amplify' },
            { x: 185, label: 'API Gateway', sub: 'HTTP API' },
            { x: 350, label: 'AWS Lambda', sub: 'Python 3.12' },
            { x: 515, label: 'DynamoDB', sub: 'Scholarships' },
            { x: 670, label: 'Amazon Bedrock', sub: 'Saathi AI' },
          ].map((box, idx) => (
            <g key={box.label}>
              <rect
                x={box.x}
                y={45}
                width={130}
                height={75}
                rx={12}
                fill="#0F172A"
                stroke="#10B981"
                strokeWidth="2"
              />
              <text x={box.x + 65} y={78} textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">
                {box.label}
              </text>
              <text x={box.x + 65} y={98} textAnchor="middle" fill="#94A3B8" fontSize="10">
                {box.sub}
              </text>
              {idx < 4 && (
                <line
                  x1={box.x + 130}
                  y1={82}
                  x2={box.x + 165}
                  y2={82}
                  stroke="#3B82F6"
                  strokeWidth="2.5"
                />
              )}
            </g>
          ))}
        </svg>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.name}
              className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-center gap-2 font-bold">
                <Icon className="w-4 h-4 text-emerald-600" />
                <span>{s.name}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{s.role}</p>
              <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                {s.status}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
