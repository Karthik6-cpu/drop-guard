import React, { useState } from 'react';
import { Bot, Copy, Send, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ChatMessage } from '../types';

const SUGGESTED_QUESTIONS = [
  'How can I continue my education with financial problems?',
  'Which scholarships might I qualify for?',
  'How can I improve my attendance?',
  'Create a 30-day academic improvement plan.',
  'నా చదువును కొనసాగించడానికి ఆర్థిక సహాయం ఎలా పొందాలి?',
];

export const MentorPage: React.FC = () => {
  const { mode, apiUrl, assessmentInput, assessmentResult, addToast } = useApp();
  const [language, setLanguage] = useState<'en' | 'te' | 'hi'>('en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Namaste! I am Saathi AI. Ask me about scholarships, attendance recovery, or a 30-day academic improvement plan.',
      source: 'offline-guidance',
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const generateOfflineResponse = (q: string, lang: 'en' | 'te' | 'hi'): string => {
    const lower = q.toLowerCase();
    if (lang === 'te' || q.includes('ఆర్థిక')) {
      return (
        'ఆఫ్‌లైన్ మార్గదర్శకం (Offline Guidance): మీ రాష్ట్ర పోర్టల్ (AP Jnanabhumi - jnanabhumi.ap.gov.in) మరియు నేషనల్ స్కాలర్‌షిప్ పోర్టల్ (scholarships.gov.in) ద్వారా పోస్ట్-మెట్రిక్ స్కాలర్‌షిప్‌లకు దరఖాస్తు చేయండి. ' +
        `మీ ప్రస్తుత ఫీజు అంతరం ₹${assessmentResult.net_fee_gap.toLocaleString('en-IN')} తగ్గించుకోవడానికి కళాశాల ఫీజు రాయితీ లేదా వాయిదా చెల్లింపు కోసం ప్రిన్సిపాల్‌ను సంప్రదించండి.`
      );
    }
    if (lang === 'hi') {
      return (
        'ऑफ़लाइन मार्गदर्शन (Offline Guidance): अपनी फीस के अंतर को कम करने के लिए National Scholarship Portal (scholarships.gov.in) और राज्य छात्रवृत्ति पोर्टल की जांच करें। ' +
        'नियमित 75% से अधिक उपस्थिति बनाए रखें और बैकलॉग क्लियर करने के लिए संकाय से मार्गदर्शन लें।'
      );
    }
    if (lower.includes('scholarship') || lower.includes('financial')) {
      return (
        `Offline Guidance: Based on your profile (${assessmentInput.state}, income ₹${assessmentInput.annual_income.toLocaleString('en-IN')}), ` +
        'check official portals like AP Jnanabhumi (jnanabhumi.ap.gov.in) and National Scholarship Portal (scholarships.gov.in). ' +
        'Keep income, bonafide, and previous marksheets ready.'
      );
    }
    if (lower.includes('attendance')) {
      return (
        `Offline Guidance: Your current attendance is ${assessmentInput.attendance_percentage}%. ` +
        'Aim for 100% attendance over the next 3 weeks, sit in front rows, and inform your faculty advisor if commute or health issues affect morning classes.'
      );
    }
    return (
      'Offline Guidance — 30-Day Plan:\n' +
      '• Week 1: Gather scholarship documents & submit applications.\n' +
      '• Week 2: Attend all classes to raise attendance above 75%.\n' +
      '• Week 3–4: Dedicate 2+ hours daily to clearing backlogs and practicing past papers.'
    );
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    let answer = '';
    let source: 'amazon-bedrock' | 'offline-guidance' = 'offline-guidance';

    if (mode === 'cloud' && apiUrl) {
      try {
        const res = await fetch(`${apiUrl}/mentor`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: trimmed,
            language,
            assessment_summary: {
              state: assessmentInput.state,
              overall_score: assessmentResult.overall_score,
              category_scores: assessmentResult.category_scores,
            },
          }),
        });
        if (res.ok) {
          const data = await res.json();
          answer = data.answer;
          source = data.source === 'amazon-bedrock' ? 'amazon-bedrock' : 'offline-guidance';
        }
      } catch {
        // fallback below
      }
    }

    if (!answer) {
      answer = generateOfflineResponse(trimmed, language);
      source = 'offline-guidance';
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: answer,
        source,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bot className="w-6 h-6 text-emerald-600" />
            Saathi AI Mentor
          </h1>
          <p className="text-sm text-slate-500">
            Multilingual guidance powered by Amazon Bedrock (with transparent Offline Guidance fallback).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Select language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'en' | 'te' | 'hi')}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="en">English</option>
            <option value="te">తెలుగు (Telugu)</option>
            <option value="hi">हिन्दी (Hindi)</option>
          </select>
          <button
            onClick={() => setMessages(messages.slice(0, 1))}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Clear conversation"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Box */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 h-[420px] overflow-y-auto space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                m.role === 'user'
                  ? 'bg-[#0F172A] text-white dark:bg-emerald-600'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
              }`}
            >
              {m.content}
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
              <span>{m.timestamp}</span>
              {m.source && (
                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                  {m.source === 'amazon-bedrock' ? 'Amazon Bedrock' : 'Offline Guidance'}
                </span>
              )}
              {m.role === 'assistant' && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(m.content);
                    addToast('Copied response', 'info');
                  }}
                  className="hover:text-slate-600"
                  aria-label="Copy response"
                >
                  <Copy className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && <div className="text-xs text-slate-400">Saathi AI is thinking...</div>}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Saathi AI a question..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 inline-flex items-center gap-1.5"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>
    </div>
  );
};
