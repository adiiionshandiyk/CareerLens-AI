import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { checkHealth } from '@/services/api';
import type {
  BackendStatus,
  InterviewResponse,
  JobData,
  MatchReportData,
  ResumeData,
} from '@/types/api';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface SessionStats {
  totalAnalyses: number;
  matchScores: number[];
  lastMatchedSkillsCount: number;
  interviewsPrepared: number;
}

interface CareerLensContextValue {
  resume: ResumeData | null;
  resumeFileName: string | null;
  setResumeSession: (data: ResumeData, fileName: string) => void;
  job: JobData | null;
  jobDescriptionText: string;
  setJobSession: (data: JobData, rawText: string) => void;
  matchReport: MatchReportData | null;
  setMatchReportSession: (report: MatchReportData) => void;
  interviewData: InterviewResponse | null;
  setInterviewSession: (data: InterviewResponse) => void;
  backendStatus: BackendStatus;
  refreshHealth: () => Promise<boolean>;
  sessionStats: SessionStats;
  resetSession: () => void;
  notify: (toast: Omit<ToastItem, 'id'>) => void;
}

const CareerLensContext = createContext<CareerLensContextValue | null>(null);

export function CareerLensProvider({ children }: { children: React.ReactNode }) {
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [job, setJob] = useState<JobData | null>(null);
  const [jobDescriptionText, setJobDescriptionText] = useState('');
  const [matchReport, setMatchReport] = useState<MatchReportData | null>(null);
  const [interviewData, setInterviewData] = useState<InterviewResponse | null>(null);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>('checking');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [sessionStats, setSessionStats] = useState<SessionStats>({
    totalAnalyses: 0,
    matchScores: [],
    lastMatchedSkillsCount: 0,
    interviewsPrepared: 0,
  });

  const notify = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshHealth = useCallback(async () => {
    setBackendStatus('checking');
    const ok = await checkHealth();
    setBackendStatus(ok ? 'online' : 'offline');
    return ok;
  }, []);

  useEffect(() => {
    void refreshHealth();
    const interval = setInterval(() => {
      void checkHealth().then((ok) => setBackendStatus(ok ? 'online' : 'offline'));
    }, 30000);
    return () => clearInterval(interval);
  }, [refreshHealth]);

  const setResumeSession = useCallback((data: ResumeData, fileName: string) => {
    setResume(data);
    setResumeFileName(fileName);
    setMatchReport(null);
    setInterviewData(null);
  }, []);

  const setJobSession = useCallback((data: JobData, rawText: string) => {
    setJob(data);
    setJobDescriptionText(rawText);
    setMatchReport(null);
    setInterviewData(null);
  }, []);

  const setMatchReportSession = useCallback((report: MatchReportData) => {
    setMatchReport(report);
    const rawScore = report.overall_score;
    const normalized = rawScore > 0 && rawScore <= 1 ? rawScore * 100 : rawScore;
    setSessionStats((prev) => ({
      ...prev,
      totalAnalyses: prev.totalAnalyses + 1,
      matchScores: [...prev.matchScores, Math.round(normalized)],
      lastMatchedSkillsCount: Array.isArray(report.matched_skills)
        ? report.matched_skills.length
        : 0,
    }));
  }, []);

  const setInterviewSession = useCallback((data: InterviewResponse) => {
    setInterviewData(data);
    setSessionStats((prev) => ({
      ...prev,
      interviewsPrepared: prev.interviewsPrepared + 1,
    }));
  }, []);

  const resetSession = useCallback(() => {
    setResume(null);
    setResumeFileName(null);
    setJob(null);
    setJobDescriptionText('');
    setMatchReport(null);
    setInterviewData(null);
    setSessionStats({
      totalAnalyses: 0,
      matchScores: [],
      lastMatchedSkillsCount: 0,
      interviewsPrepared: 0,
    });
    notify({
      type: 'info',
      title: 'Session cleared',
      message: 'Active resume, job, and match data have been reset.',
    });
  }, [notify]);

  return (
    <CareerLensContext.Provider
      value={{
        resume,
        resumeFileName,
        setResumeSession,
        job,
        jobDescriptionText,
        setJobSession,
        matchReport,
        setMatchReportSession,
        interviewData,
        setInterviewSession,
        backendStatus,
        refreshHealth,
        sessionStats,
        resetSession,
        notify,
      }}
    >
      {children}

      {/* Toast Stack */}
      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 p-4 rounded-xl bg-surface border border-border shadow-lg text-foreground"
          >
            {toast.type === 'success' && (
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            )}
            {toast.type === 'error' && (
              <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
            )}
            {toast.type === 'info' && (
              <Info className="w-5 h-5 text-secondary-ink shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{toast.title}</p>
              {toast.message && (
                <p className="text-xs text-muted mt-0.5">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-outline hover:text-foreground"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </CareerLensContext.Provider>
  );
}

export function useCareerLens() {
  const ctx = useContext(CareerLensContext);
  if (!ctx) throw new Error('useCareerLens must be used within CareerLensProvider');
  return ctx;
}
