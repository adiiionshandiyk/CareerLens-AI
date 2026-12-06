import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  AlertCircle,
  ArrowRight,
  Code2,
  Award,
  Briefcase,
  GraduationCap,
  FolderKanban,
} from 'lucide-react';
import { uploadResume, extractApiError } from '@/services/api';
import { useCareerLens } from '@/context/CareerLensContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';

export function ResumeAnalyzerPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { resume, resumeFileName, setResumeSession, notify } = useCareerLens();

  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setError(null);

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      const msg = 'Invalid file format. Please upload a PDF (.pdf) resume.';
      setError(msg);
      notify({ type: 'error', title: 'Invalid file type', message: msg });
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      const data = await uploadResume(file, (pct) => setProgress(pct));
      setResumeSession(data, file.name);
      notify({
        type: 'success',
        title: 'Resume analyzed',
        message: `${file.name} was parsed successfully.`,
      });
    } catch (err) {
      const msg = extractApiError(err);
      setError(msg);
      notify({ type: 'error', title: 'Upload failed', message: msg });
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const candidateName = resume?.name || resume?.candidate_name || 'Not detected';

  return (
    <div className="flex flex-col gap-8">
      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`p-8 rounded-2xl bg-surface-low border-2 border-dashed transition-colors flex flex-col items-center text-center gap-4 ${
          dragging ? 'border-primary bg-surface' : 'border-border hover:border-outline'
        }`}
      >
        <div className="w-12 h-12 rounded-full bg-surface border border-border flex items-center justify-center text-primary-ink">
          <UploadCloud className="w-6 h-6" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-lg font-semibold text-foreground">
            Upload PDF Resume
          </h2>
          <p className="text-sm text-muted">
            Drag and drop your PDF resume here, or browse from your device.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
            e.target.value = '';
          }}
        />

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            <FileText className="w-4 h-4" />
            <span>{uploading ? 'Analyzing Resume...' : 'Browse Files'}</span>
          </Button>
          <span className="text-xs text-outline">PDF only • Stored in active session</span>
        </div>

        {uploading && (
          <div className="w-full max-w-md flex flex-col gap-2 pt-2">
            <div className="flex justify-between text-xs text-muted font-mono">
              <span>{progress < 100 ? 'Uploading PDF...' : 'Extracting resume entities...'}</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-highest overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-danger-container text-danger-foreground text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Loading Skeleton */}
      {uploading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-44 md:col-span-3" />
        </div>
      )}

      {/* Parsed Resume Output */}
      {!uploading && resume && (
        <section className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h3 className="font-headline text-lg font-semibold text-foreground">
                Extracted Candidate Profile
              </h3>
              <Badge variant="success">
                {resumeFileName ? `Parsed: ${resumeFileName}` : 'Ready for Job Matcher'}
              </Badge>
            </div>
            <Button variant="secondary" onClick={() => navigate('/job-matcher')}>
              <span>Continue to Job Matcher</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5 flex flex-col gap-1.5">
              <span className="text-xs text-outline">Candidate Name</span>
              <p className="font-headline text-base font-semibold text-foreground">
                {candidateName}
              </p>
            </Card>
            <Card className="p-5 flex flex-col gap-1.5">
              <span className="text-xs text-outline">Email</span>
              <p className="font-mono text-sm text-foreground break-all">
                {resume.email || 'Not detected'}
              </p>
            </Card>
            <Card className="p-5 flex flex-col gap-1.5">
              <span className="text-xs text-outline">Phone</span>
              <p className="font-mono text-sm text-foreground">
                {resume.phone || 'Not detected'}
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="p-6 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-primary-ink" />
                <h4 className="font-semibold text-sm text-foreground">Skills</h4>
              </div>
              {resume.skills && resume.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {resume.skills.map((skill, idx) => (
                    <Badge key={`${skill}-${idx}`}>{skill}</Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-outline">No skills extracted.</p>
              )}
            </Card>

            <Card className="p-6 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-secondary-ink" />
                <h4 className="font-semibold text-sm text-foreground">Certifications</h4>
              </div>
              {resume.certifications && resume.certifications.length > 0 ? (
                <ul className="flex flex-col gap-2 text-sm text-muted">
                  {resume.certifications.map((cert, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-secondary-ink shrink-0" />
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-outline">No certifications listed.</p>
              )}
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary-ink" />
                <h4 className="font-semibold text-sm text-foreground">Experience</h4>
              </div>
              {resume.experience && resume.experience.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {resume.experience.map((exp, idx) =>
                    typeof exp === 'string' ? (
                      <p key={idx} className="text-sm text-muted">
                        {exp}
                      </p>
                    ) : (
                      <div key={idx} className="flex flex-col gap-0.5 border-b border-border/50 pb-2 last:border-0 last:pb-0">
                        <p className="text-sm font-medium text-foreground">
                          {exp.title || exp.role || 'Role'}
                          {exp.company || exp.organization
                            ? ` — ${exp.company || exp.organization}`
                            : ''}
                        </p>
                        {(exp.duration || exp.period) && (
                          <p className="text-xs text-outline">{exp.duration || exp.period}</p>
                        )}
                        {exp.description && (
                          <p className="text-xs text-muted mt-1">{exp.description}</p>
                        )}
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p className="text-sm text-outline">No experience entries extracted.</p>
              )}
            </Card>

            <Card className="p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-secondary-ink" />
                <h4 className="font-semibold text-sm text-foreground">Education</h4>
              </div>
              {resume.education && resume.education.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {resume.education.map((edu, idx) =>
                    typeof edu === 'string' ? (
                      <p key={idx} className="text-sm text-muted">
                        {edu}
                      </p>
                    ) : (
                      <div key={idx} className="flex flex-col gap-0.5">
                        <p className="text-sm font-medium text-foreground">
                          {edu.degree || edu.field || 'Degree'}
                        </p>
                        {(edu.institution || edu.school) && (
                          <p className="text-xs text-muted">{edu.institution || edu.school}</p>
                        )}
                        {(edu.year || edu.period) && (
                          <p className="text-xs text-outline">{edu.year || edu.period}</p>
                        )}
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p className="text-sm text-outline">No education entries extracted.</p>
              )}
            </Card>

            <Card className="p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-warning" />
                <h4 className="font-semibold text-sm text-foreground">Projects</h4>
              </div>
              {resume.projects && resume.projects.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {resume.projects.map((proj, idx) =>
                    typeof proj === 'string' ? (
                      <p key={idx} className="text-sm text-muted">
                        {proj}
                      </p>
                    ) : (
                      <div key={idx} className="flex flex-col gap-0.5">
                        <p className="text-sm font-medium text-foreground">
                          {proj.name || proj.title || 'Project'}
                        </p>
                        {proj.description && (
                          <p className="text-xs text-muted">{proj.description}</p>
                        )}
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p className="text-sm text-outline">No projects extracted.</p>
              )}
            </Card>
          </div>
        </section>
      )}
    </div>
  );
}
