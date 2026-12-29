import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Globe,
  Mail,
  MessageSquare,
  Briefcase,
  ShoppingBag,
  Camera,
  ShieldCheck,
  Zap,
  Microscope,
  UploadCloud,
  FileText,
  Folder,
  X,
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  FileUp,
  FolderUp,
  Image as ImageIcon,
  ClipboardPaste,
  AlertCircle,
} from 'lucide-react';
import { ContentType, AnalysisMode, ScannedFileItem, AnalysisResult } from '../types';
import { detectAndMaskPII } from '../utils/piiMasker';
import { SAMPLE_PRESETS, SamplePreset } from '../data/samplePresets';
import {
  SAMPLE_DOCUMENT_PRESETS,
  SampleDocumentPreset,
  formatBytes,
  getFileCategory,
  readFileAsBase64,
  readFileAsText,
  processSelectedFiles,
} from '../utils/fileProcessor';
import { BatchFolderView } from './BatchFolderView';

export interface AnalysisPayload {
  text: string;
  type: ContentType;
  mode: AnalysisMode;
  screenshotBase64?: string | null;
  screenshotMime?: string | null;
  documentBase64?: string | null;
  documentMime?: string | null;
  fileName?: string | null;
  fileSize?: number;
}

interface AnalyzePageProps {
  onStartAnalysis: (payload: AnalysisPayload) => Promise<void>;
  onViewReport: (result: AnalysisResult) => void;
  isAnalyzing: boolean;
  analysisStep: number;
  analysisError?: string | null;
  onDismissError?: () => void;
}

type WorkspaceTab = 'pdf' | 'image' | 'email' | 'url' | 'folder';

export const AnalyzePage: React.FC<AnalyzePageProps> = ({
  onStartAnalysis,
  onViewReport,
  isAnalyzing,
  analysisStep,
  analysisError,
  onDismissError,
}) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('pdf');

  // Text / Email / URL state
  const [inputText, setInputText] = useState('');
  const [selectedType, setSelectedType] = useState<ContentType>('auto');
  const [selectedMode, setSelectedMode] = useState<AnalysisMode>('quick');
  const [maskPiiPreview, setMaskPiiPreview] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  // Single File (PDF / Document / Image) state
  const [selectedFile, setSelectedFile] = useState<{
    file?: File;
    name: string;
    size: number;
    formattedSize: string;
    mime: string;
    category: 'pdf' | 'image' | 'document' | 'text' | 'archive' | 'other';
    base64?: string;
    textContent?: string;
    previewUrl?: string;
    isPreset?: boolean;
  } | null>(null);

  const [pasteFeedback, setPasteFeedback] = useState<string | null>(null);

  const showPasteNotification = (msg: string) => {
    setPasteFeedback(msg);
    setTimeout(() => setPasteFeedback(null), 3500);
  };

  // Batch Folder state
  const [folderName, setFolderName] = useState<string>('Uploaded Files');
  const [batchFiles, setBatchFiles] = useState<ScannedFileItem[]>([]);
  const [isScanningBatch, setIsScanningBatch] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<{ current: number; total: number; currentFileName?: string }>({
    current: 0,
    total: 0,
  });

  // Hidden input refs
  const imageInputRef = useRef<HTMLInputElement>(null);
  const singleFileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const multiFileInputRef = useRef<HTMLInputElement>(null);

  const piiCheck = detectAndMaskPII(inputText);

  const handleTabChange = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    if (tab === 'email') setSelectedType('email');
    if (tab === 'url') setSelectedType('url');
  };

  const handleSingleFileSelect = async (file: File) => {
    const category = getFileCategory(file.name, file.type);
    let base64: string | undefined;
    let textContent: string | undefined;
    let previewUrl: string | undefined;

    if (category === 'image') {
      previewUrl = URL.createObjectURL(file);
      const res = await readFileAsBase64(file);
      base64 = res.base64;
    } else if (category === 'pdf') {
      const res = await readFileAsBase64(file);
      base64 = res.base64;
    } else if (category === 'text' || category === 'document') {
      try {
        textContent = await readFileAsText(file);
      } catch {
        const res = await readFileAsBase64(file);
        base64 = res.base64;
      }
    } else {
      const res = await readFileAsBase64(file);
      base64 = res.base64;
    }

    setSelectedFile({
      file,
      name: file.name,
      size: file.size,
      formattedSize: formatBytes(file.size),
      mime: file.type || (category === 'pdf' ? 'application/pdf' : 'application/octet-stream'),
      category,
      base64,
      textContent,
      previewUrl,
    });
    setActiveTab(category === 'image' ? 'image' : 'pdf');
  };

  const handlePasteFromClipboard = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imageType = item.types.find((t) => t.startsWith('image/'));
          if (imageType) {
            const blob = await item.getType(imageType);
            const ext = imageType.split('/')[1] || 'png';
            const file = new File([blob], `clipboard_image_${Date.now()}.${ext}`, { type: imageType });
            await handleSingleFileSelect(file);
            showPasteNotification('Image ingested from clipboard.');
            return;
          }
          const pdfType = item.types.find((t) => t === 'application/pdf');
          if (pdfType) {
            const blob = await item.getType(pdfType);
            const file = new File([blob], `clipboard_document_${Date.now()}.pdf`, { type: 'application/pdf' });
            await handleSingleFileSelect(file);
            showPasteNotification('PDF document ingested from clipboard.');
            return;
          }
        }
      }

      const text = await navigator.clipboard.readText();
      if (text && text.trim().length > 0) {
        if (activeTab === 'pdf' || activeTab === 'image') {
          setSelectedFile({
            name: `clipboard_snippet_${Date.now()}.txt`,
            size: text.length * 2,
            formattedSize: `${Math.max(0.1, text.length / 1024).toFixed(1)} KB`,
            mime: 'text/plain',
            category: 'document',
            textContent: text,
          });
          showPasteNotification('Text document ingested from clipboard.');
        } else {
          setInputText(text);
          showPasteNotification('Text pasted into analysis input.');
        }
        return;
      }

      showPasteNotification('Clipboard is empty or format is unsupported.');
    } catch {
      showPasteNotification('Press Ctrl+V or Cmd+V to paste directly.');
    }
  };

  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            handleSingleFileSelect(file);
            showPasteNotification(`Ingested file: ${file.name}`);
            return;
          }
        }
      }

      const text = e.clipboardData?.getData('text');
      if (text && text.trim().length > 0) {
        e.preventDefault();
        setInputText(text);
        if (activeTab === 'pdf' || activeTab === 'image' || activeTab === 'folder') {
          setActiveTab(/^https?:\/\//i.test(text.trim()) ? 'url' : 'email');
        }
        showPasteNotification('Pasted text ready for analysis.');
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [activeTab]);

  const handlePresetSelect = (preset: SamplePreset) => {
    setInputText(preset.text);
    setSelectedType(preset.type);
    setActiveTab(preset.type === 'url' ? 'url' : 'email');
  };

  const handleSampleDocumentSelect = (preset: SampleDocumentPreset) => {
    setSelectedFile({
      name: preset.sampleFileName,
      size: preset.simulatedText.length * 2,
      formattedSize: `${Math.max(0.1, preset.simulatedText.length / 1024).toFixed(1)} KB`,
      mime: preset.category === 'pdf' ? 'application/pdf' : 'text/plain',
      category: preset.category,
      textContent: preset.simulatedText,
      isPreset: true,
    });
    setActiveTab('pdf');
  };

  const handleFolderSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const firstItemPath = (files[0] as any).webkitRelativePath || '';
    setFolderName(firstItemPath ? firstItemPath.split('/')[0] : 'Scanned Folder');
    const processed = await processSelectedFiles(files);
    setBatchFiles(processed);
    setActiveTab('folder');
  };

  const handleAddMoreFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const processed = await processSelectedFiles(files);
    setBatchFiles((prev) => [...prev, ...processed]);
  };

  const handleStartBatchScan = async () => {
    if (isScanningBatch || batchFiles.length === 0) return;
    setIsScanningBatch(true);
    const pendingItems = batchFiles.filter((f) => f.status === 'idle');
    const totalToScan = pendingItems.length;
    setScanProgress({ current: 0, total: totalToScan });

    let count = 0;
    const updatedFiles = [...batchFiles];

    for (let i = 0; i < updatedFiles.length; i++) {
      const item = updatedFiles[i];
      if (item.status !== 'idle') continue;

      item.status = 'analyzing';
      setBatchFiles([...updatedFiles]);
      setScanProgress({ current: count + 1, total: totalToScan, currentFileName: item.name });

      try {
        let textToScan = item.textContent || '';
        let base64ToScan = item.base64;

        if (!textToScan && !base64ToScan && item.file) {
          if (item.category === 'text' || item.category === 'document') {
            try {
              textToScan = await readFileAsText(item.file);
              item.textContent = textToScan;
            } catch {
              const res = await readFileAsBase64(item.file);
              base64ToScan = res.base64;
              item.base64 = res.base64;
            }
          } else {
            const res = await readFileAsBase64(item.file);
            base64ToScan = res.base64;
            item.base64 = res.base64;
          }
        }

        let endpoint = '/api/analyze';
        let bodyPayload: any = {
          text: textToScan || `[File Attachment: ${item.name}]`,
          type: item.category === 'pdf' ? 'pdf' : item.category === 'image' ? 'screenshot' : 'file',
          mode: 'quick',
        };

        if (item.category === 'pdf' || item.category === 'document' || base64ToScan) {
          endpoint = '/api/analyze-document';
          bodyPayload = {
            documentBase64: base64ToScan || null,
            mimeType: item.mimeType || (item.category === 'pdf' ? 'application/pdf' : 'application/octet-stream'),
            fileName: item.name,
            textContent: textToScan,
          };
        }

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyPayload),
        });

        if (!res.ok) {
          throw new Error(`Analysis endpoint returned ${res.status}`);
        }

        const data = await res.json();
        if (typeof data.riskScore !== 'number') {
          throw new Error(data.error || 'No risk score returned from server.');
        }

        const score = data.riskScore;
        const riskLevel =
          score >= 70
            ? { level: 'critical' as const, label: 'HIGH RISK', color: '#dc2626', badgeBg: 'rgba(220, 38, 38, 0.14)', borderColor: 'rgba(220, 38, 38, 0.5)', textColor: '#f87171', description: 'Elevated deceptive indicators identified.' }
            : score >= 40
            ? { level: 'suspicious' as const, label: 'SUSPICIOUS', color: '#d97706', badgeBg: 'rgba(217, 119, 6, 0.12)', borderColor: 'rgba(217, 119, 6, 0.45)', textColor: '#fbbf24', description: 'Review carefully before acting.' }
            : { level: 'low' as const, label: 'LOW RISK', color: '#14b8a6', badgeBg: 'rgba(20, 184, 166, 0.12)', borderColor: 'rgba(20, 184, 166, 0.4)', textColor: '#2dd4bf', description: 'Low risk does not guarantee safety.' };

        item.status = 'done';
        item.result = {
          id: `batch-${Date.now()}-${i}`,
          score,
          level: riskLevel,
          confidence: data.confidence || 80,
          type: item.category === 'pdf' ? 'pdf' : item.category === 'image' ? 'screenshot' : 'file',
          contentTypeDetected: data.contentTypeDetected || `${item.category.toUpperCase()} Inspection`,
          signals: data.signals || [],
          evidence: data.evidence || [],
          reasoning: data.reasoning || 'Analysis completed.',
          actions: data.actions || [],
          verificationSteps: data.verificationSteps || ['Verify through official independent channels.'],
          riskSummary: data.riskSummary || `${riskLevel.label} — ${item.name}`,
          extractedText: data.extractedText || textToScan || null,
          inputText: `File: ${item.name} (${item.relativePath})\nSize: ${item.formattedSize}\n\n${textToScan || '[Binary/PDF Data]'}`,
          timestamp: Date.now(),
          isLikelySafe: score < 40,
          usedAi: Boolean(data.success && !data.fallback),
          documentMeta: {
            fileName: item.name,
            fileSize: item.size,
            formattedSize: item.formattedSize,
            mimeType: item.mimeType,
            extension: item.extension,
            isPdf: item.category === 'pdf',
            sourcePath: item.relativePath,
          },
        };
      } catch (err: any) {
        item.status = 'error';
        item.error = err?.message || 'Analysis failed';
      }

      count++;
      setScanProgress({ current: count, total: totalToScan });
      setBatchFiles([...updatedFiles]);
    }

    setIsScanningBatch(false);
  };

  const handleScanSingleFileFromBatch = async (targetItem: ScannedFileItem) => {
    setBatchFiles((prev) =>
      prev.map((f) => (f.id === targetItem.id ? { ...f, status: 'analyzing' as const, error: undefined } : f))
    );

    try {
      let textToScan = targetItem.textContent || '';
      let base64ToScan = targetItem.base64;

      if (!textToScan && !base64ToScan && targetItem.file) {
        if (targetItem.category === 'text' || targetItem.category === 'document') {
          textToScan = await readFileAsText(targetItem.file);
        } else {
          const res = await readFileAsBase64(targetItem.file);
          base64ToScan = res.base64;
        }
      }

      let endpoint = '/api/analyze';
      let bodyPayload: any = {
        text: textToScan || `[File Attachment: ${targetItem.name}]`,
        type: targetItem.category === 'pdf' ? 'pdf' : 'file',
        mode: 'quick',
      };

      if (targetItem.category === 'pdf' || targetItem.category === 'document' || base64ToScan) {
        endpoint = '/api/analyze-document';
        bodyPayload = {
          documentBase64: base64ToScan || null,
          mimeType: targetItem.mimeType || 'application/pdf',
          fileName: targetItem.name,
          textContent: textToScan,
        };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);

      const data = await res.json();
      if (typeof data.riskScore !== 'number') {
        throw new Error(data.error || 'No risk score returned.');
      }

      const score = data.riskScore;
      const riskLevel =
        score >= 70
          ? { level: 'critical' as const, label: 'HIGH RISK', color: '#dc2626', badgeBg: 'rgba(220, 38, 38, 0.14)', borderColor: 'rgba(220, 38, 38, 0.5)', textColor: '#f87171', description: 'Elevated deceptive indicators identified.' }
          : score >= 40
          ? { level: 'suspicious' as const, label: 'SUSPICIOUS', color: '#d97706', badgeBg: 'rgba(217, 119, 6, 0.12)', borderColor: 'rgba(217, 119, 6, 0.45)', textColor: '#fbbf24', description: 'Review carefully before acting.' }
          : { level: 'low' as const, label: 'LOW RISK', color: '#14b8a6', badgeBg: 'rgba(20, 184, 166, 0.12)', borderColor: 'rgba(20, 184, 166, 0.4)', textColor: '#2dd4bf', description: 'Low risk does not guarantee safety.' };

      const resultObj: AnalysisResult = {
        id: `batch-single-${Date.now()}`,
        score,
        level: riskLevel,
        confidence: data.confidence || 80,
        type: targetItem.category === 'pdf' ? 'pdf' : 'file',
        contentTypeDetected: data.contentTypeDetected || `${targetItem.category.toUpperCase()} File`,
        signals: data.signals || [],
        evidence: data.evidence || [],
        reasoning: data.reasoning || 'Analysis completed.',
        actions: data.actions || [],
        verificationSteps: data.verificationSteps || ['Verify through official channels.'],
        riskSummary: data.riskSummary || `${riskLevel.label} — ${targetItem.name}`,
        extractedText: data.extractedText || textToScan || null,
        inputText: `File: ${targetItem.name} (${targetItem.relativePath})\nSize: ${targetItem.formattedSize}`,
        timestamp: Date.now(),
        isLikelySafe: score < 40,
        usedAi: Boolean(data.success && !data.fallback),
        documentMeta: {
          fileName: targetItem.name,
          fileSize: targetItem.size,
          formattedSize: targetItem.formattedSize,
          mimeType: targetItem.mimeType,
          extension: targetItem.extension,
          isPdf: targetItem.category === 'pdf',
          sourcePath: targetItem.relativePath,
        },
      };

      setBatchFiles((prev) =>
        prev.map((f) => (f.id === targetItem.id ? { ...f, status: 'done' as const, result: resultObj } : f))
      );
    } catch (err: any) {
      setBatchFiles((prev) =>
        prev.map((f) =>
          f.id === targetItem.id ? { ...f, status: 'error' as const, error: err?.message || 'Failed to analyze' } : f
        )
      );
    }
  };

  const handleTextSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;
    const textToAnalyze = maskPiiPreview ? piiCheck.maskedText : inputText;
    const inferredType: ContentType = activeTab === 'url' ? 'url' : activeTab === 'email' ? 'email' : selectedType;

    onStartAnalysis({
      text: textToAnalyze,
      type: inferredType,
      mode: selectedMode,
    });
  };

  const handleSingleFileSubmit = () => {
    if (!selectedFile) return;
    const isPdf = selectedFile.category === 'pdf';
    const isImage = selectedFile.category === 'image';

    onStartAnalysis({
      text: selectedFile.textContent || `[File Attachment: ${selectedFile.name} — Size: ${selectedFile.formattedSize}]`,
      type: isPdf ? 'pdf' : isImage ? 'screenshot' : 'file',
      mode: selectedMode,
      documentBase64: selectedFile.base64 || null,
      documentMime: selectedFile.mime,
      screenshotBase64: isImage ? selectedFile.base64 : null,
      screenshotMime: isImage ? selectedFile.mime : null,
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
    });
  };

  const handleGenericDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      if (e.dataTransfer.items.length > 1) {
        handleFolderSelect(e.dataTransfer.files);
        return;
      }
      const entry = (e.dataTransfer.items[0] as any).webkitGetAsEntry?.();
      if (entry && entry.isDirectory) {
        handleFolderSelect(e.dataTransfer.files);
        return;
      }
    }

    if (e.dataTransfer.files?.[0]) {
      handleSingleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const workspaceTabs: Array<{ id: WorkspaceTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'pdf', label: 'PDF & Documents', icon: FileText },
    { id: 'image', label: 'Images & Screenshots', icon: ImageIcon },
    { id: 'email', label: 'Email & Text', icon: Mail },
    { id: 'url', label: 'URLs & Links', icon: Globe },
    { id: 'folder', label: 'Folder Batch', icon: Folder },
  ];

  const subTypes = [
    { type: 'auto' as ContentType, label: 'Auto-Detect' },
    { type: 'email' as ContentType, label: 'Email' },
    { type: 'sms' as ContentType, label: 'SMS / Messaging' },
    { type: 'job' as ContentType, label: 'Job Offer' },
    { type: 'product' as ContentType, label: 'Listing' },
  ];

  // 5-stage honest cinematic scanning sequence mapped directly to analysisStep (0..4)
  const scanStages = [
    { label: 'Content Received', detail: 'Reading input payload and validating format' },
    { label: 'Initial Inspection', detail: 'Evaluating structure, links, and local forensic signals' },
    { label: 'Security Examination', detail: 'Submitting content to backend analysis engine' },
    { label: 'Threat Identification', detail: 'Extracting risk indicators, quotes, and rationale' },
    { label: 'Final Assessment', detail: 'Preparing classification and recommended actions' },
  ];

  return (
    <section
      id="analyze"
      className="relative z-10 py-24 sm:py-32 px-5 sm:px-8 border-t border-slate-200/[0.08] bg-[#05080f]/86"
    >
      {/* Hidden inputs */}
      <input
        type="file"
        ref={imageInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleSingleFileSelect(e.target.files[0]);
        }}
      />
      <input
        type="file"
        ref={singleFileInputRef}
        accept=".pdf,.png,.jpg,.jpeg,.webp,.eml,.msg,.txt,.html,.json,.csv,.doc,.docx,.rtf"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleSingleFileSelect(e.target.files[0]);
        }}
      />
      <input
        type="file"
        ref={folderInputRef}
        // @ts-ignore
        webkitdirectory="true"
        directory="true"
        multiple
        className="hidden"
        onChange={(e) => handleFolderSelect(e.target.files)}
      />
      <input
        type="file"
        ref={multiFileInputRef}
        multiple
        className="hidden"
        onChange={(e) => handleAddMoreFiles(e.target.files)}
      />

      <div className="max-w-6xl mx-auto">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mb-12"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#60a5fa] mb-4">
            Analysis Workspace
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.08] mb-4">
            Before you trust it. Verify it.
          </h2>
          <p className="text-base sm:text-lg text-[#94a3b8] leading-relaxed">
            Analyze suspicious digital content with one intelligent security platform.
          </p>
        </motion.div>

        {/* Explicit Error Banner if real analysis fails */}
        {analysisError && (
          <div className="mb-6 p-4 border border-[#dc2626]/50 bg-[#dc2626]/10 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#f87171] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-[#fecaca]">Analysis Failed</p>
                <p className="text-xs text-[#fca5a5]/90 mt-0.5">{analysisError}</p>
              </div>
            </div>
            {onDismissError && (
              <button
                onClick={onDismissError}
                className="text-[#fca5a5] hover:text-white p-1 cursor-pointer"
                aria-label="Dismiss error"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Architectural Workspace Shell */}
        <div className="border border-slate-200/12 bg-[#070b14]">
          {/* Top Underline Navigation Bar */}
          <div className="flex items-center justify-between gap-4 px-5 sm:px-8 border-b border-slate-200/10 overflow-x-auto">
            <div className="flex items-center gap-6 sm:gap-7">
              {workspaceTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    id={`mode-tab-${tab.id}`}
                    onClick={() => handleTabChange(tab.id)}
                    className={`relative flex items-center gap-2 py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active ? 'text-white' : 'text-[#64748b] hover:text-[#cbd5e1]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-[#60a5fa]' : 'text-[#64748b]'}`} />
                    <span>{tab.label}</span>
                    {tab.id === 'folder' && batchFiles.length > 0 && (
                      <span className="text-[11px] font-mono text-[#60a5fa] tabular-nums">
                        ({batchFiles.length})
                      </span>
                    )}
                    {active && (
                      <motion.div
                        layoutId="workspace-tab-underline"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#3b82f6]"
                        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handlePasteFromClipboard}
              className="hidden sm:inline-flex items-center gap-2 py-1.5 px-3 text-xs font-medium text-[#cbd5e1] border border-slate-200/15 hover:border-slate-200/35 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Paste file, image, or text from clipboard (Ctrl+V)"
            >
              <ClipboardPaste className="w-3.5 h-3.5 text-[#60a5fa]" />
              <span>Paste Clipboard</span>
            </button>
          </div>

          {/* Workspace Content Body */}
          <div className="p-6 sm:p-8 lg:p-10">
            {/* ── PDF & DOCUMENT TAB ── */}
            {activeTab === 'pdf' && (
              <div className="space-y-8">
                {selectedFile && selectedFile.category !== 'image' ? (
                  <div className="border border-slate-200/15 bg-[#05080f] p-6 space-y-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-11 h-11 flex items-center justify-center border border-[#3b82f6]/35 bg-[#3b82f6]/10 text-[#60a5fa] shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-3 flex-wrap mb-1">
                            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#60a5fa]">
                              {selectedFile.category}
                            </span>
                            <span className="text-xs font-mono text-[#94a3b8] tabular-nums">
                              {selectedFile.formattedSize}
                            </span>
                            {selectedFile.isPreset && (
                              <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#fbbf24]">
                                Simulated Sample
                              </span>
                            )}
                          </div>
                          <h3 className="text-base sm:text-lg font-medium text-white break-all">
                            {selectedFile.name}
                          </h3>
                          <p className="text-xs font-mono text-[#64748b] mt-0.5">{selectedFile.mime}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="p-2 text-[#64748b] hover:text-white border border-transparent hover:border-slate-200/15 transition-colors cursor-pointer"
                        aria-label="Remove file"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {selectedFile.textContent && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#64748b]">
                          Document Preview
                        </p>
                        <div className="p-4 bg-[#070b14] border border-slate-200/10 font-mono text-xs text-[#cbd5e1] max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                          {selectedFile.textContent}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200/10">
                      <span className="text-xs text-[#94a3b8]">
                        Ready for inspection via document analysis engine.
                      </span>
                      <button
                        type="button"
                        onClick={handleSingleFileSubmit}
                        disabled={isAnalyzing}
                        className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[#e2e8f0] hover:bg-white text-[#04060a] text-sm font-semibold transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Document'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleGenericDrop}
                    onClick={() => singleFileInputRef.current?.click()}
                    className={`border border-dashed p-10 sm:p-14 text-center cursor-pointer transition-colors ${
                      isDragOver
                        ? 'border-[#3b82f6] bg-[#3b82f6]/[0.06]'
                        : 'border-slate-200/20 hover:border-slate-200/40 bg-[#05080f]'
                    }`}
                  >
                    <UploadCloud className="w-8 h-8 text-[#60a5fa] mx-auto mb-4 stroke-[1.5]" />
                    <h3 className="text-base sm:text-lg font-medium text-white mb-1.5">
                      Drop a PDF or document to inspect
                    </h3>
                    <p className="text-sm text-[#94a3b8] max-w-md mx-auto mb-6">
                      Supports PDF, EML, MSG, TXT, CSV, DOC, and DOCX files. You can also press Ctrl+V to paste directly.
                    </p>
                    <div className="flex items-center justify-center gap-3 flex-wrap">
                      <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#e2e8f0] text-[#04060a] text-xs font-semibold">
                        <FileUp className="w-3.5 h-3.5" />
                        Select File
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePasteFromClipboard();
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200/20 text-[#cbd5e1] hover:text-white text-xs font-medium cursor-pointer"
                      >
                        <ClipboardPaste className="w-3.5 h-3.5 text-[#60a5fa]" />
                        Paste Clipboard
                      </button>
                    </div>
                  </div>
                )}

                {/* Sample document quick loaders */}
                <div className="space-y-3 pt-2 border-t border-slate-200/[0.07]">
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#64748b]">
                    Simulated Sample Documents
                  </p>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {SAMPLE_DOCUMENT_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSampleDocumentSelect(preset)}
                        className="p-4 border border-slate-200/10 hover:border-[#3b82f6]/45 bg-[#05080f] text-left transition-colors cursor-pointer group"
                      >
                        <p className="text-sm font-medium text-[#e2e8f0] group-hover:text-white mb-1 truncate">
                          {preset.name}
                        </p>
                        <p className="text-xs text-[#64748b] line-clamp-1">{preset.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── IMAGE & SCREENSHOT TAB ── */}
            {activeTab === 'image' && (
              <div className="space-y-6">
                {selectedFile && selectedFile.category === 'image' ? (
                  <div className="grid md:grid-cols-12 border border-slate-200/15 bg-[#05080f]">
                    <div className="md:col-span-6 p-5 border-b md:border-b-0 md:border-r border-slate-200/10 flex items-center justify-center bg-[#04060a]">
                      {selectedFile.previewUrl ? (
                        <img
                          src={selectedFile.previewUrl}
                          alt={selectedFile.name}
                          className="max-h-72 w-auto object-contain border border-slate-200/10"
                        />
                      ) : (
                        <ImageIcon className="w-10 h-10 text-[#64748b]" />
                      )}
                    </div>
                    <div className="md:col-span-6 p-6 flex flex-col justify-between gap-6">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#60a5fa]">
                            Image Attachment
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedFile(null)}
                            className="text-[#64748b] hover:text-white cursor-pointer"
                            aria-label="Remove image"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <h3 className="text-base font-medium text-white break-all">{selectedFile.name}</h3>
                        <p className="text-xs font-mono text-[#94a3b8] tabular-nums">
                          {selectedFile.formattedSize} • {selectedFile.mime}
                        </p>
                        <p className="text-xs text-[#64748b] pt-2 leading-relaxed">
                          Checks visible text, impersonation cues, payment requests, and potential layout anomalies where supported.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleSingleFileSubmit}
                        disabled={isAnalyzing}
                        className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[#e2e8f0] hover:bg-white text-[#04060a] text-sm font-semibold transition-colors disabled:opacity-40 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Image'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleGenericDrop}
                    onClick={() => imageInputRef.current?.click()}
                    className={`border border-dashed p-10 sm:p-14 text-center cursor-pointer transition-colors ${
                      isDragOver
                        ? 'border-[#3b82f6] bg-[#3b82f6]/[0.06]'
                        : 'border-slate-200/20 hover:border-slate-200/40 bg-[#05080f]'
                    }`}
                  >
                    <Camera className="w-8 h-8 text-[#60a5fa] mx-auto mb-4 stroke-[1.5]" />
                    <h3 className="text-base sm:text-lg font-medium text-white mb-1.5">
                      Upload a screenshot or payment receipt
                    </h3>
                    <p className="text-sm text-[#94a3b8] max-w-md mx-auto mb-6">
                      Drop a PNG, JPEG, or WEBP image, browse your device, or press Ctrl+V to paste directly from clipboard.
                    </p>
                    <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#e2e8f0] text-[#04060a] text-xs font-semibold">
                      <UploadCloud className="w-3.5 h-3.5" />
                      Select Image
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* ── EMAIL & TEXT / URL TABS ── */}
            {(activeTab === 'email' || activeTab === 'url') && (
              <form onSubmit={handleTextSubmit} className="space-y-6">
                {activeTab === 'email' && (
                  <div className="flex items-center gap-5 overflow-x-auto border-b border-slate-200/[0.07] pb-3">
                    <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#64748b] shrink-0">
                      Context
                    </span>
                    {subTypes.map((st) => (
                      <button
                        key={st.type}
                        type="button"
                        onClick={() => setSelectedType(st.type)}
                        className={`text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                          selectedType === st.type ? 'text-[#60a5fa]' : 'text-[#94a3b8] hover:text-white'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* PII Alert */}
                {piiCheck.hasPII && (
                  <div className="p-3.5 border border-[#d97706]/45 bg-[#d97706]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#fde68a]">
                    <div className="flex items-center gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-[#fbbf24] shrink-0" />
                      <span>
                        Sensitive data detected ({piiCheck.typesFound.join(', ')}). Redact locally before submitting.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMaskPiiPreview((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#d97706]/50 bg-[#05080f] text-[#fde68a] font-medium shrink-0 cursor-pointer"
                    >
                      {maskPiiPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {maskPiiPreview ? 'Masking Active' : 'Mask Sensitive Data'}
                    </button>
                  </div>
                )}

                {/* Input surface */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleGenericDrop}
                  className={`border transition-colors bg-[#05080f] ${
                    isDragOver
                      ? 'border-[#3b82f6]'
                      : 'border-slate-200/15 focus-within:border-[#3b82f6]/70'
                  }`}
                >
                  {activeTab === 'url' ? (
                    <div className="flex items-center px-4">
                      <Globe className="w-4 h-4 text-[#64748b] shrink-0 mr-3" />
                      <input
                        id="main-scan-input"
                        type="text"
                        value={maskPiiPreview ? piiCheck.maskedText : inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="https://example-verification-portal.invalid/login"
                        className="w-full py-4 bg-transparent text-sm sm:text-base font-mono text-white placeholder:text-[#475569] focus:outline-none"
                      />
                    </div>
                  ) : (
                    <textarea
                      id="main-scan-input"
                      value={maskPiiPreview ? piiCheck.maskedText : inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Paste sender headers, email body, message text, or drag a file here..."
                      rows={6}
                      className="w-full p-5 bg-transparent text-sm sm:text-base text-[#e2e8f0] placeholder:text-[#475569] focus:outline-none resize-y min-h-[160px] leading-relaxed"
                    />
                  )}

                  <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-slate-200/[0.08] bg-[#070b14]">
                    <div className="flex items-center gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={handlePasteFromClipboard}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#cbd5e1] hover:text-white cursor-pointer"
                      >
                        <ClipboardPaste className="w-3.5 h-3.5 text-[#60a5fa]" />
                        Paste
                      </button>
                      <button
                        type="button"
                        onClick={() => singleFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94a3b8] hover:text-white cursor-pointer"
                      >
                        <FileUp className="w-3.5 h-3.5" />
                        Attach File
                      </button>
                    </div>
                    <span className="font-mono text-[11px] text-[#64748b] tabular-nums">
                      {inputText.length} / 5,000
                    </span>
                  </div>
                </div>

                {/* Quick sample presets */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#64748b] mr-1">
                    Samples:
                  </span>
                  {SAMPLE_PRESETS.filter((p) => (activeTab === 'url' ? p.type === 'url' : p.type !== 'url')).map(
                    (preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handlePresetSelect(preset)}
                        className="text-xs px-2.5 py-1 border border-slate-200/12 text-[#94a3b8] hover:text-white hover:border-slate-200/30 transition-colors cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    )
                  )}
                </div>

                {/* Mode selector & Primary Submit */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200/10">
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-[#64748b]">Depth</span>
                    <div className="inline-flex border border-slate-200/15 bg-[#05080f]">
                      <button
                        type="button"
                        onClick={() => setSelectedMode('quick')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          selectedMode === 'quick'
                            ? 'bg-[#3b82f6]/15 text-[#93c5fd]'
                            : 'text-[#64748b] hover:text-white'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        Standard
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedMode('deep')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border-l border-slate-200/15 transition-colors cursor-pointer ${
                          selectedMode === 'deep'
                            ? 'bg-[#3b82f6]/15 text-[#93c5fd]'
                            : 'text-[#64748b] hover:text-white'
                        }`}
                      >
                        <Microscope className="w-3.5 h-3.5" />
                        Deep Review
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    id="analyze-submit-btn"
                    disabled={isAnalyzing || !inputText.trim()}
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3 bg-[#e2e8f0] hover:bg-white text-[#04060a] text-sm font-semibold tracking-tight transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Content'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {/* ── FOLDER BATCH TAB ── */}
            {activeTab === 'folder' && (
              <div>
                {batchFiles.length > 0 ? (
                  <BatchFolderView
                    folderName={folderName}
                    files={batchFiles}
                    isScanningBatch={isScanningBatch}
                    scanProgress={scanProgress}
                    onStartBatchScan={handleStartBatchScan}
                    onScanSingleFile={handleScanSingleFileFromBatch}
                    onViewReport={onViewReport}
                    onClearFiles={() => setBatchFiles([])}
                    onAddMoreFiles={() => multiFileInputRef.current?.click()}
                    onAddMoreFolder={() => folderInputRef.current?.click()}
                  />
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleGenericDrop}
                    className={`border border-dashed p-12 text-center transition-colors ${
                      isDragOver
                        ? 'border-[#3b82f6] bg-[#3b82f6]/[0.06]'
                        : 'border-slate-200/20 bg-[#05080f]'
                    }`}
                  >
                    <FolderUp className="w-8 h-8 text-[#60a5fa] mx-auto mb-4 stroke-[1.5]" />
                    <h3 className="text-base sm:text-lg font-medium text-white mb-1.5">
                      Scan a directory of files
                    </h3>
                    <p className="text-sm text-[#94a3b8] max-w-md mx-auto mb-6">
                      Inspect multiple PDFs, screenshots, invoices, or emails in sequence with summary export.
                    </p>
                    <div className="flex items-center justify-center gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={() => folderInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#e2e8f0] hover:bg-white text-[#04060a] text-xs font-semibold cursor-pointer"
                      >
                        <Folder className="w-3.5 h-3.5" />
                        Select Folder
                      </button>
                      <button
                        type="button"
                        onClick={() => multiFileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-200/20 text-[#cbd5e1] hover:text-white text-xs font-medium cursor-pointer"
                      >
                        <FileUp className="w-3.5 h-3.5" />
                        Select Multiple Files
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Subtle clipboard toast */}
        <AnimatePresence>
          {pasteFeedback && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="fixed bottom-6 left-6 z-50 px-4 py-3 border border-slate-200/20 bg-[#070b14] text-xs text-[#e2e8f0] flex items-center gap-2.5"
            >
              <ClipboardPaste className="w-4 h-4 text-[#60a5fa]" />
              <span>{pasteFeedback}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Honest 5-Stage Cinematic Scanning Modal */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              id="analyzing-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060a]/92 p-5"
            >
              <div className="relative w-full max-w-lg border border-slate-200/15 bg-[#070b14] p-7 sm:p-9 overflow-hidden">
                {/* Sweeping inspection beam */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-16 ss-scan-beam-fast"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(59,130,246,0) 0%, rgba(59,130,246,0.16) 80%, rgba(96,165,250,0.6) 100%)',
                    borderBottom: '1px solid rgba(96,165,250,0.6)',
                  }}
                />

                <div className="relative z-10 space-y-6">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#60a5fa] mb-2">
                      Active Inspection
                    </p>
                    <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                      Examining submitted content
                    </h3>
                    <p className="text-xs text-[#94a3b8] mt-1">
                      Progress reflects live verification steps. Results appear once processing completes.
                    </p>
                  </div>

                  {/* Thin progress bar */}
                  <div className="h-[2px] w-full bg-slate-200/10 overflow-hidden">
                    <div
                      className="h-full bg-[#3b82f6] transition-all duration-300"
                      style={{ width: `${Math.min(100, ((analysisStep + 1) / scanStages.length) * 100)}%` }}
                    />
                  </div>

                  <div className="space-y-3">
                    {scanStages.map((stage, idx) => {
                      const isDone = analysisStep > idx;
                      const isCurrent = analysisStep === idx;
                      return (
                        <div
                          key={stage.label}
                          className={`flex items-start gap-3.5 py-2 border-b border-slate-200/[0.06] last:border-b-0 transition-opacity ${
                            isDone || isCurrent ? 'opacity-100' : 'opacity-40'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-[#14b8a6]" />
                            ) : isCurrent ? (
                              <div className="w-4 h-4 rounded-full border-2 border-[#3b82f6] border-t-transparent animate-spin" />
                            ) : (
                              <div className="w-4 h-4 rounded-full border border-slate-600" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className={`text-sm font-medium ${isCurrent ? 'text-white' : isDone ? 'text-[#cbd5e1]' : 'text-[#64748b]'}`}>
                              {`0${idx + 1} — ${stage.label}`}
                            </p>
                            <p className="text-xs text-[#64748b]">{stage.detail}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
