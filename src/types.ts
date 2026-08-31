/**
 * ScamShield AI — Global TypeScript Interfaces & Types
 */

export type PageId = 'home' | 'report' | 'dashboard' | 'learn' | 'emergency' | 'how' | 'privacy';

export type ContentType = 'auto' | 'url' | 'email' | 'sms' | 'job' | 'product' | 'screenshot' | 'pdf' | 'document' | 'file' | 'folder';

export type AnalysisMode = 'quick' | 'deep';

export type RiskSeverity = 'low' | 'caution' | 'suspicious' | 'high' | 'critical';

export interface RiskLevelInfo {
  level: RiskSeverity;
  label: string;
  color: string;
  badgeBg: string;
  borderColor: string;
  textColor: string;
  description: string;
}

export interface SignalItem {
  signal: string;
  finding: string;
  risk: 'safe' | 'low' | 'medium' | 'high';
  score?: number;
  quote?: string | null;
}

export interface EvidenceItem {
  title: string;
  quote?: string | null;
  explanation: string;
  riskLevel: 'safe' | 'low' | 'medium' | 'high';
}

export interface ActionItem {
  title: string;
  description: string;
}

export interface DocumentMetadata {
  fileName?: string;
  fileSize?: number;
  formattedSize?: string;
  mimeType?: string;
  extension?: string;
  isPdf?: boolean;
  pageCount?: number;
  detectedAuthority?: string;
  sourcePath?: string;
  sha256Hash?: string;
  creationTimestamp?: string;
}

export interface ForensicProcedureReport {
  fileAndMetadata?: {
    fileName: string;
    fileSizeFormatted: string;
    mimeType: string;
    sha256Checksum?: string;
    pageCount?: number;
    integrityStatus: 'verified' | 'suspicious' | 'tampered';
    notes?: string;
  };
  ocrExtraction?: {
    extractedWordCount: number;
    languageDetected: string;
    confidenceScore: number;
    sampleSnippet: string;
  };
  documentStructure?: {
    hasHeader: boolean;
    hasOfficialSeals: boolean;
    sealAuthenticity: 'authentic' | 'questionable' | 'counterfeit' | 'none';
    referenceNumber?: string;
    hasSignatureBlock: boolean;
    formalLegalClausesFound: string[];
  };
  visualLayoutAnalysis?: {
    fontConsistency: 'uniform' | 'mismatched' | 'forged_overlay';
    distortionScore: number; // 0-100
    lowResArtifactsDetected: boolean;
    watermarkForged: boolean;
    layoutAnomalies: string[];
  };
  companyContactVerification?: {
    claimedOrganization: string;
    isRegisteredAuthority: boolean;
    domainVerification: 'verified' | 'unverified' | 'spoofed' | 'unregistered';
    paymentBeneficiaryMismatch: boolean;
    verifiedHotlines: string[];
  };
  suspiciousPatternDetection?: {
    urgencyTrap: boolean;
    digitalArrestExtortion: boolean;
    credentialHarvesting: boolean;
    advanceFeeTrap: boolean;
    escrowAccountReroute: boolean;
    detectedPatterns: string[];
  };
  aiReasoning?: {
    modelEngine: string;
    primaryFindings: string[];
    syntheticVerdict: string;
  };
  riskScoreAndEvidence?: {
    finalScore: number;
    confidence: number;
    severity: RiskSeverity;
    topRiskFactors: string[];
  };
}

export interface DetectedDateItem {
  rawText: string;
  parsedDate?: string;
  temporalRelation: 'past' | 'today' | 'future' | 'invalid';
  diffDays: number;
  formattedRelative: string;
  contextRole: 'issuance_date' | 'expiry_date' | 'due_date' | 'event_date' | 'deadline' | 'timestamp' | 'other';
  suspicionStatus: 'normal' | 'expired_threat' | 'anachronistic_future' | 'impossible_backdate';
  notes: string;
}

export interface RealTimeTemporalReport {
  currentSystemTime: string;
  currentFormattedDate: string;
  datesFound: DetectedDateItem[];
  temporalVerdict: 'consistent' | 'warning' | 'anachronistic_anomaly' | 'none_detected';
  summary: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface EntityGroundingVerification {
  query: string;
  entityName: string;
  claimedDomainOrContact?: string;
  verificationStatus:
    | 'verified_legitimate'
    | 'impersonation_risk'
    | 'known_scam_alert'
    | 'unregistered_suspicious'
    | 'inconclusive';
  summary: string;
  officialDomain?: string;
  officialContacts?: string[];
  regulatorAlerts?: string[];
  riskAssessment: string;
  sources: GroundingSource[];
  modelUsed?: string;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: number;
  modelUsed?: string;
  isHighRiskProtocol?: boolean;
  suggestedActions?: string[];
  groundingSources?: GroundingSource[];
}

export interface AnalysisResult {
  id: string;
  score: number;
  level: RiskLevelInfo;
  confidence: number;
  type: ContentType;
  contentTypeDetected?: string;
  signals: SignalItem[];
  evidence: EvidenceItem[];
  reasoning: string;
  actions: ActionItem[];
  verificationSteps: string[];
  riskSummary: string;
  extractedText?: string | null;
  inputText: string;
  timestamp: number;
  isLikelySafe: boolean;
  usedAi?: boolean;
  engineUsed?: string;
  documentMeta?: DocumentMetadata;
  forensicProcedure?: ForensicProcedureReport;
  temporalAnalysis?: RealTimeTemporalReport;
  entityGrounding?: EntityGroundingVerification;
}

export interface ScannedFileItem {
  id: string;
  file?: File;
  name: string;
  relativePath: string;
  size: number;
  formattedSize: string;
  mimeType: string;
  extension: string;
  category: 'pdf' | 'image' | 'document' | 'text' | 'archive' | 'other';
  status: 'idle' | 'analyzing' | 'done' | 'error';
  base64?: string;
  textContent?: string;
  previewUrl?: string;
  result?: AnalysisResult;
  error?: string;
}

export interface FolderScanSummary {
  folderName: string;
  totalFiles: number;
  scannedCount: number;
  threatCount: number;
  safeCount: number;
  averageRiskScore: number;
  highestRiskScore: number;
  highestRiskFile?: string;
  categoriesDetected: string[];
  isScanning: boolean;
}

export interface HistoryEntry {
  id: string;
  inputPreview: string;
  fullText: string;
  type: ContentType;
  score: number;
  riskLevel: RiskSeverity;
  timestamp: number;
  result: AnalysisResult;
}

export interface ScamCategory {
  id: string;
  icon: string;
  title: string;
  desc: string;
  tags: string[];
  detail: string;
  redFlags: string[];
  realExample: string;
  prevention: string[];
}

export interface EmergencyGuideStep {
  title: string;
  desc: string;
  urgent?: boolean;
  link?: {
    url: string;
    label: string;
    isTel?: boolean;
  };
}

export interface EmergencySituation {
  id: string;
  title: string;
  icon: string;
  summary: string;
  steps: EmergencyGuideStep[];
}

export interface AppSettings {
  enable3dBackground: boolean;
  backgroundParticleDensity: 'low' | 'medium' | 'high';
  autoMaskPii: boolean;
  preferredModel: string;
  analysisMode: AnalysisMode;
  cloudSyncEnabled?: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'sentinel_analyst' | 'enterprise_security' | 'cyber_investigator' | 'threat_researcher';
  clearanceLevel: string;
  avatarUrl?: string;
  cloudSyncEnabled: boolean;
  lastLogin: number;
  scanCount: number;
  threatsNeutralized: number;
  createdAt: number;
  rememberMe: boolean;
}

export interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  cloudSyncStatus: 'synced' | 'syncing' | 'offline' | 'error';
  lastSyncedAt: number | null;
}
