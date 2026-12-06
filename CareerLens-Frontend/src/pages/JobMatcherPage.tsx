import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileUp,
  Sparkles,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { analyzeJobDescription, analyzeMatch, extractApiError } from '@/services/api';
import { useCareerLens } from '@/context/CareerLensContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatScore } from '@/lib/utils';

export function JobMatcherPage() {
  const navigate = useNavigate();
  const {
    resume,
    resumeFileName,
    job,
    jobDescriptionText,
    setJobSession,
    matchReport,
    setMatchReportSession,
    notify,
  } = useCareerLens();

  const [jdInput, setJdInput] = useState(jobDescriptionText);
  const [analyzingJob, setAnalyzingJob] = useState(false);
  const [matching, setMatching] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleAnalyzeJob = async () => {
    setFormError(null);
    if (!jdInput.trim() || jdInput.trim().length < 20) {
      setFormError('Please paste a complete job description (at least 20 characters).');
      return;
    }

    setAnalyzingJob(true);
    try {
      const analyzed = await analyzeJobDescription(jdInput.trim());
      setJobSession(analyzed, jdInput.trim());
      notify({
        type: 'success',
        title: 'Job description analyzed',
        message: 'Job requirements extracted and ready for matching.',
      });
    } catch (err) {
      const msg = extractApiError(err);
      setFormError(msg);
      notify({ type: 'error', title: 'Job analysis failed', message: msg });
    } finally {
      setAnalyzingJob(false);
    }
  };

  const handleGenerateMatch = async () => {
    if (!resume) {
      notify({
        type: 'error',
        title: 'Resume required',
        message: 'Please upload and analyze a PDF resume first.',
      });
      return;
    }
    if (!job) {
      notify({
        type: 'error',
        title: 'Job analysis required',
        message: 'Please analyze a job description first.',
      });
      return;
    }

    setMatching(true);
    try {
      const report = await analyzeMatch(resume, job);
      setMatchReportSession(report);
      notify({
        type: 'success',
        title: 'Match report generated',
        message: `Overall compatibility score: ${formatScore(report.overall_score)}%`,
      });
    } catch (err) {
      const msg = extractApiError(err);
      notify({ type: 'error', title: 'Matching failed', message: msg });
    } finally {
      setMatching(false);
    }
  };

  const overallPct = matchReport ? formatScore(matchReport.overall_score) : 0;
  const semanticPct = matchReport ? formatScore(matchReport.semantic_similarity) : 0;
  const skillPct = matchReport ? formatScore(matchReport.skill_match_percentage) : 0;

  const pieData = [
    { name: 'Match', value: overallPct },
    { name: 'Gap', value: Math.max(0, 100 - overallPct) },
  ];

  const barData = [
    { metric: 'Overall', score: overallPct },
    { metric: 'Semantic', score: semanticPct },
    { metric: 'Skills', score: skillPct },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Step 1 & Step 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Step 1: Resume Selection */}
        <Card className="lg:col-span-5 p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-secondary-ink">STEP 1 — RESUME</span>
              <Badge variant={resume ? 'success' : 'warning'}>
                {resume ? 'Selected' : 'Missing'}
              </Badge>
            </div>

            {resume ? (
              <div className="p-4 rounded-lg bg-surface border border-border flex flex-col gap-1">
                <p className="text-sm font-semibold text-foreground">
                  {resume.name || resume.candidate_name || 'Parsed Candidate'}
                </p>
                {resume.email && (
                  <p className="font-mono text-xs text-outline">{resume.email}</p>
                )}
                <p className="text-xs text-muted mt-1">
                  {resumeFileName || 'Active resume'} • {resume.skills?.length || 0} skills
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-surface border border-dashed border-border text-sm text-muted">
                No resume uploaded yet. Upload a PDF resume to enable matching.
              </div>
            )}
          </div>

          <Button variant="secondary" onClick={() => navigate('/resume-analyzer')}>
            <FileUp className="w-4 h-4" />
            <span>{resume ? 'Upload Another Resume' : 'Upload Resume'}</span>
          </Button>
        </Card>

        {/* Step 2: Job Description */}
        <Card className="lg:col-span-7 p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-primary-ink">STEP 2 — JOB DESCRIPTION</span>
            {job && <Badge variant="primary">Job Analyzed</Badge>}
          </div>

          <textarea
            rows={5}
            value={jdInput}
            onChange={(e) => setJdInput(e.target.value)}
            aria-label="Job description"
            placeholder="Paste the full target job description here..."
            className="w-full p-3.5 rounded-lg bg-surface-lowest border border-border text-foreground placeholder-outline text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />

          {formError && <p className="text-xs text-danger">{formError}</p>}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => void handleAnalyzeJob()}
              disabled={analyzingJob}
            >
              <span>{analyzingJob ? 'Analyzing Job...' : 'Analyze Job'}</span>
            </Button>

            {job && (
              <Button
                onClick={() => void handleGenerateMatch()}
                disabled={matching || !resume}
              >
                <Sparkles className="w-4 h-4" />
                <span>{matching ? 'Generating Report...' : 'Generate Match Report'}</span>
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Loading Skeleton */}
      {matching && (
        <Card className="p-6 flex flex-col gap-4">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-44" />
            <Skeleton className="h-44 md:col-span-2" />
          </div>
        </Card>
      )}

      {/* Match Report UI */}
      {!matching && matchReport && (
        <Card className="p-6 lg:p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-xl font-semibold text-foreground">
                Compatibility Match Report
              </h2>
              <p className="text-xs text-muted flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-secondary-ink shrink-0" />
                <span>
                  This match score is an estimated compatibility indicator, not a guaranteed hiring
                  probability.
                </span>
              </p>
            </div>
            <Button variant="secondary" onClick={() => navigate('/interview-prep')}>
              <MessageSquare className="w-4 h-4" />
              <span>Generate Interview Questions</span>
            </Button>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Circular Overall Score */}
            <div className="md:col-span-4 p-5 rounded-xl bg-surface border border-border flex flex-col items-center gap-2">
              <div className="w-40 h-40 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      innerRadius={52}
                      outerRadius={68}
                      startAngle={90}
                      endAngle={-270}
                      stroke="none"
                    >
                      <Cell fill="#7C3AED" />
                      <Cell fill="#262A35" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="font-headline text-2xl font-bold text-foreground tabular-nums">
                    {overallPct}%
                  </span>
                  <span className="text-xs text-outline">Overall Match</span>
                </div>
              </div>
              <p className="text-xs text-muted text-center">
                Weighted resume-to-job alignment
              </p>
            </div>

            {/* Breakdown Bar Chart + Numeric Cards */}
            <div className="md:col-span-8 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-surface border border-border flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted">Semantic Similarity</span>
                    <span className="font-mono text-base font-semibold text-secondary-ink tabular-nums">
                      {semanticPct}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-highest overflow-hidden">
                    <div
                      className="h-full bg-secondary rounded-full"
                      style={{ width: `${semanticPct}%` }}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-surface border border-border flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted">Skill Match Percentage</span>
                    <span className="font-mono text-base font-semibold text-primary-ink tabular-nums">
                      {skillPct}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-highest overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${skillPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="h-36 p-3 rounded-xl bg-surface border border-border">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} layout="vertical" margin={{ left: 10, right: 20 }}>
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis
                      type="category"
                      dataKey="metric"
                      width={70}
                      tick={{ fill: '#CCC3D8', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#171B26',
                        borderColor: '#4A4455',
                        borderRadius: '8px',
                        color: '#DFE2F1',
                      }}
                    />
                    <Bar dataKey="score" fill="#03B5D3" radius={[0, 6, 6, 0]} barSize={16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Matched & Missing Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-surface border border-border flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" />
                <span>Matched Skills ({matchReport.matched_skills?.length || 0})</span>
              </h3>
              {matchReport.matched_skills && matchReport.matched_skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {matchReport.matched_skills.map((skill, idx) => (
                    <Badge key={`${skill}-${idx}`} variant="success">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-outline">No direct skill matches reported.</p>
              )}
            </div>

            <div className="p-5 rounded-xl bg-surface border border-border flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-warning" />
                <span>Missing Skills ({matchReport.missing_skills?.length || 0})</span>
              </h3>
              {matchReport.missing_skills && matchReport.missing_skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {matchReport.missing_skills.map((skill, idx) => (
                    <Badge key={`${skill}-${idx}`} variant="warning">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-outline">No missing skills identified.</p>
              )}
            </div>
          </div>

          {/* Explanation & Recommendations */}
          {matchReport.explanation && (
            <div className="p-5 rounded-xl bg-surface border border-border flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-foreground">Result Explanation</h3>
              <p className="text-sm text-muted leading-relaxed">{matchReport.explanation}</p>
            </div>
          )}

          <div className="p-5 rounded-xl bg-surface border border-border flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-foreground">
              Personalized Recommendations
            </h3>
            {matchReport.recommendations && matchReport.recommendations.length > 0 ? (
              <ul className="flex flex-col gap-2 text-sm text-muted">
                {matchReport.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 text-primary-ink shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-outline">No additional recommendations returned.</p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
