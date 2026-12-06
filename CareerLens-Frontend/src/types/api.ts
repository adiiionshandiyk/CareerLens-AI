export interface ResumeExperience {
  title?: string;
  role?: string;
  company?: string;
  organization?: string;
  duration?: string;
  period?: string;
  description?: string;
  highlights?: string[];
  [key: string]: unknown;
}

export interface ResumeEducation {
  degree?: string;
  field?: string;
  institution?: string;
  school?: string;
  year?: string;
  period?: string;
  [key: string]: unknown;
}

export interface ResumeProject {
  name?: string;
  title?: string;
  description?: string;
  technologies?: string[];
  [key: string]: unknown;
}

export interface ResumeData {
  name?: string;
  candidate_name?: string;
  email?: string;
  phone?: string;
  skills?: string[];
  education?: Array<ResumeEducation | string>;
  experience?: Array<ResumeExperience | string>;
  certifications?: string[];
  projects?: Array<ResumeProject | string>;
  [key: string]: unknown;
}

export interface JobData {
  title?: string;
  company?: string;
  job_description?: string;
  required_skills?: string[];
  preferred_skills?: string[];
  responsibilities?: string[];
  qualifications?: string[];
  [key: string]: unknown;
}

export interface MatchReportData {
  overall_score: number;
  semantic_similarity: number;
  skill_match_percentage: number;
  matched_skills: string[];
  missing_skills: string[];
  recommendations: string[];
  explanation?: string;
  [key: string]: unknown;
}

export interface InterviewQuestion {
  question: string;
  category: string;
  [key: string]: unknown;
}

export interface InterviewResponse {
  questions: Array<InterviewQuestion | string>;
  category?: string;
  [key: string]: unknown;
}

export type BackendStatus = 'checking' | 'online' | 'offline';
