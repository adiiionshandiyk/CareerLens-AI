import { useNavigate } from 'react-router-dom';
import {
  Rocket,
  BarChart3,
  PieChart,
  CheckCircle2,
  MessageSquareText,
  FileUp,
  Briefcase,
  GitCompareArrows,
  Mic,
  Inbox,
} from 'lucide-react';
import { useCareerLens } from '@/context/CareerLensContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatScore } from '@/lib/utils';

export function OverviewPage() {
  const navigate = useNavigate();
  const { sessionStats, matchReport, resume, job } = useCareerLens();

  const avgScore =
    sessionStats.matchScores.length > 0
      ? Math.round(
          sessionStats.matchScores.reduce((a, b) => a + b, 0) /
            sessionStats.matchScores.length
        )
      : null;

  const stats = [
    {
      label: 'Total Analyses',
      value: String(sessionStats.totalAnalyses),
      sub:
        sessionStats.totalAnalyses > 0
          ? 'Completed in this session'
          : 'No analyses run in this session',
      icon: BarChart3,
      color: 'text-primary-ink',
    },
    {
      label: 'Average Match Score',
      value: avgScore !== null ? `${avgScore}%` : '—',
      sub: avgScore !== null ? 'Session average compatibility' : 'Run Job Matcher to calculate',
      icon: PieChart,
      color: 'text-secondary-ink',
    },
    {
      label: 'Skills Matched',
      value: String(sessionStats.lastMatchedSkillsCount),
      sub: matchReport ? 'From latest match report' : 'Awaiting resume & job match',
      icon: CheckCircle2,
      color: 'text-success',
    },
    {
      label: 'Interviews Prepared',
      value: String(sessionStats.interviewsPrepared),
      sub:
        sessionStats.interviewsPrepared > 0
          ? 'Question sets generated'
          : 'Generate questions after matching',
      icon: MessageSquareText,
      color: 'text-warning',
    },
  ];

  const quickActions = [
    {
      title: 'Upload Resume',
      desc: 'Upload a PDF resume to extract skills, experience, and education.',
      to: '/resume-analyzer',
      icon: FileUp,
      accent: 'text-primary-ink hover:border-primary',
    },
    {
      title: 'Analyze Job',
      desc: 'Paste a target job description to structure required competencies.',
      to: '/job-matcher',
      icon: Briefcase,
      accent: 'text-secondary-ink hover:border-secondary',
    },
    {
      title: 'Match Resume',
      desc: 'Compare resume alignment, semantic similarity, and skill gaps.',
      to: '/job-matcher',
      icon: GitCompareArrows,
      accent: 'text-primary-ink hover:border-primary',
    },
    {
      title: 'Prepare Interview',
      desc: 'Generate tailored technical and behavioral interview questions.',
      to: '/interview-prep',
      icon: Mic,
      accent: 'text-secondary-ink hover:border-secondary',
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome Section */}
      <Card className="p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            Your Career Intelligence Starts Here
          </h2>
          <p className="text-base text-muted">
            Analyze your resume, discover skill gaps and prepare for your next opportunity.
          </p>
        </div>
        <Button size="lg" onClick={() => navigate('/resume-analyzer')} className="shrink-0">
          <Rocket className="w-4 h-4" />
          <span>Start New Analysis</span>
        </Button>
      </Card>

      {/* Statistics Cards */}
      <section aria-label="Session Statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className="p-5 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted">{item.label}</span>
                  <Icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <div>
                  <p className="font-headline text-2xl font-semibold text-foreground tabular-nums">
                    {item.value}
                  </p>
                  <p className="text-xs text-outline mt-1">{item.sub}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="flex flex-col gap-4">
        <h3 className="font-headline text-lg font-semibold text-foreground">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.title}
                type="button"
                onClick={() => navigate(action.to)}
                className={`text-left p-5 rounded-xl bg-surface-low border border-border transition-colors duration-150 flex flex-col gap-2 ${action.accent}`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-5 h-5" />
                  <span className="font-semibold text-sm text-foreground">{action.title}</span>
                </div>
                <p className="text-xs text-muted leading-relaxed">{action.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="font-headline text-lg font-semibold text-foreground">Recent Activity</h3>
          <span className="text-xs text-outline">Active Session</span>
        </div>

        {matchReport ? (
          <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Badge variant="success">Match Completed</Badge>
                <span className="text-sm font-semibold text-foreground">
                  {resume?.name || resume?.candidate_name || 'Candidate Resume'} →{' '}
                  {job?.title || 'Target Role'}
                </span>
              </div>
              <p className="text-xs text-muted">
                {matchReport.matched_skills?.length || 0} matched skills •{' '}
                {matchReport.missing_skills?.length || 0} missing skills
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono text-xl font-bold text-primary-ink tabular-nums">
                {formatScore(matchReport.overall_score)}%
              </span>
              <Button variant="secondary" size="sm" onClick={() => navigate('/job-matcher')}>
                View Report
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="p-8 flex flex-col items-center text-center gap-3">
            <div className="w-11 h-11 rounded-full bg-surface border border-border flex items-center justify-center text-outline">
              <Inbox className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              No recent analyses in this session
            </h4>
            <p className="text-sm text-muted max-w-md">
              Upload your PDF resume and analyze a job description to see live compatibility results
              here. Historical retrieval from the backend database is not yet available.
            </p>
          </Card>
        )}
      </section>
    </div>
  );
}
