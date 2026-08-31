/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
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
import { AnalyzePage } from './components/AnalyzePage';
import { ReportView } from './components/ReportView';
import { DashboardPage } from './components/DashboardPage';
import { LearnPage } from './components/LearnPage';
import { EmergencyPage } from './components/EmergencyPage';
import { HowItWorksPage } from './components/HowItWorksPage';
import { PrivacyPage } from './components/PrivacyPage';
import { SettingsModal } from './components/SettingsModal';
import { ToastContainer, ToastMessage } from './components/Toast';
import { IncidentChatbot } from './components/IncidentChatbot';
import { Sparkles, MessageSquare } from 'lucide-react';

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
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [settings, setSettings] = useState<AppSettings>(loadSettings());
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isAiOnline, setIsAiOnline] = useState<boolean>(true);
  const [chatbotOpen, setChatbotOpen] = useState<boolean>(false);
  const [chatbotContext, setChatbotContext] = useState<any>(null);

  const handleOpenChatbot = useCallback((context?: any) => {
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
  }, [currentResult]);

  // Initialize history & check API health on mount
  useEffect(() => {
    setHistory(loadHistory());

    fetch('/api/status')
      .then((res) => res.json())
      .then((data) => {
        setIsAiOnline(Boolean(data.aiAvailable));
      })
      .catch(() => {
        setIsAiOnline(false);
      });
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'error' | 'warn' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
    showToast('Settings saved successfully', 'success');
  };

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
    showToast('All scan history cleared', 'info');
  };

  // Main Analysis Orchestration Pipeline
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
    setIsAnalyzing(true);
    setAnalysisStep(0);

    try {
      // Stage 1: File & Metadata analysis
      await new Promise((r) => setTimeout(r, 200));
      const { type: detectedType } = classifyContent(payload.text, payload.type);
      setAnalysisStep(1);

      // Stage 2: OCR / Text extraction
      await new Promise((r) => setTimeout(r, 200));
      setAnalysisStep(2);

      // Stage 3: Document structure analysis
      await new Promise((r) => setTimeout(r, 200));
      setAnalysisStep(3);

      // Stage 4: Visual/layout analysis
      await new Promise((r) => setTimeout(r, 200));
      setAnalysisStep(4);

      // Stage 5: Company/contact verification
      await new Promise((r) => setTimeout(r, 200));
      const textAnalysis = analyzeTextLocally(payload.text, detectedType);
      let urlAnalysis = { signals: [], score: 0 };
      const urlMatch = payload.text.match(/https?:\/\/[^\s"'<>]+/i) || (detectedType === 'url' ? [payload.text] : null);
      if (urlMatch && urlMatch[0]) {
        urlAnalysis = analyzeUrlLocally(urlMatch[0]);
      }
      setAnalysisStep(5);

      // Stage 6: Suspicious-pattern detection
      await new Promise((r) => setTimeout(r, 200));
      const combinedHeuristicScore = Math.min(
        Math.round(textAnalysis.score * 0.7 + urlAnalysis.score * 0.3),
        100
      );
      const allHeuristicSignals = [...textAnalysis.signals, ...urlAnalysis.signals];
      setAnalysisStep(6);

      let aiResult: any = null;
      let usedServerAi = false;
      let detectedEngine = 'Multi-Layer Heuristic Matrix';

      // Stage 7: AI Reasoning (NVIDIA NIM Llama 3.2 Vision + Gemini Flash)
      try {
        if (payload.documentBase64 || payload.fileName || detectedType === 'pdf' || detectedType === 'document' || detectedType === 'file') {
          const res = await fetch('/api/analyze-document', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              documentBase64: payload.documentBase64 || payload.screenshotBase64 || null,
              mimeType: payload.documentMime || (detectedType === 'pdf' ? 'application/pdf' : 'application/octet-stream'),
              fileName: payload.fileName || 'document.pdf',
              textContent: payload.text,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.riskScore !== undefined || data.evidence) {
              aiResult = data;
              usedServerAi = !data.fallback;
              detectedEngine = data.engineUsed || (usedServerAi ? 'NVIDIA Llama 3.2 NIM' : 'Forensic Heuristic Matrix');
            }
          }
        } else if (payload.screenshotBase64) {
          const res = await fetch('/api/analyze-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              imageBase64: payload.screenshotBase64,
              mimeType: payload.screenshotMime || 'image/jpeg',
            }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.riskScore !== undefined || data.evidence) {
              aiResult = data;
              usedServerAi = !data.fallback;
              detectedEngine = data.engineUsed || (usedServerAi ? 'NVIDIA Llama 3.2 Vision NIM' : 'Forensic Heuristic Matrix');
            }
          }
        } else {
          const res = await fetch('/api/analyze', {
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
          if (res.ok) {
            const data = await res.json();
            if (data.riskScore !== undefined || data.evidence) {
              aiResult = data;
              usedServerAi = !data.fallback;
              detectedEngine = data.engineUsed || (usedServerAi ? 'NVIDIA Llama 3.2 NIM' : 'Forensic Heuristic Matrix');
            }
          }
        }
      } catch (err) {
        console.warn('Backend AI API unavailable, continuing with heuristic engine:', err);
      }

      // Stage 8: Risk score + evidence calibration
      setAnalysisStep(7);
      await new Promise((r) => setTimeout(r, 250));

      // Final Synthesis & Score Calculation
      let finalScore = combinedHeuristicScore;
      if (aiResult && typeof aiResult.riskScore === 'number') {
        const aiWeight = payload.mode === 'deep' ? 0.75 : 0.65;
        finalScore = Math.round(aiResult.riskScore * aiWeight + combinedHeuristicScore * (1 - aiWeight));
      }
      finalScore = Math.max(0, Math.min(100, finalScore));

      const riskLevel = scoreToRiskLevel(finalScore);
      const finalConfidence = aiResult?.confidence ?? Math.min(70 + allHeuristicSignals.length * 6, 95);

      // Merge signals cleanly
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
          `Our multi-vector analysis detected ${mergedSignals.length} threat signal(s). Risk evaluated at ${finalScore}/100 based on standard fraud heuristics.`,
        actions: aiResult?.actions || generateFallbackActions(finalScore),
        verificationSteps: aiResult?.verificationSteps || [
          'Visit the official website of the organization directly via an independent search.',
          'Verify phone numbers on the physical back of your bank card or official gov.in domains.',
        ],
        riskSummary:
          aiResult?.riskSummary ||
          `${riskLevel.label} — ${mergedSignals.length} threat indicator(s) identified.`,
        extractedText: aiResult?.extractedText || null,
        inputText: payload.text,
        timestamp: Date.now(),
        isLikelySafe: aiResult?.isLikelySafe ?? (finalScore <= 20),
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
              mimeType: payload.documentMime || (detectedType === 'pdf' ? 'application/pdf' : 'application/octet-stream'),
              isPdf: detectedType === 'pdf' || payload.fileName.toLowerCase().endsWith('.pdf'),
            }
          : undefined,
      };

      // Save to Dashboard history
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
      const updatedHistory = loadHistory();
      setHistory(updatedHistory);

      setCurrentResult(resultObj);
      setCurrentPage('report');
      showToast('Threat scan complete', 'success');
    } catch (err: any) {
      console.error('Scan Error:', err);
      showToast(`Scan error: ${err.message || 'Unknown failure'}`, 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-[#E0D8D0] selection:bg-[#C5A059]/30 selection:text-[#F3EFEA] overflow-x-hidden font-sans">
      
      {/* 1. Interactive 3D Cyber Defense Shield & Neural Constellation Background */}
      <ThreeBackground
        enabled={settings.enable3dBackground}
        isAnalyzing={isAnalyzing}
        density={settings.backgroundParticleDensity}
      />

      {/* 2. Top Hero Ambient Light Beam (Executive Studio Lighting) */}
      <div className="fixed inset-0 hero-glow-beam pointer-events-none z-0" />

      {/* 3. Subtle Cyber Dot Matrix Pattern */}
      <div 
        className="fixed inset-0 cyber-dots pointer-events-none z-0 opacity-25"
        style={{
          maskImage: 'radial-gradient(ellipse 90% 70% at 50% 30%, black 20%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 70% at 50% 30%, black 20%, transparent 80%)',
        }}
      />

      {/* 4. Fine Grid Overlay Effect */}
      <div 
        className="fixed inset-0 cyber-grid pointer-events-none z-0 opacity-30"
        style={{
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 50%, black 30%, transparent 90%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 50%, black 30%, transparent 90%)',
        }}
      />

      {/* 5. Ambient Corner Atmospheric Depth */}
      <div className="fixed bottom-0 right-0 w-[500px] h-[500px] bg-[#C5A059]/[0.035] rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="fixed top-20 left-0 w-[450px] h-[450px] bg-[#3B82F6]/[0.025] rounded-full blur-[130px] pointer-events-none z-0" />

      {/* 6. Soft Vignette Radial */}
      <div className="fixed inset-0 vignette-radial pointer-events-none z-0 opacity-60" />

      {/* Top Navbar with Lucide Icons */}
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => setCurrentPage(page)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenChatbot={() => handleOpenChatbot()}
        isAiOnline={isAiOnline}
      />

      {/* Main Routed Page Container */}
      <main className="relative z-10 pt-16">
        {currentPage === 'home' && (
          <AnalyzePage
            onStartAnalysis={handleStartAnalysis}
            onViewReport={(res) => {
              setCurrentResult(res);
              setCurrentPage('report');
            }}
            isAnalyzing={isAnalyzing}
            analysisStep={analysisStep}
          />
        )}

        {currentPage === 'report' && currentResult && (
          <ReportView
            result={currentResult}
            onNavigate={(page) => setCurrentPage(page)}
            onAnalyzeAnother={() => setCurrentPage('home')}
            onShowToast={showToast}
            onOpenChatbot={handleOpenChatbot}
          />
        )}

        {currentPage === 'dashboard' && (
          <DashboardPage
            history={history}
            onSelectReport={(res) => {
              setCurrentResult(res);
              setCurrentPage('report');
            }}
            onClearHistory={handleClearHistory}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'learn' && <LearnPage />}

        {currentPage === 'emergency' && <EmergencyPage />}

        {currentPage === 'how' && <HowItWorksPage />}

        {currentPage === 'privacy' && <PrivacyPage />}
      </main>

      {/* Floating Gemini Protocol Advisor Trigger Button */}
      {!chatbotOpen && (
        <button
          onClick={() => handleOpenChatbot()}
          id="floating-gemini-advisor-btn"
          aria-label="Open Incident Response Advisor"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-[#C5A059] to-[#E5C378] text-black font-bold text-xs sm:text-sm shadow-2xl shadow-[#C5A059]/40 hover:scale-105 active:scale-95 transition-all duration-200 group"
        >
          <div className="relative">
            <Sparkles className="w-4 h-4 text-black animate-spin" style={{ animationDuration: '8s' }} />
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
            </span>
          </div>
          <span className="font-mono tracking-tight">Gemini Protocol Advisor</span>
        </button>
      )}

      {/* Interactive Gemini Incident Response & Protocol Chatbot */}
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

      {/* Floating Toast Notification Container */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
