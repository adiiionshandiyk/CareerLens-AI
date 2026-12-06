import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Check, RefreshCw, MessageSquare, AlertCircle } from 'lucide-react';
import { generateInterviewQuestions, extractApiError } from '@/services/api';
import { useCareerLens } from '@/context/CareerLensContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import type { InterviewQuestion } from '@/types/api';

function normalizeQuestions(
  raw: Array<InterviewQuestion | string> | undefined,
  fallbackCategory?: string
): InterviewQuestion[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    if (typeof item === 'string') {
      return { question: item, category: fallbackCategory || 'Technical' };
    }
    return {
      question: item.question || String(item),
      category: item.category || fallbackCategory || 'Technical',
    };
  });
}

export function InterviewPrepPage() {
  const navigate = useNavigate();
  const { resume, job, interviewData, setInterviewSession, notify } = useCareerLens();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!resume || !job) {
      notify({
        type: 'error',
        title: 'Resume and job required',
        message: 'Upload a resume and analyze a job description first.',
      });
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const data = await generateInterviewQuestions(resume, job);
      setInterviewSession(data);
      notify({
        type: 'success',
        title: 'Interview questions ready',
        message: 'Tailored questions generated for your target role.',
      });
    } catch (err) {
      const msg = extractApiError(err);
      setError(msg);
      notify({ type: 'error', title: 'Generation failed', message: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      notify({ type: 'info', title: 'Copied to clipboard' });
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      notify({ type: 'error', title: 'Clipboard unavailable' });
    }
  };

  const questions = normalizeQuestions(
    interviewData?.questions,
    interviewData?.category
  ).slice(0, 5);

  const technical = questions.filter((q) =>
    q.category.toLowerCase().includes('tech')
  );
  const behavioral = questions.filter(
    (q) => !q.category.toLowerCase().includes('tech')
  );

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-xl font-semibold text-foreground">
            Tailored Interview Questions
          </h2>
          <p className="text-sm text-muted">
            Generate five role-specific technical and behavioral questions from your active resume
            and job analysis.
          </p>
        </div>

        <Button
          onClick={() => void handleGenerate()}
          disabled={loading || !resume || !job}
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>
            {loading
              ? 'Generating Questions...'
              : questions.length > 0
              ? 'Regenerate Questions'
              : 'Generate Questions'}
          </span>
        </Button>
      </Card>

      {(!resume || !job) && (
        <Card className="p-8 flex flex-col items-center text-center gap-3">
          <MessageSquare className="w-8 h-8 text-outline" />
          <h3 className="text-base font-semibold text-foreground">
            Resume and Job Analysis Required
          </h3>
          <p className="text-sm text-muted max-w-md">
            Complete the Resume Analyzer and Job Matcher steps first so the AI can tailor interview
            questions to your profile and target role.
          </p>
          <div className="flex gap-3 pt-1">
            {!resume && (
              <Button variant="secondary" onClick={() => navigate('/resume-analyzer')}>
                Go to Resume Analyzer
              </Button>
            )}
            <Button onClick={() => navigate('/job-matcher')}>Go to Job Matcher</Button>
          </div>
        </Card>
      )}

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-danger-container text-danger-foreground text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      )}

      {!loading && questions.length > 0 && (
        <div className="flex flex-col gap-6">
          {technical.length > 0 && (
            <section className="flex flex-col gap-3">
              <h3 className="font-headline text-base font-semibold text-foreground">
                Technical Questions
              </h3>
              {technical.map((q, idx) => (
                <Card
                  key={`tech-${idx}`}
                  className="p-5 flex items-start justify-between gap-4"
                >
                  <div className="flex flex-col gap-2">
                    <Badge variant="secondary" className="self-start">
                      {q.category}
                    </Badge>
                    <p className="text-sm text-foreground leading-relaxed">{q.question}</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleCopy(q.question, idx)}
                    aria-label="Copy question"
                    className="shrink-0"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-success" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </Button>
                </Card>
              ))}
            </section>
          )}

          {behavioral.length > 0 && (
            <section className="flex flex-col gap-3">
              <h3 className="font-headline text-base font-semibold text-foreground">
                Behavioral & Role Questions
              </h3>
              {behavioral.map((q, idx) => {
                const globalIdx = idx + technical.length;
                return (
                  <Card
                    key={`beh-${idx}`}
                    className="p-5 flex items-start justify-between gap-4"
                  >
                    <div className="flex flex-col gap-2">
                      <Badge variant="primary" className="self-start">
                        {q.category}
                      </Badge>
                      <p className="text-sm text-foreground leading-relaxed">{q.question}</p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => void handleCopy(q.question, globalIdx)}
                      aria-label="Copy question"
                      className="shrink-0"
                    >
                      {copiedIdx === globalIdx ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-success" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </Button>
                  </Card>
                );
              })}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
