import { useState } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { API_BASE_URL } from '@/services/api';
import { useCareerLens } from '@/context/CareerLensContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

export function SettingsPage() {
  const { backendStatus, refreshHealth, resetSession, notify } = useCareerLens();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleTest = async () => {
    const ok = await refreshHealth();
    notify({
      type: ok ? 'success' : 'error',
      title: ok ? 'Backend is online' : 'Backend unreachable',
      message: ok
        ? `Successfully reached ${API_BASE_URL}/health`
        : `Could not connect to ${API_BASE_URL}/health`,
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <Card className="p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-headline text-lg font-semibold text-foreground">
              Backend Connection
            </h2>
            <p className="text-sm text-muted mt-1">
              Configured via <code className="font-mono text-secondary-ink">VITE_API_BASE_URL</code>.
            </p>
          </div>
          <Badge
            variant={
              backendStatus === 'online'
                ? 'success'
                : backendStatus === 'offline'
                ? 'danger'
                : 'warning'
            }
          >
            {backendStatus === 'online'
              ? 'Online'
              : backendStatus === 'offline'
              ? 'Offline'
              : 'Checking'}
          </Badge>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <label className="flex-1 flex flex-col gap-1.5">
            <span className="text-xs font-medium text-foreground">API Base URL</span>
            <input
              type="url"
              value={API_BASE_URL}
              readOnly
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface-lowest border border-border text-foreground font-mono text-sm"
            />
          </label>
          <Button onClick={() => void handleTest()}>
            <RefreshCw className="w-4 h-4" />
            <span>Test Connection</span>
          </Button>
        </div>
      </Card>

      <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-lg font-semibold text-foreground">
            Active Session Data
          </h2>
          <p className="text-sm text-muted mt-1">
            Clear the currently loaded resume, job analysis, match report, and interview questions.
          </p>
        </div>
        <Button variant="danger" onClick={() => setConfirmOpen(true)} className="shrink-0">
          <Trash2 className="w-4 h-4" />
          <span>Reset Session</span>
        </Button>
      </Card>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Reset active session?"
        description="This clears your uploaded resume, analyzed job description, match report, and generated interview questions from browser memory."
      >
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              resetSession();
              setConfirmOpen(false);
            }}
          >
            Confirm Reset
          </Button>
        </div>
      </Modal>
    </div>
  );
}
