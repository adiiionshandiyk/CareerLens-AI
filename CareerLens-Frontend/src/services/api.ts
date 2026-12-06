
import axios, { AxiosError } from 'axios';
import type {
  InterviewResponse,
  JobData,
  MatchReportData,
  ResumeData,
} from '@/types/api';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

export function extractApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{ detail?: string; message?: string }>;

    if (!axiosErr.response) {
      return `Unable to reach backend at ${API_BASE_URL}. Please verify the server is running.`;
    }

    const detail =
      axiosErr.response.data?.detail ||
      axiosErr.response.data?.message;

    if (detail) return String(detail);

    return `Request failed with status ${axiosErr.response.status}.`;
  }

  if (error instanceof Error) return error.message;

  return 'An unexpected error occurred.';
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await apiClient.get('/health', { timeout: 5000 });
    return res.status >= 200 && res.status < 300;
  } catch {
    return false;
  }
}

export async function uploadResume(
  file: File,
  onProgress?: (percent: number) => void
): Promise<ResumeData> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await apiClient.post(
    '/api/v1/resume/upload',
    formData,
    {
      onUploadProgress: (evt) => {
        if (evt.total && onProgress) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    }
  );

  return res.data.resume;
}

export async function analyzeJobDescription(
  jobDescription: string
): Promise<JobData> {
  const res = await apiClient.post('/api/v1/jobs/analyze', {
    job_description: jobDescription,
  });

  return {
    ...res.data.job,
    title: res.data.job.job_title,
  };
}

export async function analyzeMatch(
  resume: ResumeData,
  job: JobData
): Promise<MatchReportData> {
  const res = await apiClient.post<MatchReportData>(
    '/api/v1/matching/analyze',
    {
      resume,
      job,
    }
  );

  return res.data;
}

export async function generateInterviewQuestions(
  resume: ResumeData,
  job: JobData
): Promise<InterviewResponse> {
  const res = await apiClient.post<InterviewResponse>(
    '/api/v1/interview/generate',
    {
      resume,
      job,
    }
  );

  return res.data;
}
