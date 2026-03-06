import { AuditResult } from '../types';
import { ScoreCard } from './ScoreCard';
import { SOPChecklist } from './SOPChecklist';

interface AuditResultsProps {
  results: AuditResult;
}

export function AuditResults({ results }: AuditResultsProps) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ScoreCard
          title="SEO Audit"
          description="Traditional Search Ranking"
          score={results.seo_audit.score}
          findings={results.seo_audit.findings}
          missing={results.seo_audit.missing}
          delay={0.1}
        />
        <ScoreCard
          title="AEO Audit"
          description="Answer Engine Optimization"
          score={results.aeo_audit.score}
          findings={results.aeo_audit.findings}
          missing={results.aeo_audit.missing}
          delay={0.2}
        />
        <ScoreCard
          title="AIO Audit"
          description="AI Overview Optimization"
          score={results.aio_audit.score}
          findings={results.aio_audit.findings}
          missing={results.aio_audit.missing}
          delay={0.3}
        />
      </div>

      <SOPChecklist steps={results.sop} />
    </div>
  );
}
