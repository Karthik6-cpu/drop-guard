import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  AssessmentResult,
  SavedScenario,
  StudentAssessmentInput,
} from '../types';
import { SAMPLE_PROFILES } from '../data/mockData';
import { evaluateAssessmentLocal } from '../utils/scoring';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextValue {
  mode: 'demo' | 'cloud';
  setMode: (m: 'demo' | 'cloud') => void;
  awsConnected: boolean;
  apiUrl: string;
  darkMode: boolean;
  toggleDarkMode: () => void;
  assessmentInput: StudentAssessmentInput;
  assessmentResult: AssessmentResult;
  history: AssessmentResult[];
  submitAssessment: (input: StudentAssessmentInput) => Promise<void>;
  loadSampleProfile: (profileId: string) => void;
  savedScholarships: string[];
  toggleSaveScholarship: (id: string) => void;
  savedScenarios: SavedScenario[];
  saveScenario: (scenario: Omit<SavedScenario, 'id' | 'created_at'>) => void;
  toasts: Toast[];
  addToast: (message: string, type?: Toast['type']) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const envApiUrl = import.meta.env.VITE_API_URL || '';
  const initialMode = import.meta.env.VITE_APP_MODE === 'cloud' && envApiUrl ? 'cloud' : 'demo';

  const [mode, setMode] = useState<'demo' | 'cloud'>(initialMode);
  const [awsConnected, setAwsConnected] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [assessmentInput, setAssessmentInput] = useState<StudentAssessmentInput>(
    SAMPLE_PROFILES[0].data
  );
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult>(() =>
    evaluateAssessmentLocal(SAMPLE_PROFILES[0].data)
  );
  const [history, setHistory] = useState<AssessmentResult[]>(() => [
    evaluateAssessmentLocal(SAMPLE_PROFILES[0].data),
  ]);
  const [savedScholarships, setSavedScholarships] = useState<string[]>([]);
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    if (mode !== 'cloud' || !envApiUrl) {
      setAwsConnected(false);
      return;
    }
    fetch(`${envApiUrl}/health`)
      .then((r) => setAwsConnected(r.ok))
      .catch(() => setAwsConnected(false));
  }, [mode, envApiUrl]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [darkMode]);

  const addToast = (message: string, type: Toast['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const toggleDarkMode = () => setDarkMode((d) => !d);

  const submitAssessment = async (input: StudentAssessmentInput) => {
    setAssessmentInput(input);
    if (mode === 'cloud' && envApiUrl) {
      try {
        const res = await fetch(`${envApiUrl}/assessment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error('Cloud API error');
        const data = await res.json();
        const result: AssessmentResult = {
          ...data,
          timestamp: new Date().toISOString(),
        };
        setAssessmentResult(result);
        setHistory((prev) => [result, ...prev].slice(0, 10));
        addToast('Assessment calculated via AWS Lambda', 'success');
        return;
      } catch {
        addToast('Cloud API unreachable; falling back to local calculation', 'warning');
      }
    }
    const localResult = evaluateAssessmentLocal(input);
    setAssessmentResult(localResult);
    setHistory((prev) => [localResult, ...prev].slice(0, 10));
    addToast('Assessment updated', 'success');
  };

  const loadSampleProfile = (profileId: string) => {
    const found = SAMPLE_PROFILES.find((p) => p.id === profileId);
    if (!found) return;
    setAssessmentInput(found.data);
    const res = evaluateAssessmentLocal(found.data);
    setAssessmentResult(res);
    setHistory((prev) => [res, ...prev].slice(0, 10));
    addToast(`Loaded demo profile: ${found.data.display_name}`, 'info');
  };

  const toggleSaveScholarship = (id: string) => {
    setSavedScholarships((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const saveScenario = (scenario: Omit<SavedScenario, 'id' | 'created_at'>) => {
    const item: SavedScenario = {
      ...scenario,
      id: `scen-${Date.now()}`,
      created_at: new Date().toLocaleTimeString(),
    };
    setSavedScenarios((prev) => [item, ...prev].slice(0, 10));
    addToast(`Saved scenario "${scenario.name}"`, 'success');
  };

  return (
    <AppContext.Provider
      value={{
        mode,
        setMode,
        awsConnected,
        apiUrl: envApiUrl,
        darkMode,
        toggleDarkMode,
        assessmentInput,
        assessmentResult,
        history,
        submitAssessment,
        loadSampleProfile,
        savedScholarships,
        toggleSaveScholarship,
        savedScenarios,
        saveScenario,
        toasts,
        addToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
