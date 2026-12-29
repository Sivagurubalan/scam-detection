/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import Lenis from 'lenis';
import {
  PageId,
  ContentType,
  AnalysisMode,
  AnalysisResult,
  HistoryEntry,
  AppSettings,
} from './types';
import { Navbar } from './components/Navbar';
import { ThreeBackground } from './components/ThreeBackground';
import { ThreatShowcase } from './components/ThreatShowcase';
import { AnalyzePage } from './components/AnalyzePage';
import { TrustSection } from './components/TrustSection';
import { Footer } from './components/Footer';
import { ReportView } from './components/ReportView';
import { DashboardPage } from './components/DashboardPage';
import { LearnPage } from './components/LearnPage';
import { EmergencyPage } from './components/EmergencyPage';
import { HowItWorksPage } from './components/HowItWorksPage';
import { PrivacyPage } from './components/PrivacyPage';
import { SettingsModal } from './components/SettingsModal';
import { ToastContainer, ToastMessage } from './components/Toast';
import { IncidentChatbot } from './components/IncidentChatbot';
import { ArrowRight, ArrowDown, MessageSquare, ArrowUpRight } from 'lucide-react';

import {
  classifyContent,
  analyzeUrlLocally,
  analyzeTextLocally,
  scoreToRiskLevel,
  generateFallbackEvidence,
  generateFallbackActions,
} from './utils/heuristics';
import { analyzeTemporalData } from './utils/temporalAnalyzer';
import {
  loadHistory,
  addHistoryEntry,
  clearHistory,
  loadSettings,
  saveSettings,
} from './utils/storage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStep, setAnalysisStep] = useState<number>(0);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [settings, setSettings] = useState<AppSettings>(loadSettings());
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isAiOnline, setIsAiOnline] = useState<boolean>(true);
  const [chatbotOpen, setChatbotOpen] = useState<boolean>(false);
  const [chatbotContext, setChatbotContext] = useState<any>(null);

  const scrollProgressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);

  // Smooth scroll (Lenis) + scroll progress tracker for the 3D shield
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    let rafId = 0;
    if (!prefersReduced) {
      const lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    return () => {
      window.removeEventListener('scroll', updateProgress);
      cancelAnimationFrame(rafId);
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  const handleJumpToSection = useCallback(
    (sectionId: string) => {
      const scrollToEl = () => {
        const el = document.getElementById(sectionId);
        if (!el) return;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { offset: -64 });
        } else {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };

      if (currentPage !== 'home') {
        setCurrentPage('home');
        setTimeout(scrollToEl, 90);
      } else {
        scrollToEl();
      }
    },
    [currentPage]
  );

  const handleOpenChatbot = useCallback(
    (context?: any) => {
      if (context) {
        setChatbotContext(context);
      } else if (currentResult) {
        setChatbotContext({
          riskScore: currentResult.score,
          threatType: currentResult.contentTypeDetected || currentResult.type,
          riskSummary: currentResult.riskSummary,
          extractedText: currentResult.extractedText || currentResult.inputText,
        });
      }
      setChatbotOpen(true);
    },
    [currentResult]
  );

  useEffect(() => {
    setHistory(loadHistory());
    fetch('/api/status')
      .then((res) => res.json())
      .then((data) => setIsAiOnline(Boolean(data.aiAvailable)))
      .catch(() => setIsAiOnline(false));
  }, []);

  const showToast = useCallback(
    (message: string, type: 'success' | 'info' | 'error' | 'warn' = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
    showToast('Settings saved', 'success');
  };

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
    showToast('Scan history cleared', 'info');
  };

  // Real Analysis Pipeline — 5 honest stages reflecting actual work
  const handleStartAnalysis = async (payload: {
    text: string;
    type: ContentType;
    mode: AnalysisMode;
    screenshotBase64?: string | null;
    screenshotMime?: string | null;
    documentBase64?: string | null;
    documentMime?: string | null;
    fileName?: string | null;
    fileSize?: number;
  }) => {
    setAnalysisError(null);
    setIsAnalyzing(true);
    setAnalysisStep(0);

    try {
      // Stage 0: Content Received
      const { type: detectedType } = classifyContent(payload.text, payload.type);

      // Stage 1: Initial Inspection (local heuristics & URL structure)
      setAnalysisStep(1);
      const textAnalysis = analyzeTextLocally(payload.text, detectedType);
      let urlAnalysis: { signals: any[]; score: number } = { signals: [], score: 0 };
      const urlMatch =
        payload.text.match(/https?:\/\/[^\s"'<>]+/i) || (detectedType === 'url' ? [payload.text] : null);
      if (urlMatch && urlMatch[0]) {
        urlAnalysis = analyzeUrlLocally(urlMatch[0]);
      }

      const combinedHeuristicScore = Math.min(
        Math.round(textAnalysis.score * 0.7 + urlAnalysis.score * 0.3),
        100
      );
      const allHeuristicSignals = [...textAnalysis.signals, ...urlAnalysis.signals];

      // Stage 2: Security Examination (real backend request)
      setAnalysisStep(2);
      let aiResult: any = null;
      let usedServerAi = false;
      let detectedEngine = 'Local Heuristic Engine';

      let res: Response;
      if (
        payload.documentBase64 ||
        payload.fileName ||
        detectedType === 'pdf' ||
        detectedType === 'document' ||
        detectedType === 'file'
      ) {
        res = await fetch('/api/analyze-document', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            documentBase64: payload.documentBase64 || payload.screenshotBase64 || null,
            mimeType:
              payload.documentMime || (detectedType === 'pdf' ? 'application/pdf' : 'application/octet-stream'),
            fileName: payload.fileName || 'document.pdf',
            textContent: payload.text,
          }),
        });
      } else if (payload.screenshotBase64) {
        res = await fetch('/api/analyze-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: payload.screenshotBase64,
            mimeType: payload.screenshotMime || 'image/jpeg',
          }),
        });
      } else {
        res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: payload.text,
            type: detectedType,
            mode: payload.mode,
            heuristicSignals: textAnalysis.signals,
            urlSignals: urlAnalysis.signals,
          }),
        });
      }

      // Stage 3: Threat Identification
      setAnalysisStep(3);

      if (res.ok) {
        const data = await res.json();
        if (data.riskScore !== undefined || data.evidence) {
          aiResult = data;
          usedServerAi = !data.fallback;
          detectedEngine =
            data.engineUsed || (usedServerAi ? 'Deep Analysis Engine' : 'Forensic Heuristic Matrix');
        }
      } else {
        // Explicit fallback disclosure only if local heuristic can still run safely
        const errText = await res.text().catch(() => '');
        console.warn('Backend analysis endpoint returned error:', res.status, errText);
        if (allHeuristicSignals.length === 0 && payload.documentBase64) {
          throw new Error(
            `Document analysis service returned HTTP ${res.status}. Please retry or paste extracted text.`
          );
        }
        showToast('Backend service unavailable — displaying local heuristic screening only.', 'warn');
      }

      // Stage 4: Final Assessment
      setAnalysisStep(4);

      let finalScore = combinedHeuristicScore;
      if (aiResult && typeof aiResult.riskScore === 'number') {
        const aiWeight = payload.mode === 'deep' ? 0.75 : 0.65;
        finalScore = Math.round(aiResult.riskScore * aiWeight + combinedHeuristicScore * (1 - aiWeight));
      }
      finalScore = Math.max(0, Math.min(100, finalScore));

      const riskLevel = scoreToRiskLevel(finalScore);
      const finalConfidence = aiResult?.confidence ?? Math.min(68 + allHeuristicSignals.length * 6, 92);

      const mergedSignals = [...allHeuristicSignals];
      if (aiResult?.signals && Array.isArray(aiResult.signals)) {
        const seen = new Set(mergedSignals.map((s) => s.signal.toLowerCase()));
        for (const s of aiResult.signals) {
          if (!seen.has(s.signal.toLowerCase())) {
            mergedSignals.push(s);
            seen.add(s.signal.toLowerCase());
          }
        }
      }

      const resultId = `scan-${Date.now()}`;
      const resultObj: AnalysisResult = {
        id: resultId,
        score: finalScore,
        level: riskLevel,
        confidence: finalConfidence,
        type: detectedType,
        contentTypeDetected: aiResult?.contentTypeDetected,
        signals: mergedSignals,
        evidence: aiResult?.evidence || generateFallbackEvidence(allHeuristicSignals),
        reasoning:
          aiResult?.reasoning ||
          `Evaluation identified ${mergedSignals.length} indicator(s) with an overall risk score of ${finalScore}/100. Low-risk scores never guarantee absolute safety.`,
        actions: aiResult?.actions || generateFallbackActions(finalScore),
        verificationSteps: aiResult?.verificationSteps || [
          'Navigate directly to the organization’s official website using a known bookmark or independent search.',
          'Verify payment or account requests through a separate official phone number or portal.',
        ],
        riskSummary:
          aiResult?.riskSummary ||
          `${riskLevel.label} — ${mergedSignals.length} indicator(s) identified.`,
        extractedText: aiResult?.extractedText || null,
        inputText: payload.text,
        timestamp: Date.now(),
        isLikelySafe: aiResult?.isLikelySafe ?? finalScore <= 20,
        usedAi: usedServerAi,
        engineUsed: detectedEngine,
        temporalAnalysis:
          aiResult?.temporalAnalysis ||
          analyzeTemporalData(aiResult?.extractedText || payload.text || '', new Date()),
        forensicProcedure: aiResult?.forensicProcedure,
        documentMeta: payload.fileName
          ? {
              fileName: payload.fileName,
              fileSize: payload.fileSize || 0,
              formattedSize: payload.fileSize ? `${(payload.fileSize / 1024).toFixed(1)} KB` : 'Attached File',
              mimeType:
                payload.documentMime || (detectedType === 'pdf' ? 'application/pdf' : 'application/octet-stream'),
              isPdf: detectedType === 'pdf' || payload.fileName.toLowerCase().endsWith('.pdf'),
            }
          : undefined,
      };

      const historyItem: HistoryEntry = {
        id: resultId,
        inputPreview: (aiResult?.extractedText || payload.text).substring(0, 95).replace(/\s+/g, ' '),
        fullText: payload.text,
        type: detectedType,
        score: finalScore,
        riskLevel: riskLevel.level,
        timestamp: Date.now(),
        result: resultObj,
      };

      addHistoryEntry(historyItem);
      setHistory(loadHistory());

      setCurrentResult(resultObj);
      setCurrentPage('report');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Analysis report ready', 'success');
    } catch (err: any) {
      const msg = err?.message || 'Unable to complete analysis. Please verify the input and try again.';
      console.error('Analysis Error:', err);
      setAnalysisError(msg);
      showToast(msg, 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#04060a] text-[#e2e8f0] selection:bg-[#3b82f6]/30 selection:text-white overflow-x-hidden font-sans">
      {/* 3D Metallic Security Shield & Scroll-Linked Environment */}
      <ThreeBackground
        enabled={settings.enable3dBackground}
        isAnalyzing={isAnalyzing}
        density={settings.backgroundParticleDensity}
        scrollProgressRef={scrollProgressRef}
        mode={currentPage === 'home' ? 'hero' : 'subpage'}
      />

      {/* Ultra-restrained technical surface texture */}
      <div
        aria-hidden="true"
        className="fixed inset-0 ss-grid-subtle pointer-events-none z-0 opacity-60"
      />

      {/* Minimal Sticky Navigation */}
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onJumpToSection={handleJumpToSection}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenChatbot={() => handleOpenChatbot()}
        isAiOnline={isAiOnline}
      />

      {/* Main Content */}
      <main className="relative z-10">
        {currentPage === 'home' && (
          <>
            {/* ── ANIMATED CINEMATIC INTRO PAGE (FIRST) ── */}
            <section
              id="home"
              className="relative min-h-screen flex flex-col justify-between pt-24 pb-10 px-5 sm:px-8"
            >
              <div className="max-w-7xl w-full mx-auto flex-1 flex items-center">
                <div className="max-w-2xl">
                  {/* Brand Reveal with animated rule */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="mb-7 space-y-2"
                  >
                    <div className="flex items-center gap-3">
                      <motion.span
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformOrigin: 'left center' }}
                        className="inline-block w-8 h-[1.5px] bg-[#3b82f6]"
                      />
                      <p className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#60a5fa]">
                        ScamShield
                      </p>
                    </div>
                    <p className="text-xs sm:text-sm font-medium tracking-[0.04em] text-[#94a3b8]">
                      See Through the Deception.
                    </p>
                  </motion.div>

                  {/* Animated Headline Reveal */}
                  <div className="overflow-hidden mb-6">
                    <motion.h1
                      initial={{ opacity: 0, y: 36 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.82, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="text-[2.6rem] sm:text-6xl lg:text-[4.25rem] font-semibold tracking-[-0.03em] text-white leading-[1.04]"
                    >
                      Not Everything Online Deserves Your Trust.
                    </motion.h1>
                  </div>

                  <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.72, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
                    className="text-base sm:text-lg text-[#94a3b8] leading-relaxed max-w-xl mb-10"
                  >
                    Identify suspicious documents, fraudulent emails, deceptive images, and
                    dangerous links before they put your digital security at risk.
                  </motion.p>

                  {/* Primary & Secondary CTAs */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col sm:flex-row sm:items-center gap-4"
                  >
                    <button
                      onClick={() => handleJumpToSection('analyze')}
                      className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#e2e8f0] hover:bg-white text-[#04060a] text-sm font-semibold tracking-tight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Analyze Content</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleJumpToSection('threats')}
                      className="inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-slate-200/20 text-[#e2e8f0] hover:border-slate-200/45 hover:bg-slate-200/[0.04] text-sm font-medium tracking-tight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Explore Protection</span>
                    </button>
                  </motion.div>
                </div>
              </div>

              {/* Quiet bottom anchor line with subtle animated scroll cue */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="max-w-7xl w-full mx-auto pt-12 flex items-center justify-between text-xs text-[#64748b] border-t border-slate-200/[0.07]"
              >
                <p className="tracking-tight">
                  Your Digital World. Protected by Intelligence.
                </p>
                <button
                  onClick={() => handleJumpToSection('analyze')}
                  className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.16em] text-[#94a3b8] hover:text-white transition-colors cursor-pointer"
                >
                  <span>Scroll to Analyze</span>
                  <motion.span
                    animate={{ y: [0, 3, 0] }}
                    transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
                    className="inline-flex"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </motion.span>
                </button>
              </motion.div>
            </section>

            {/* ── MAIN SCAMSHIELD ANALYSIS WORKSPACE (SECOND) ── */}
            <AnalyzePage
              onStartAnalysis={handleStartAnalysis}
              onViewReport={(res) => {
                setCurrentResult(res);
                setCurrentPage('report');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              isAnalyzing={isAnalyzing}
              analysisStep={analysisStep}
              analysisError={analysisError}
              onDismissError={() => setAnalysisError(null)}
            />

            {/* ── PROTECTION: SIMULATED THREAT DETECTION SHOWCASE (THIRD) ── */}
            <ThreatShowcase onJumpToAnalyze={() => handleJumpToSection('analyze')} />

            {/* ── THREE-STAGE HOW IT WORKS ── */}
            <section
              id="how"
              className="relative z-10 py-24 sm:py-32 px-5 sm:px-8 border-t border-slate-200/[0.08] bg-[#04060a]/84"
            >
              <div className="max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
                  <div className="max-w-2xl">
                    <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#60a5fa] mb-4">
                      Protection Process
                    </p>
                    <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.08]">
                      Three deliberate stages.
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentPage('how');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#cbd5e1] hover:text-[#60a5fa] transition-colors cursor-pointer shrink-0"
                  >
                    <span>Explore full methodology</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid md:grid-cols-3 border-t border-b border-slate-200/12 divide-y md:divide-y-0 md:divide-x divide-slate-200/12">
                  {[
                    {
                      num: '01',
                      title: 'Submit',
                      body: 'Upload a PDF notice, screenshot, pasted email, suspicious link, or entire folder. No account or sign-in is required, and local PII redaction is available before submission.',
                    },
                    {
                      num: '02',
                      title: 'Analyze',
                      body: 'ScamShield combines structural heuristics, URL and temporal date verification, and multimodal document or image inspection to surface concrete warning indicators.',
                    },
                    {
                      num: '03',
                      title: 'Protect',
                      body: 'Review a structured report with a clear risk level—LOW RISK, SUSPICIOUS, or HIGH RISK—supporting evidence, reasons for the classification, and practical next steps.',
                    },
                  ].map((step) => (
                    <motion.div
                      key={step.num}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="py-10 md:px-8 first:md:pl-0 last:md:pr-0 space-y-4"
                    >
                      <span className="font-mono text-xs tracking-[0.2em] text-[#60a5fa] block">
                        {step.num}
                      </span>
                      <h3 className="text-2xl font-semibold text-white tracking-tight">
                        {step.title}
                      </h3>
                      <p className="text-sm text-[#94a3b8] leading-relaxed">{step.body}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* ── TRUST & TRANSPARENCY ── */}
            <TrustSection
              onNavigate={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* ── FINAL CLOSING & FOOTER ── */}
            <Footer
              onJumpToAnalyze={() => handleJumpToSection('analyze')}
              onJumpToSection={handleJumpToSection}
              onNavigate={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              showClosingBand
            />
          </>
        )}

        {currentPage === 'report' && currentResult && (
          <div className="pt-20">
            <ReportView
              result={currentResult}
              onNavigate={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onAnalyzeAnother={() => handleJumpToSection('analyze')}
              onShowToast={showToast}
              onOpenChatbot={handleOpenChatbot}
            />
            <Footer
              onJumpToAnalyze={() => handleJumpToSection('analyze')}
              onJumpToSection={handleJumpToSection}
              onNavigate={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              showClosingBand={false}
            />
          </div>
        )}

        {currentPage === 'dashboard' && (
          <div className="pt-20">
            <DashboardPage
              history={history}
              onSelectReport={(res) => {
                setCurrentResult(res);
                setCurrentPage('report');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onClearHistory={handleClearHistory}
              onShowToast={showToast}
            />
            <Footer
              onJumpToAnalyze={() => handleJumpToSection('analyze')}
              onJumpToSection={handleJumpToSection}
              onNavigate={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              showClosingBand={false}
            />
          </div>
        )}

        {currentPage === 'learn' && (
          <div className="pt-20">
            <LearnPage />
            <Footer
              onJumpToAnalyze={() => handleJumpToSection('analyze')}
              onJumpToSection={handleJumpToSection}
              onNavigate={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              showClosingBand={false}
            />
          </div>
        )}

        {currentPage === 'emergency' && (
          <div className="pt-20">
            <EmergencyPage />
            <Footer
              onJumpToAnalyze={() => handleJumpToSection('analyze')}
              onJumpToSection={handleJumpToSection}
              onNavigate={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              showClosingBand={false}
            />
          </div>
        )}

        {currentPage === 'how' && (
          <div className="pt-20">
            <HowItWorksPage />
            <Footer
              onJumpToAnalyze={() => handleJumpToSection('analyze')}
              onJumpToSection={handleJumpToSection}
              onNavigate={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              showClosingBand={false}
            />
          </div>
        )}

        {currentPage === 'privacy' && (
          <div className="pt-20">
            <PrivacyPage />
            <Footer
              onJumpToAnalyze={() => handleJumpToSection('analyze')}
              onJumpToSection={handleJumpToSection}
              onNavigate={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              showClosingBand={false}
            />
          </div>
        )}
      </main>

      {/* Restrained Incident Guidance Trigger */}
      {!chatbotOpen && (
        <button
          onClick={() => handleOpenChatbot()}
          id="floating-security-advisor-btn"
          aria-label="Open Incident Response Guidance"
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 px-4 py-2.5 bg-[#0b1019] hover:bg-[#101723] border border-slate-200/20 hover:border-[#3b82f6]/60 text-[#e2e8f0] text-xs font-medium tracking-tight transition-colors cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5 text-[#60a5fa]" />
          <span>Incident Guidance</span>
        </button>
      )}

      {/* Incident Response Assistant Drawer */}
      <IncidentChatbot
        isOpen={chatbotOpen}
        onClose={() => setChatbotOpen(false)}
        initialContext={chatbotContext}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onClearAllHistory={handleClearHistory}
        isAiOnline={isAiOnline}
      />

      {/* Toast Notifications */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
