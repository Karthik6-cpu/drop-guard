import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { LandingPage } from './pages/LandingPage';
import { AssessmentPage } from './pages/AssessmentPage';
import { DashboardPage } from './pages/DashboardPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { ScholarshipsPage } from './pages/ScholarshipsPage';
import { MentorPage } from './pages/MentorPage';
import { AdminAnalyticsPage } from './pages/AdminAnalyticsPage';
import { ImpactOptimizerPage } from './pages/ImpactOptimizerPage';
import { AwsArchitecturePage } from './pages/AwsArchitecturePage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AppShell />}>
            <Route path="/assessment" element={<AssessmentPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/scholarships" element={<ScholarshipsPage />} />
            <Route path="/mentor" element={<MentorPage />} />
            <Route path="/admin" element={<AdminAnalyticsPage />} />
            <Route path="/impact-optimizer" element={<ImpactOptimizerPage />} />
            <Route path="/aws-architecture" element={<AwsArchitecturePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
