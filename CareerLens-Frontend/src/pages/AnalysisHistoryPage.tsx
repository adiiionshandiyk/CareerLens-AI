import { useNavigate } from 'react-router-dom';
import { Database, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export function AnalysisHistoryPage() {
  const navigate = useNavigate();

  // Structured for future backend history retrieval integration:
  // When GET /api/v1/history becomes available, fetch records here and render the table.
  const historyRecords: never[] = [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-headline text-xl font-semibold text-foreground">
            Saved Analyses
          </h2>
          <p className="text-sm text-muted">
            Past resume-to-job compatibility reports stored by the backend.
          </p>
        </div>
        <Badge variant="secondary">Endpoint Pending</Badge>
      </div>

      {historyRecords.length === 0 && (
        <Card className="p-10 flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-surface border border-border flex items-center justify-center text-secondary-ink">
            <Database className="w-6 h-6" />
          </div>
          <div className="flex flex-col gap-2 max-w-lg">
            <h3 className="font-headline text-lg font-semibold text-foreground">
              History Retrieval API Not Yet Available
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Your analysis history is saved in the backend database, but the history retrieval
              endpoint is not yet exposed by the API. Once available, past match reports and skill
              trends will appear here automatically.
            </p>
          </div>
          <Button onClick={() => navigate('/job-matcher')}>
            <span>Run New Match Analysis</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Card>
      )}
    </div>
  );
}
