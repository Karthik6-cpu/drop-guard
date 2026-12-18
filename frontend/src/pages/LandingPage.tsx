import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  CheckCircle2,
  Cloud,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { DropGuardLogo } from '../components/Logo';

export const LandingPage: React.FC = () => {
  const [simScholarship, setSimScholarship] = useState(false);
  const [simAttendance, setSimAttendance] = useState(false);

  const baseScore = 72;
  const simulatedScore = Math.max(
    18,
    baseScore - (simScholarship ? 24 : 0) - (simAttendance ? 15 : 0)
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-lg">
            <DropGuardLogo className="w-8 h-8" />
            <span>DropGuard</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#home" className="hover:text-[#0F172A] dark:hover:text-white">Home</a>
            <a href="#features" className="hover:text-[#0F172A] dark:hover:text-white">Features</a>
            <a href="#how-it-works" className="hover:text-[#0F172A] dark:hover:text-white">How It Works</a>
            <Link to="/scholarships" className="hover:text-[#0F172A] dark:hover:text-white">Scholarships</Link>
            <Link to="/impact-optimizer" className="hover:text-[#0F172A] dark:hover:text-white">Impact</Link>
            <Link to="/aws-architecture" className="hover:text-[#0F172A] dark:hover:text-white">AWS Architecture</Link>
          </nav>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/dashboard"
              className="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              Try Demo
            </Link>
            <Link
              to="/assessment"
              className="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] whitespace-nowrap"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="home" className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-6"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            AWS Winter League 2026 • Student Support Intelligence
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Predict the Challenges.
            <br />
            <span className="text-emerald-600 dark:text-emerald-400">Protect the Future.</span>
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-xl">
            DropGuard helps students identify educational challenges, discover financial assistance
            and build a personalized path towards graduation.
          </p>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Every student deserves a chance to finish their education.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/simulator"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8] transition-colors shadow-sm"
            >
              Try Interactive Demo
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/assessment"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#2563EB]/30 bg-[#F5F9FF] text-[#1D4ED8] dark:bg-slate-900 dark:text-sky-300 font-semibold hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors"
            >
              Start Free Assessment
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Explore Dashboard
            </Link>
          </div>
        </motion.div>

        {/* Interactive Hero Visualization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base">Interactive Support Score Preview</h2>
              <p className="text-xs text-slate-500">Illustrative demonstration data</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
              Live Simulation
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="text-xs text-slate-500">Baseline Support Score</div>
              <div className="text-3xl font-extrabold text-amber-500 mt-1">{baseScore}</div>
              <div className="text-xs text-slate-500 mt-1">High support priority</div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
              <div className="text-xs text-emerald-700 dark:text-emerald-300">Simulated Future</div>
              <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {simulatedScore}
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300 mt-1">
                {simulatedScore < 30 ? 'Low support priority' : 'Moderate support priority'}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <span className="text-sm font-medium">Apply ₹25,000 Scholarship Assistance</span>
              <input
                type="checkbox"
                checked={simScholarship}
                onChange={(e) => setSimScholarship(e.target.checked)}
                className="w-4 h-4 accent-emerald-600"
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <span className="text-sm font-medium">Improve Attendance to 85%</span>
              <input
                type="checkbox"
                checked={simAttendance}
                onChange={(e) => setSimAttendance(e.target.checked)}
                className="w-4 h-4 accent-emerald-600"
              />
            </label>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Score reduction: <strong className="text-emerald-600">-{baseScore - simulatedScore} pts</strong>
            </span>
            <Link to="/simulator" className="font-semibold text-blue-600 hover:underline">
              Open Full What-If Simulator →
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold">Built for Measurable Student Support</h2>
            <p className="text-slate-600 dark:text-slate-300 mt-2">
              Transparent weighted scoring, actionable financial matching, and interactive scenario planning.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Sliders,
                title: 'What-If Future Simulator',
                desc: 'Test how scholarships, attendance recovery, and clearing backlogs change support priority in real time.',
              },
              {
                icon: Award,
                title: 'Scholarship Intelligence',
                desc: 'Match students with relevant Andhra Pradesh and national scholarships with clear eligibility explanations.',
              },
              {
                icon: Bot,
                title: 'Saathi AI Mentor',
                desc: 'Multilingual guidance in English, Telugu, and Hindi powered by Amazon Bedrock with offline fallback.',
              },
              {
                icon: BarChart3,
                title: 'Institutional Analytics',
                desc: 'Department-wise support distribution and Scholarship Impact Optimizer for college administrators.',
              },
              {
                icon: CheckCircle2,
                title: 'Explainable Scoring',
                desc: 'No black-box predictions: every score breaks down into Financial, Academic, Attendance, and Environment.',
              },
              {
                icon: Cloud,
                title: 'Serverless AWS Architecture',
                desc: 'AWS Lambda, API Gateway, DynamoDB, Amazon Bedrock, and Amplify Hosting.',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-lg">{f.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold">How DropGuard Works in 3 Steps</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { step: '01', title: 'Complete Assessment', desc: 'Share educational, academic, financial, and learning environment context without sensitive IDs.' },
            { step: '02', title: 'Explore What-If Scenarios', desc: 'Simulate interventions and discover which support action yields the largest improvement.' },
            { step: '03', title: 'Act with Scholarships & AI', desc: 'Apply to matched scholarships, chat with Saathi AI, and download a 30-day PDF plan.' },
          ].map((item) => (
            <div key={item.step} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs font-bold text-emerald-600 mb-2">STEP {item.step}</div>
              <h3 className="font-bold text-lg mb-2">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-[#0F172A] dark:text-white">
            <DropGuardLogo className="w-6 h-6" />
            <span>DropGuard — AWS Winter League 2026</span>
          </div>
          <div>Transparent educational support-assessment platform. Illustrative demo data is clearly labelled.</div>
        </div>
      </footer>
    </div>
  );
};
