import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CareerLensProvider } from '@/context/CareerLensContext';
import { AppShell } from '@/components/layout/AppShell';
import { OverviewPage } from '@/pages/OverviewPage';
import { ResumeAnalyzerPage } from '@/pages/ResumeAnalyzerPage';
import { JobMatcherPage } from '@/pages/JobMatcherPage';
import { InterviewPrepPage } from '@/pages/InterviewPrepPage';
import { AnalysisHistoryPage } from '@/pages/AnalysisHistoryPage';
import { SettingsPage } from '@/pages/SettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <CareerLensProvider>
        <AppShell>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/resume-analyzer" element={<ResumeAnalyzerPage />} />
            <Route path="/job-matcher" element={<JobMatcherPage />} />
            <Route path="/interview-prep" element={<InterviewPrepPage />} />
            <Route path="/history" element={<AnalysisHistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </CareerLensProvider>
    </BrowserRouter>
  );
}
