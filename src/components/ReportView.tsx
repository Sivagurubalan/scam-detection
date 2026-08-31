/**
 * ScamShield AI — Evidence-Based Risk Assessment & Verification Report
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ExternalLink,
  PhoneCall,
  Share2,
  Copy,
  Download,
  RotateCcw,
  Sparkles,
  Info,
  Check,
  Building,
  FileText,
  Folder,
  Microscope,
  Cpu,
  Layers,
  Fingerprint,
  FileCheck,
  Search,
  Lock,
  Clock,
  Calendar,
  CalendarCheck,
  CalendarX,
  History,
  Hourglass,
  MessageSquare,
  Globe,
  Radio,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AnalysisResult, PageId } from '../types';
import { EntityVerificationCard } from './EntityVerificationCard';

interface ReportViewProps {
  result: AnalysisResult;
  onNavigate: (page: PageId) => void;
  onAnalyzeAnother: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error' | 'warn') => void;
  onOpenChatbot?: (context?: any) => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  result,
  onNavigate,
  onAnalyzeAnother,
  onShowToast,
  onOpenChatbot,
}) => {
  const [openEvidenceIndex, setOpenEvidenceIndex] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);

  const {
    score,
    level,
    confidence,
    type,
    contentTypeDetected,
    signals,
    evidence,
    reasoning,
    actions,
    verificationSteps,
    riskSummary,
    inputText,
    timestamp,
    usedAi,
  } = result;

  // SVG Gauge calculations
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const handleCopyReport = async () => {
    const reportText = `🛡️ ScamShield AI Risk Assessment
Verdict: ${level.label} (Risk Score: ${score}/100)
Confidence: ${confidence}%
Type: ${contentTypeDetected || type.toUpperCase()}
Summary: ${riskSummary}
Date: ${new Date(timestamp).toLocaleString()}

Key Signals:
${signals.map(s => `• [${s.risk.toUpperCase()}] ${s.signal}: ${s.finding}`).join('\n')}

Reasoning:
${reasoning}

Verified via ScamShield AI.`;

    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      onShowToast('Full risk report copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onShowToast('Could not copy report to clipboard', 'error');
    }
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `scamshield-report-${result.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    onShowToast('Report JSON downloaded', 'info');
  };

  const handleShare = () => {
    if (score <= 20) {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
    handleCopyReport();
  };

  return (
    <div className="min-h-[calc(100vh-64px)] pb-24 pt-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onAnalyzeAnother}
          id="report-back-btn"
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#E0D8D0] border border-white/[0.08] text-xs font-medium transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Analyze Another</span>
        </button>

        <div className="flex items-center gap-2">
          {onOpenChatbot && (
            <button
              onClick={() =>
                onOpenChatbot({
                  riskScore: score,
                  threatType: contentTypeDetected || type,
                  riskSummary,
                  extractedText: result.extractedText || inputText,
                })
              }
              id="report-chatbot-btn"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#C5A059] hover:bg-[#D4B069] text-black font-semibold text-xs transition-all shadow-md shadow-[#C5A059]/20"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Protocol Advisor</span>
            </button>
          )}
          <button
            onClick={handleCopyReport}
            id="report-copy-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#E0D8D0] border border-white/[0.08] text-xs font-medium transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#C5A059]" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            onClick={handleExportJson}
            id="report-export-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#E0D8D0] border border-white/[0.08] text-xs font-medium transition-all"
          >
            <Download className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={handleShare}
            id="report-share-btn"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#C5A059]/15 hover:bg-[#C5A059]/25 text-[#E5C378] border border-[#C5A059]/35 text-xs font-medium transition-all shadow-sm shadow-[#C5A059]/10"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share Report</span>
          </button>
        </div>
      </div>

      {/* High-Risk Gemini Protocol Advisor Rapid Awareness Banner */}
      {score >= 40 && onOpenChatbot && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-red-950/70 via-red-900/40 to-[#12100E] border border-red-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 shrink-0">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/30">
                  {score >= 70 ? 'High Risk Threat Detected' : 'Suspicious Threat Flagged'}
                </span>
                <span className="text-xs text-[#A09890] font-mono">Gemini Emergency Advisor</span>
              </div>
              <h4 className="text-sm font-bold text-[#F3EFEA] mt-1">
                Initiate Immediate Incident Containment & Protocol Awareness
              </h4>
              <p className="text-xs text-red-200/80 mt-0.5">
                Interact with the ScamShield Gemini Protocol Chatbot for step-by-step guidance on freezing accounts, disconnecting calls, and filing cybercrime reports.
              </p>
            </div>
          </div>

          <button
            onClick={() =>
              onOpenChatbot({
                riskScore: score,
                threatType: contentTypeDetected || type,
                riskSummary,
                extractedText: result.extractedText || inputText,
              })
            }
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shrink-0 transition-all shadow-lg shadow-red-600/30 hover:scale-[1.02]"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Launch Protocol Advisor</span>
          </button>
        </div>
      )}

      {/* Main Risk Header Hero Card */}
      <div
        id="report-risk-header"
        className="relative rounded-2xl p-6 sm:p-8 backdrop-blur-2xl border transition-all duration-300 overflow-hidden shadow-2xl"
        style={{
          backgroundColor: '#0A0A0A',
          borderColor: level.borderColor,
          boxShadow: `0 0 45px -10px ${level.badgeBg}`,
        }}
      >
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8">
          
          {/* Animated 0-100 SVG Risk Gauge */}
          <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={radius}
                className="text-white/[0.06]"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                stroke={level.color}
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-heading font-black text-3xl leading-none text-[#F3EFEA] tracking-tight">
                {score}
              </span>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#A09890] mt-0.5">
                / 100 Risk
              </span>
            </div>
          </div>

          {/* Risk Title & Meta Details */}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider border shadow-sm"
              style={{
                backgroundColor: level.badgeBg,
                borderColor: level.borderColor,
                color: level.textColor,
              }}
            >
              {score > 60 ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              <span>{level.label}</span>
            </div>

            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#F3EFEA] leading-snug">
              {contentTypeDetected || (type === 'url' ? 'Suspicious Website URL' : 'Content Threat Analysis')}
            </h2>

            <p className="text-sm text-[#A09890] leading-relaxed max-w-2xl">
              {riskSummary}
            </p>

            {/* Quick Metrics Bar */}
            <div className="pt-3 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#A09890] border-t border-white/[0.06]">
              <div>
                <span>Confidence: </span>
                <strong className="text-[#F3EFEA]">{confidence}%</strong>
              </div>
              <div>
                <span>Threat Signals: </span>
                <strong className="text-[#F3EFEA]">{signals.length} detected</strong>
              </div>
              <div>
                <span>Engine: </span>
                <strong className="text-[#C5A059] font-mono text-[11px]">{usedAi ? 'Gemini 3.7 + Heuristics' : 'Multi-Rule Matrix'}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Crisis Callout if High/Critical Risk */}
      {score > 60 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-red-950/70 to-[#18090c] border border-red-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl shadow-red-950/40 animate-pulse-glow">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-400 shrink-0 border border-red-500/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-red-200">Already interacted or sent funds?</h4>
              <p className="text-xs text-red-300/80">Every minute counts. Follow our rapid emergency recovery guide.</p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('emergency')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shrink-0 transition-all shadow-lg shadow-red-600/30"
          >
            <span>Open Emergency Playbook</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 8-Stage Forensic Procedure Audit Card */}
      {result.forensicProcedure && (
        <div className="rounded-2xl bg-[#0A0A0A]/95 border border-[#C5A059]/40 p-5 sm:p-6 space-y-5 shadow-2xl shadow-[#C5A059]/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/30 text-[#E5C378]">
                <Microscope className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-[#F3EFEA] flex items-center gap-2">
                  8-Stage Forensic Pipeline Audit
                </h3>
                <p className="text-xs text-[#A09890]">
                  End-to-end multi-layered verification report generated by ScamShield AI
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/60 border border-[#C5A059]/30 font-mono text-[11px] text-[#E5C378]">
                <Cpu className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>{result.engineUsed || 'NVIDIA NIM Llama 3.2 Vision'}</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Stage 1: File & Metadata */}
            <div className="p-4 rounded-xl bg-[#050505] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#F3EFEA] flex items-center gap-1.5">
                  <Fingerprint className="w-4 h-4 text-[#C5A059]" />
                  1. File & Metadata Analysis
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    result.forensicProcedure.fileAndMetadata?.integrityStatus === 'verified'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}
                >
                  {result.forensicProcedure.fileAndMetadata?.integrityStatus}
                </span>
              </div>
              <div className="space-y-1 text-[#A09890] font-mono text-[11px]">
                <p>File: <span className="text-[#E0D8D0]">{result.forensicProcedure.fileAndMetadata?.fileName}</span></p>
                <p>Format: <span className="text-[#E0D8D0]">{result.forensicProcedure.fileAndMetadata?.mimeType}</span> ({result.forensicProcedure.fileAndMetadata?.fileSizeFormatted})</p>
                <p className="truncate">Checksum: <span className="text-[#C5A059]">{result.forensicProcedure.fileAndMetadata?.sha256Checksum}</span></p>
              </div>
            </div>

            {/* Stage 2: OCR & Text Extraction */}
            <div className="p-4 rounded-xl bg-[#050505] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#F3EFEA] flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#C5A059]" />
                  2. OCR & Text Extraction
                </span>
                <span className="px-2 py-0.5 rounded bg-[#C5A059]/10 text-[#E5C378] text-[10px] font-mono border border-[#C5A059]/20">
                  {result.forensicProcedure.ocrExtraction?.confidenceScore}% OCR Confidence
                </span>
              </div>
              <p className="text-[#A09890]">
                Extracted <strong className="text-[#E0D8D0]">{result.forensicProcedure.ocrExtraction?.extractedWordCount} words</strong> in {result.forensicProcedure.ocrExtraction?.languageDetected}.
              </p>
              <div className="p-2 rounded bg-black/50 border border-white/5 font-mono text-[10px] text-[#C5A059] truncate">
                "{result.forensicProcedure.ocrExtraction?.sampleSnippet}"
              </div>
            </div>

            {/* Stage 3: Document Structure & Seals */}
            <div className="p-4 rounded-xl bg-[#050505] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#F3EFEA] flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-[#C5A059]" />
                  3. Structure & Seals
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    result.forensicProcedure.documentStructure?.sealAuthenticity === 'counterfeit'
                      ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  Seal: {result.forensicProcedure.documentStructure?.sealAuthenticity}
                </span>
              </div>
              <p className="text-[#A09890]">
                Dispatch Ref: <span className="text-[#E0D8D0] font-mono">{result.forensicProcedure.documentStructure?.referenceNumber || 'N/A'}</span>
              </p>
              {result.forensicProcedure.documentStructure?.formalLegalClausesFound && result.forensicProcedure.documentStructure.formalLegalClausesFound.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {result.forensicProcedure.documentStructure.formalLegalClausesFound.map((cl, i) => (
                    <span key={i} className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] text-amber-200 border border-white/10">
                      {cl}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Stage 4: Visual & Layout Forensics */}
            <div className="p-4 rounded-xl bg-[#050505] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#F3EFEA] flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#C5A059]" />
                  4. Visual & Layout Forensics
                </span>
                <span className="px-2 py-0.5 rounded bg-black border border-white/10 text-[10px] font-mono text-orange-400">
                  Distortion: {result.forensicProcedure.visualLayoutAnalysis?.distortionScore}/100
                </span>
              </div>
              <ul className="space-y-1 text-[#A09890] text-[11px] list-disc list-inside">
                {result.forensicProcedure.visualLayoutAnalysis?.layoutAnomalies.map((an, i) => (
                  <li key={i} className="truncate">{an}</li>
                ))}
              </ul>
            </div>

            {/* Stage 5: Company & Contact Verification */}
            <div className="p-4 rounded-xl bg-[#050505] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#F3EFEA] flex items-center gap-1.5">
                  <Building className="w-4 h-4 text-[#C5A059]" />
                  5. Company & Authority Check
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    result.forensicProcedure.companyContactVerification?.domainVerification === 'spoofed'
                      ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {result.forensicProcedure.companyContactVerification?.domainVerification}
                </span>
              </div>
              <p className="text-[#A09890]">
                Claimed Entity: <strong className="text-[#F3EFEA]">{result.forensicProcedure.companyContactVerification?.claimedOrganization}</strong>
              </p>
              {result.forensicProcedure.companyContactVerification?.paymentBeneficiaryMismatch && (
                <p className="text-red-400 font-semibold text-[11px]">
                  ⚠️ Beneficiary Mismatch: Payment directed to third-party/personal recipient.
                </p>
              )}
            </div>

            {/* Stage 6: Suspicious Pattern Detection */}
            <div className="p-4 rounded-xl bg-[#050505] border border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#F3EFEA] flex items-center gap-1.5">
                  <Search className="w-4 h-4 text-[#C5A059]" />
                  6. Suspicious Pattern Detection
                </span>
                <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 text-[10px] font-mono border border-red-500/20">
                  {result.forensicProcedure.suspiciousPatternDetection?.detectedPatterns.length} Pattern(s)
                </span>
              </div>
              <div className="space-y-1">
                {result.forensicProcedure.suspiciousPatternDetection?.detectedPatterns.map((pat, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-red-300 text-[11px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                    <span>{pat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage 7: AI Reasoning */}
            <div className="p-4 rounded-xl bg-[#050505] border border-white/[0.06] space-y-2 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#F3EFEA] flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-[#C5A059]" />
                  7. AI Reasoning Engine Verdict
                </span>
                <span className="px-2 py-0.5 rounded bg-[#C5A059]/15 text-[#E5C378] text-[10px] font-mono border border-[#C5A059]/30">
                  {result.forensicProcedure.aiReasoning?.modelEngine}
                </span>
              </div>
              <p className="text-xs text-[#E0D8D0] leading-relaxed">
                {result.forensicProcedure.aiReasoning?.syntheticVerdict}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Real-Time Temporal Timeline & Date Validation Module */}
      {result.temporalAnalysis && (
        <div className="rounded-2xl bg-[#0A0A0A]/95 border border-[#C5A059]/30 p-5 sm:p-6 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/30 text-[#E5C378]">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-[#F3EFEA] flex items-center gap-2">
                  Real-Time Temporal Verification & Timeline Analysis
                </h3>
                <p className="text-xs text-[#A09890] flex items-center gap-1.5 mt-0.5">
                  <span>System Clock Anchor:</span>
                  <strong className="text-[#E0D8D0] font-mono">{result.temporalAnalysis.currentFormattedDate}</strong>
                </p>
              </div>
            </div>

            <div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] font-bold uppercase border ${
                  result.temporalAnalysis.temporalVerdict === 'consistent'
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                    : result.temporalAnalysis.temporalVerdict === 'warning'
                    ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                    : result.temporalAnalysis.temporalVerdict === 'anachronistic_anomaly'
                    ? 'bg-red-500/15 text-red-300 border-red-500/30'
                    : 'bg-white/5 text-[#A09890] border-white/10'
                }`}
              >
                {result.temporalAnalysis.temporalVerdict === 'consistent' && <CalendarCheck className="w-3.5 h-3.5" />}
                {result.temporalAnalysis.temporalVerdict === 'warning' && <AlertTriangle className="w-3.5 h-3.5" />}
                {result.temporalAnalysis.temporalVerdict === 'anachronistic_anomaly' && <CalendarX className="w-3.5 h-3.5" />}
                <span>
                  {result.temporalAnalysis.temporalVerdict === 'consistent'
                    ? 'Timeline Coherent'
                    : result.temporalAnalysis.temporalVerdict === 'warning'
                    ? 'Timeline Warning'
                    : result.temporalAnalysis.temporalVerdict === 'anachronistic_anomaly'
                    ? 'Anachronistic Anomaly'
                    : 'No Explicit Dates'}
                </span>
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#050505] border border-white/[0.05] text-xs text-[#D4CDC5] leading-relaxed">
            {result.temporalAnalysis.summary}
          </div>

          {result.temporalAnalysis.datesFound && result.temporalAnalysis.datesFound.length > 0 ? (
            <div className="space-y-2.5 pt-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#A09890] font-mono">
                Detected Timestamp(s) & Chronological Breakdown ({result.temporalAnalysis.datesFound.length})
              </h4>
              <div className="grid grid-cols-1 gap-2.5">
                {result.temporalAnalysis.datesFound.map((item, i) => {
                  const isPast = item.temporalRelation === 'past';
                  const isFuture = item.temporalRelation === 'future';
                  const isToday = item.temporalRelation === 'today';

                  return (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-[#050505] border border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#F3EFEA] px-2 py-0.5 rounded bg-white/5 border border-white/10">
                            {item.rawText}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                              isPast
                                ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                                : isToday
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                            }`}
                          >
                            {isPast && <History className="w-3 h-3" />}
                            {isToday && <Clock className="w-3 h-3" />}
                            {isFuture && <Hourglass className="w-3 h-3" />}
                            <span>{item.temporalRelation}</span>
                          </span>

                          <span className="text-[11px] text-[#A09890] font-mono">
                            {item.formattedRelative}
                          </span>
                        </div>

                        <p className="text-xs text-[#A09890] leading-relaxed pt-0.5">
                          {item.notes}
                        </p>
                      </div>

                      {item.contextRole && (
                        <div className="shrink-0 text-right sm:text-left">
                          <span className="inline-block px-2.5 py-1 rounded bg-[#C5A059]/10 border border-[#C5A059]/20 font-mono text-[10px] text-[#E5C378] capitalize">
                            {item.contextRole.replace('_', ' ')}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#706860] italic">
              No calendar dates, invoices dates, or countdowns detected in the input payload.
            </p>
          )}
        </div>
      )}

      {/* Google Search Grounding: Live Company & Entity Truth Verification */}
      <EntityVerificationCard
        initialEntity={
          result.forensicProcedure?.companyContactVerification?.claimedOrganization ||
          result.documentMeta?.detectedAuthority ||
          (result.contentTypeDetected?.includes('WhatsApp')
            ? 'WhatsApp'
            : result.contentTypeDetected?.includes('FedEx')
            ? 'FedEx Customs'
            : result.contentTypeDetected?.includes('Police')
            ? 'Cyber Crime Police'
            : result.contentTypeDetected?.includes('Tax')
            ? 'Income Tax Department'
            : result.contentTypeDetected?.includes('Bank')
            ? 'Bank KYC Verification'
            : '')
        }
        claimedContact={result.forensicProcedure?.companyContactVerification?.verifiedHotlines?.[0]}
        contextSnippet={result.extractedText || inputText}
        initialReport={result.entityGrounding || null}
      />

      {/* Document / PDF Metadata Card if available */}
      {result.documentMeta && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#1E1C1A] to-[#12100E] border border-[#C5A059]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/30 text-[#E5C378] shrink-0">
              <FileText className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059] px-2 py-0.5 rounded bg-[#C5A059]/10 border border-[#C5A059]/30">
                  {result.documentMeta.isPdf ? 'PDF Document' : 'Inspected File'}
                </span>
                <span className="text-xs text-[#A09890] font-mono">{result.documentMeta.formattedSize}</span>
              </div>
              <h4 className="text-sm font-bold text-[#F3EFEA] mt-1 break-all">
                {result.documentMeta.fileName}
              </h4>
              {result.documentMeta.sourcePath && (
                <p className="text-xs text-[#706860] font-mono mt-0.5">
                  Path: {result.documentMeta.sourcePath}
                </p>
              )}
            </div>
          </div>
          {result.documentMeta.detectedAuthority && (
            <div className="px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-xs shrink-0">
              <span className="text-[#A09890] text-[10px] block uppercase font-mono">Claimed Authority:</span>
              <span className="font-semibold text-[#E5C378]">{result.documentMeta.detectedAuthority}</span>
            </div>
          )}
        </div>
      )}

      {/* Analyzed Snippet Accordion / Preview */}
      <div className="rounded-xl bg-[#0A0A0A]/90 border border-white/[0.06] p-4 text-xs">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-mono text-[#A09890] uppercase tracking-wider">
            {result.documentMeta ? 'Extracted Document Payload / OCR Text:' : 'Inspected Payload Sample:'}
          </span>
          {result.extractedText && (
            <span className="text-[10px] font-mono text-[#C5A059] bg-[#C5A059]/10 px-2 py-0.5 rounded border border-[#C5A059]/20">
              Gemini Vision OCR Processed
            </span>
          )}
        </div>
        <div className="p-3 rounded-lg bg-[#050505] border border-white/[0.04] font-mono text-[#D4CDC5] break-words whitespace-pre-wrap max-h-40 overflow-y-auto leading-relaxed">
          {result.extractedText || inputText}
        </div>
      </div>

      {/* Detected Signals Table */}
      <div className="rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-xl">
        <h3 className="font-heading text-base font-bold text-[#F3EFEA] flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#C5A059]" />
          Detected Risk Signals ({signals.length})
        </h3>

        {signals.length === 0 ? (
          <p className="text-xs text-[#A09890] py-3 text-center">No explicit threat signals triggered.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-[#A09890] uppercase font-mono text-[10px]">
                  <th className="pb-2.5 font-bold">Signal Factor</th>
                  <th className="pb-2.5 font-bold">Finding & Quoted Evidence</th>
                  <th className="pb-2.5 font-bold text-right">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {signals.map((sig, idx) => {
                  let badge = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
                  if (sig.risk === 'high') badge = 'bg-red-500/15 text-red-300 border-red-500/30';
                  else if (sig.risk === 'medium') badge = 'bg-orange-500/15 text-orange-300 border-orange-500/30';
                  else if (sig.risk === 'low') badge = 'bg-amber-500/15 text-amber-300 border-amber-500/30';

                  return (
                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 pr-4 font-semibold text-[#E0D8D0] align-top whitespace-nowrap">
                        {sig.signal}
                      </td>
                      <td className="py-3 pr-4 text-[#A09890] align-top leading-relaxed">
                        <p>{sig.finding}</p>
                        {sig.quote && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-[#C5A059]/10 text-[#E5C378] font-mono text-[11px] border border-[#C5A059]/20">
                            "{sig.quote}"
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right align-top whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${badge}`}>
                          {sig.risk}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Deep Evidence Breakdown Accordion */}
      {evidence && evidence.length > 0 && (
        <div className="rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-xl">
          <h3 className="font-heading text-base font-bold text-[#F3EFEA] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
            Detailed Evidence & Red Flag Breakdown
          </h3>

          <div className="space-y-3">
            {evidence.map((item, idx) => {
              const isOpen = openEvidenceIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-white/[0.06] bg-[#050505] overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setOpenEvidenceIndex(isOpen ? null : idx)}
                    className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#C5A059]/15 text-[#E5C378] font-mono text-xs font-bold flex items-center justify-center shrink-0 border border-[#C5A059]/30">
                        {idx + 1}
                      </span>
                      <h4 className="text-xs sm:text-sm font-semibold text-[#F3EFEA] truncate">{item.title}</h4>
                    </div>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-[#A09890]" /> : <ChevronDown className="w-4 h-4 text-[#A09890]" />}
                  </button>

                  {isOpen && (
                    <div className="p-4 pt-0 text-xs text-[#A09890] space-y-2.5 border-t border-white/[0.04]">
                      {item.quote && item.quote !== 'N/A' && (
                        <div className="p-2.5 rounded-lg bg-[#C5A059]/10 border-l-2 border-[#C5A059] font-mono text-[11px] text-[#E5C378]">
                          "{item.quote}"
                        </div>
                      )}
                      <p className="leading-relaxed text-[#A09890]">
                        <strong className="text-[#F3EFEA] block mb-1">Why this indicates fraud:</strong>
                        {item.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI Behavioral Reasoning Card */}
      <div className="rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-5 sm:p-6 space-y-3 shadow-xl">
        <h3 className="font-heading text-base font-bold text-[#F3EFEA] flex items-center gap-2">
          <Info className="w-4 h-4 text-[#C5A059]" />
          Technical & Psychological Reasoning
        </h3>
        <p className="text-xs sm:text-sm text-[#A09890] leading-relaxed font-sans bg-[#050505] p-4 rounded-xl border border-white/[0.05]">
          {reasoning}
        </p>
      </div>

      {/* Recommended Immediate Actions */}
      <div className="rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-xl">
        <h3 className="font-heading text-base font-bold text-[#F3EFEA] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Recommended Next Steps
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {actions.map((act, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-[#050505] border border-white/[0.05] space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <h4 className="text-xs font-bold text-[#E0D8D0]">{act.title}</h4>
              </div>
              <p className="text-xs text-[#A09890] leading-relaxed pl-7">{act.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Verification Steps & Official Directory */}
      <div className="rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-xl">
        <h3 className="font-heading text-base font-bold text-[#F3EFEA] flex items-center gap-2">
          <Building className="w-4 h-4 text-[#C5A059]" />
          Independent Verification & Reporting Channels
        </h3>

        <div className="space-y-2">
          {verificationSteps.map((step, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-xs text-[#A09890]">
              <span className="text-[#C5A059] font-bold shrink-0 mt-0.5">•</span>
              <span>{step}</span>
            </div>
          ))}
        </div>

        {/* Official Hotline Direct Links */}
        <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-3">
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#E0D8D0] border border-white/[0.08] text-xs font-medium transition-all hover:border-[#C5A059]/30"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>cybercrime.gov.in (National Portal) ↗</span>
          </a>

          <a
            href="tel:1930"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-bold transition-all"
          >
            <PhoneCall className="w-3.5 h-3.5 text-red-400" />
            <span>Dial 1930 Helpline</span>
          </a>

          <a
            href="https://sancharsaathi.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#E0D8D0] border border-white/[0.08] text-xs font-medium transition-all hover:border-[#C5A059]/30"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Sanchar Saathi (Report Fake SMS) ↗</span>
          </a>
        </div>
      </div>

    </div>
  );
};
