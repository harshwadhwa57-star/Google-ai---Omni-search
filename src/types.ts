export interface AuditResult {
  seo_audit: {
    score: number;
    findings: string[];
    missing: string[];
  };
  aeo_audit: {
    score: number;
    findings: string[];
    missing: string[];
  };
  aio_audit: {
    score: number;
    findings: string[];
    missing: string[];
  };
  sop: {
    step: string;
    action: string;
    example: string;
  }[];
}

export interface AuditInput {
  url: string;
  keywords: string;
  audience: string;
  content?: string; // Optional raw content if URL fails or user pastes text
}
