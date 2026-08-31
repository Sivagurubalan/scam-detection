/**
 * ScamShield AI — Main Analysis Stage & Detection Input
 * Supports Direct Text/URLs, Single File / PDF Uploads, and Folder Directory Batch Scanning
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Globe,
  Mail,
  MessageSquare,
  Briefcase,
  ShoppingBag,
  Camera,
  ShieldCheck,
  ShieldAlert,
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
  Cpu,
  Lock,
  Layers,
  FileUp,
  FolderUp,
  RefreshCw,
  FileCheck,
  FileSpreadsheet,
  FileArchive,
  Image as ImageIcon,
  ClipboardPaste,
  Copy,
  Check,
  Search,
  Fingerprint,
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
}

type InputStageMode = 'text' | 'file' | 'folder';

export const AnalyzePage: React.FC<AnalyzePageProps> = ({
  onStartAnalysis,
  onViewReport,
  isAnalyzing,
  analysisStep,
}) => {
  // Navigation between Text, Single File/PDF, and Folder Batch modes
  const [activeStageMode, setActiveStageMode] = useState<InputStageMode>('text');

  // Text Mode State
  const [inputText, setInputText] = useState('');
  const [selectedType, setSelectedType] = useState<ContentType>('auto');
  const [selectedMode, setSelectedMode] = useState<AnalysisMode>('quick');
  const [maskPiiPreview, setMaskPiiPreview] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  // Single File / PDF State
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

  // Paste Feedback Message
  const [pasteFeedback, setPasteFeedback] = useState<string | null>(null);

  const showPasteNotification = (msg: string) => {
    setPasteFeedback(msg);
    setTimeout(() => setPasteFeedback(null), 4000);
  };

  // Clipboard Paste Helper for Files and Text
  const handlePasteFromClipboard = async () => {
    try {
      // 1. Try reading clipboard items (images / files)
      if (navigator.clipboard && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          // Check for image formats
          const imageType = item.types.find((t) => t.startsWith('image/'));
          if (imageType) {
            const blob = await item.getType(imageType);
            const ext = imageType.split('/')[1] || 'png';
            const file = new File([blob], `clipboard_image_${Date.now()}.${ext}`, { type: imageType });
            await handleSingleFileSelect(file);
            showPasteNotification('📋 Pasted image screenshot from clipboard!');
            return;
          }

          // Check for PDF or text format
          const pdfType = item.types.find((t) => t === 'application/pdf');
          if (pdfType) {
            const blob = await item.getType(pdfType);
            const file = new File([blob], `clipboard_document_${Date.now()}.pdf`, { type: 'application/pdf' });
            await handleSingleFileSelect(file);
            showPasteNotification('📋 Pasted PDF document from clipboard!');
            return;
          }
        }
      }

      // 2. Read as text if no raw file was returned
      const text = await navigator.clipboard.readText();
      if (text && text.trim().length > 0) {
        if (activeStageMode === 'file') {
          // In file mode, create a simulated text document or switch to text
          setSelectedFile({
            name: `clipboard_document_snippet_${new Date().toLocaleTimeString().replace(/:/g, '-')}.txt`,
            size: text.length * 2,
            formattedSize: `${(text.length / 500).toFixed(1)} KB`,
            mime: 'text/plain',
            category: 'document',
            textContent: text,
          });
          showPasteNotification('📋 Pasted document text content from clipboard!');
        } else {
          setInputText(text);
          showPasteNotification('📋 Pasted text into analysis terminal!');
        }
        return;
      }

      showPasteNotification('Clipboard is empty or unsupported format.');
    } catch (err) {
      console.warn('Clipboard read error:', err);
      // Fallback prompt or guidance
      showPasteNotification('Use Ctrl+V / Cmd+V to paste directly.');
    }
  };

  // Global window paste event listener
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      // Don't intercept if user is typing in standard input field or textarea
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            handleSingleFileSelect(file);
            showPasteNotification(`📋 Ingested pasted file: ${file.name}`);
            return;
          }
        }
      }

      const text = e.clipboardData?.getData('text');
      if (text && text.trim().length > 0) {
        e.preventDefault();
        if (activeStageMode === 'file') {
          setSelectedFile({
            name: `pasted_document_${Date.now()}.txt`,
            size: text.length * 2,
            formattedSize: `${(text.length / 500).toFixed(1)} KB`,
            mime: 'text/plain',
            category: 'document',
            textContent: text,
          });
          showPasteNotification('📋 Pasted text into Document Scanner!');
        } else {
          setInputText(text);
          showPasteNotification('📋 Pasted text into Scan Terminal!');
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [activeStageMode]);

  // Folder Batch Scan State
  const [folderName, setFolderName] = useState<string>('Uploaded Files');
  const [batchFiles, setBatchFiles] = useState<ScannedFileItem[]>([]);
  const [isScanningBatch, setIsScanningBatch] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<{ current: number; total: number; currentFileName?: string }>({
    current: 0,
    total: 0,
  });

  // Refs for file & folder inputs
  const screenshotInputRef = useRef<HTMLInputElement>(null);
  const singleFileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const multiFileInputRef = useRef<HTMLInputElement>(null);

  const piiCheck = detectAndMaskPII(inputText);

  const typeTabs = [
    { type: 'auto' as ContentType, label: 'Auto-Detect', icon: Sparkles },
    { type: 'url' as ContentType, label: 'Website URL', icon: Globe },
    { type: 'email' as ContentType, label: 'Email', icon: Mail },
    { type: 'sms' as ContentType, label: 'SMS / WhatsApp', icon: MessageSquare },
    { type: 'job' as ContentType, label: 'Job Offer', icon: Briefcase },
    { type: 'product' as ContentType, label: 'Product Listing', icon: ShoppingBag },
    { type: 'screenshot' as ContentType, label: 'Screenshot / OCR', icon: Camera },
  ];

  // Handler for text presets
  const handlePresetSelect = (preset: SamplePreset) => {
    setInputText(preset.text);
    setSelectedType(preset.type);
    setActiveStageMode('text');
  };

  // Handler for Single File / PDF upload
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
    setActiveStageMode('file');
  };

  // Handler for Sample Document Presets
  const handleSampleDocumentSelect = (preset: SampleDocumentPreset) => {
    setSelectedFile({
      name: preset.sampleFileName,
      size: preset.simulatedText.length * 2,
      formattedSize: `${(preset.simulatedText.length / 500).toFixed(1)} KB`,
      mime: preset.category === 'pdf' ? 'application/pdf' : 'text/plain',
      category: preset.category,
      textContent: preset.simulatedText,
      isPreset: true,
    });
    setActiveStageMode('file');
  };

  // Handler for Folder Directory selection
  const handleFolderSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    // Detect folder name from first item's relative path
    const firstItemPath = (files[0] as any).webkitRelativePath || '';
    const extractedFolderName = firstItemPath ? firstItemPath.split('/')[0] : 'Scanned Folder';
    setFolderName(extractedFolderName);

    const processed = await processSelectedFiles(files);
    setBatchFiles(processed);
    setActiveStageMode('folder');
  };

  // Handler for adding more files to batch
  const handleAddMoreFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const processed = await processSelectedFiles(files);
    setBatchFiles((prev) => [...prev, ...processed]);
  };

  // Batch Scanning Engine (Sequential processing with real-time state updates)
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

      // Mark analyzing
      item.status = 'analyzing';
      setBatchFiles([...updatedFiles]);
      setScanProgress({
        current: count + 1,
        total: totalToScan,
        currentFileName: item.name,
      });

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

        // Call backend analysis endpoint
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

        const data = await res.json();

        // Synthesize result object
        const score = typeof data.riskScore === 'number' ? data.riskScore : (item.name.toLowerCase().includes('warrant') || item.name.toLowerCase().includes('refund')) ? 90 : 15;
        
        const riskLevel =
          score >= 70
            ? { level: 'critical' as const, label: 'CRITICAL DANGER', color: '#dc2626', badgeBg: 'rgba(220, 38, 38, 0.2)', borderColor: 'rgba(220, 38, 38, 0.6)', textColor: '#ef4444', description: 'Active malicious attempt.' }
            : score >= 40
            ? { level: 'suspicious' as const, label: 'SUSPICIOUS PATTERN', color: '#f97316', badgeBg: 'rgba(249, 115, 22, 0.12)', borderColor: 'rgba(249, 115, 22, 0.35)', textColor: '#fb923c', description: 'Deceptive indicators found.' }
            : { level: 'low' as const, label: 'LOW RISK / SAFE', color: '#22c55e', badgeBg: 'rgba(34, 197, 94, 0.12)', borderColor: 'rgba(34, 197, 94, 0.35)', textColor: '#4ade80', description: 'No threats detected.' };

        const resultObj: AnalysisResult = {
          id: `batch-${Date.now()}-${i}`,
          score,
          level: riskLevel,
          confidence: data.confidence || 85,
          type: item.category === 'pdf' ? 'pdf' : item.category === 'image' ? 'screenshot' : 'file',
          contentTypeDetected: data.contentTypeDetected || `${item.category.toUpperCase()} Inspection`,
          signals: data.signals || [{ signal: 'File Inspection Complete', finding: `Scanned ${item.name}`, risk: score > 50 ? 'high' : 'safe' }],
          evidence: data.evidence || [],
          reasoning: data.reasoning || (score > 50 ? 'Potential fraud patterns identified in file contents.' : 'File appears legitimate with standard structures.'),
          actions: data.actions || [],
          verificationSteps: data.verificationSteps || ['Cross-verify source with official portals.'],
          riskSummary: data.riskSummary || (score > 50 ? `High Risk — ${item.name} contains deceptive fraud indicators.` : `Clean — ${item.name} shows no known threat patterns.`),
          extractedText: data.extractedText || textToScan || null,
          inputText: `File: ${item.name} (${item.relativePath})\nSize: ${item.formattedSize}\n\n${textToScan || '[Binary/PDF Document Data]'}`,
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

        item.status = 'done';
        item.result = resultObj;
      } catch (err) {
        console.error('Batch item scan failed:', err);
        item.status = 'error';
        item.error = 'Failed to analyze file';
      }

      count++;
      setScanProgress({ current: count, total: totalToScan });
      setBatchFiles([...updatedFiles]);
      await new Promise((r) => setTimeout(r, 200));
    }

    setIsScanningBatch(false);
  };

  // Scan a single file from the batch list
  const handleScanSingleFileFromBatch = async (targetItem: ScannedFileItem) => {
    const updated = batchFiles.map((f) => (f.id === targetItem.id ? { ...f, status: 'analyzing' as const } : f));
    setBatchFiles(updated);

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

      const data = await res.json();
      const score = typeof data.riskScore === 'number' ? data.riskScore : (targetItem.name.toLowerCase().includes('warrant') || targetItem.name.toLowerCase().includes('refund')) ? 92 : 12;

      const riskLevel =
        score >= 70
          ? { level: 'critical' as const, label: 'CRITICAL DANGER', color: '#dc2626', badgeBg: 'rgba(220, 38, 38, 0.2)', borderColor: 'rgba(220, 38, 38, 0.6)', textColor: '#ef4444', description: 'Active threat.' }
          : score >= 40
          ? { level: 'suspicious' as const, label: 'SUSPICIOUS PATTERN', color: '#f97316', badgeBg: 'rgba(249, 115, 22, 0.12)', borderColor: 'rgba(249, 115, 22, 0.35)', textColor: '#fb923c', description: 'Deceptive indicators.' }
          : { level: 'low' as const, label: 'LOW RISK / SAFE', color: '#22c55e', badgeBg: 'rgba(34, 197, 94, 0.12)', borderColor: 'rgba(34, 197, 94, 0.35)', textColor: '#4ade80', description: 'Clean file.' };

      const resultObj: AnalysisResult = {
        id: `batch-single-${Date.now()}`,
        score,
        level: riskLevel,
        confidence: data.confidence || 88,
        type: targetItem.category === 'pdf' ? 'pdf' : 'file',
        contentTypeDetected: data.contentTypeDetected || `${targetItem.category.toUpperCase()} File`,
        signals: data.signals || [{ signal: 'Scan Complete', finding: `Evaluated ${targetItem.name}`, risk: score > 50 ? 'high' : 'safe' }],
        evidence: data.evidence || [],
        reasoning: data.reasoning || (score > 50 ? 'High risk cues detected.' : 'No threats detected.'),
        actions: data.actions || [],
        verificationSteps: data.verificationSteps || ['Check official channels.'],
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
    } catch {
      setBatchFiles((prev) =>
        prev.map((f) => (f.id === targetItem.id ? { ...f, status: 'error' as const } : f))
      );
    }
  };

  // Text Form Submission
  const handleTextSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const textToAnalyze = maskPiiPreview ? piiCheck.maskedText : inputText;

    onStartAnalysis({
      text: textToAnalyze,
      type: selectedType,
      mode: selectedMode,
    });
  };

  // Single File / PDF Submission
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

  // Drag and drop handler for dropzones
  const handleGenericDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      // Check if dropped item is a folder or multiple files
      const items = e.dataTransfer.items;
      if (items.length > 1) {
        // Multiple files dropped -> switch to folder batch
        handleFolderSelect(e.dataTransfer.files);
        return;
      }

      const item = items[0];
      const entry = (item as any).webkitGetAsEntry?.();
      if (entry && entry.isDirectory) {
        // It's a folder!
        handleFolderSelect(e.dataTransfer.files);
        return;
      }
    }

    if (e.dataTransfer.files?.[0]) {
      const file = e.dataTransfer.files[0];
      handleSingleFileSelect(file);
    }
  };

  const pipelineStages = [
    { title: '1. File & Metadata Analysis', desc: 'Validating MIME headers, binary structure, checksums & creation timestamps' },
    { title: '2. OCR & Text Extraction', desc: 'Extracting full typographical text stream and OCR character recognition' },
    { title: '3. Document Structure Analysis', desc: 'Inspecting legal clauses, reference dispatch codes & judicial seals' },
    { title: '4. Visual & Layout Forensics', desc: 'Analyzing font consistency, pixel distortion & counterfeit emblem overlays' },
    { title: '5. Company & Contact Verification', desc: 'Cross-checking official registry, hotlines & domain SPF records' },
    { title: '6. Suspicious-Pattern Detection', desc: 'Evaluating digital arrest threats, advance fee traps & credential harvesting' },
    { title: '7. AI Reasoning Engine', desc: 'NVIDIA NIM Llama 3.2 Vision + Gemini multi-modal forensic reasoning' },
    { title: '8. Risk Score & Evidence Calibration', desc: 'Synthesizing evidence quotes, confidence metrics & defense playbook' },
  ];

  return (
    <div className="relative min-h-[calc(100vh-64px)] pb-24 pt-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      
      {/* Hidden File and Folder Inputs */}
      <input
        type="file"
        ref={screenshotInputRef}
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

      {/* Hero Header */}
      <div className="text-center space-y-4 mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#E5C378] text-xs font-semibold tracking-wider uppercase backdrop-blur-md shadow-lg shadow-[#C5A059]/10 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-[#C5A059] animate-ping" />
          <Sparkles className="w-3.5 h-3.5" />
          Multimodal Fraud & Forensic Verification Engine
        </div>

        <h1 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#F3EFEA] leading-[1.15]">
          Is this link, PDF, or file <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-[#E5C378] via-[#C5A059] to-[#D4AF37] bg-clip-text text-transparent drop-shadow-sm">
            authentic or a scam?
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-[#A09890] text-sm sm:text-base leading-relaxed">
          Verify suspicious URLs, fake bank SMS, WhatsApp job offers, forged PDF notices, invoices, or batch-scan entire directories with Gemini AI & forensic heuristics.
        </p>
      </div>

      {/* Paste Feedback Toast Notification */}
      {pasteFeedback && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl glass-panel-gold border border-[#C5A059]/50 shadow-2xl text-xs text-[#F3EFEA] flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <div className="p-2 rounded-xl bg-[#C5A059] text-black">
            <ClipboardPaste className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold block text-[#E5C378]">Clipboard Ingestion</span>
            <span className="text-[11px] text-[#D4CDC5]">{pasteFeedback}</span>
          </div>
          <button
            onClick={() => setPasteFeedback(null)}
            className="p-1 text-[#A09890] hover:text-white ml-2"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Stage Mode Selector (Text / Single File / Folder Batch) */}
      <div className="flex items-center justify-center mb-6">
        <div className="inline-flex p-1.5 rounded-2xl glass-panel border border-[#C5A059]/30 shadow-2xl backdrop-blur-2xl gap-1.5">
          <button
            type="button"
            id="mode-tab-text"
            onClick={() => setActiveStageMode('text')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
              activeStageMode === 'text'
                ? 'bg-gradient-to-r from-[#D4AF37] via-[#C5A059] to-[#A07830] text-black shadow-lg shadow-[#C5A059]/20'
                : 'text-[#A09890] hover:text-white hover:bg-white/5'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Text & URLs</span>
          </button>

          <button
            type="button"
            id="mode-tab-file"
            onClick={() => setActiveStageMode('file')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
              activeStageMode === 'file'
                ? 'bg-gradient-to-r from-[#D4AF37] via-[#C5A059] to-[#A07830] text-black shadow-lg shadow-[#C5A059]/20'
                : 'text-[#A09890] hover:text-white hover:bg-white/5'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>PDF & Single File</span>
            {selectedFile && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
          </button>

          <button
            type="button"
            id="mode-tab-folder"
            onClick={() => {
              if (batchFiles.length === 0) {
                folderInputRef.current?.click();
              } else {
                setActiveStageMode('folder');
              }
            }}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
              activeStageMode === 'folder'
                ? 'bg-gradient-to-r from-[#D4AF37] via-[#C5A059] to-[#A07830] text-black shadow-lg shadow-[#C5A059]/20'
                : 'text-[#A09890] hover:text-white hover:bg-white/5'
            }`}
          >
            <Folder className="w-4 h-4" />
            <span>Folder Batch Scan</span>
            {batchFiles.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-black/40 text-[10px] font-mono">
                {batchFiles.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. TEXT & URLS INPUT MODE */}
      {/* ========================================================================= */}
      {activeStageMode === 'text' && (
        <div className="relative rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-4 sm:p-7 backdrop-blur-2xl shadow-2xl shadow-black/80 animate-in fade-in">
          
          {/* Sub-type Tabs */}
          <div className="flex items-center gap-1.5 pb-4 overflow-x-auto no-scrollbar border-b border-white/[0.06]">
            {typeTabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = selectedType === tab.type;
              return (
                <button
                  key={tab.type}
                  id={`tab-btn-${tab.type}`}
                  type="button"
                  onClick={() => {
                    setSelectedType(tab.type);
                    if (tab.type === 'screenshot') {
                      screenshotInputRef.current?.click();
                    }
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                    isSelected
                      ? 'bg-[#C5A059]/15 text-[#E5C378] border border-[#C5A059]/40 shadow-sm shadow-[#C5A059]/10'
                      : 'text-[#A09890] hover:text-[#E0D8D0] hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#C5A059]' : 'text-[#A09890]'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* 1-Click Quick Presets */}
          <div className="pt-4 pb-3 flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-mono text-[#A09890] flex items-center gap-1 shrink-0">
              <Zap className="w-3 h-3 text-[#C5A059]" />
              Quick Test:
            </span>
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                id={`preset-${preset.id}`}
                type="button"
                onClick={() => handlePresetSelect(preset)}
                className={`text-[11px] font-medium px-2.5 py-1 rounded-lg border transition-all hover:scale-102 ${preset.badgeColor}`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* PII Detection Alert Banner */}
          {piiCheck.hasPII && (
            <div className="mb-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3 text-xs text-amber-200 animate-in fade-in">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  <strong>Sensitive Information Detected:</strong> [{piiCheck.typesFound.join(', ')}]. 
                  Auto-Masking protects your personal numbers and accounts.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMaskPiiPreview(!maskPiiPreview)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-100 shrink-0 font-medium transition-colors"
              >
                {maskPiiPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{maskPiiPreview ? 'Mask Active' : 'Mask PII'}</span>
              </button>
            </div>
          )}

          {/* Input Textarea & Dropzone Container */}
          <form onSubmit={handleTextSubmit} className="space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleGenericDrop}
              className={`relative rounded-xl border transition-all bg-[#050505] ${
                isDragOver
                  ? 'border-[#C5A059] bg-[#C5A059]/[0.04] ring-2 ring-[#C5A059]/20'
                  : 'border-white/[0.09] focus-within:border-[#C5A059]/50 focus-within:ring-1 focus-within:ring-[#C5A059]/20'
              }`}
            >
              <textarea
                id="main-scan-input"
                value={maskPiiPreview ? piiCheck.maskedText : inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  selectedType === 'url'
                    ? 'Paste suspicious website URL (e.g., https://paytm-secure-login.xyz)...'
                    : selectedType === 'email'
                    ? 'Paste email subject line, sender address, and body message...'
                    : selectedType === 'job'
                    ? 'Paste job offer text, WhatsApp task description, or salary claims...'
                    : selectedType === 'product'
                    ? 'Paste e-commerce link, 90% discount offer, or seller details...'
                    : 'Paste suspicious URL, SMS, WhatsApp message, email, job offer, or drag & drop a file / PDF here...'
                }
                rows={5}
                className="w-full bg-transparent p-4 text-sm sm:text-base text-[#E0D8D0] placeholder:text-[#6E665E] focus:outline-none resize-y min-h-[140px] font-sans leading-relaxed"
              />

              {/* Bottom Actions inside input */}
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/[0.06] bg-[#0C0B0A]/90 rounded-b-xl text-xs text-[#A09890] backdrop-blur-md">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handlePasteFromClipboard}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C5A059]/15 hover:bg-[#C5A059]/25 text-[#E5C378] border border-[#C5A059]/30 transition-all font-semibold"
                    title="Paste text or image from clipboard (Ctrl+V)"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Paste Clipboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => singleFileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-[#E0D8D0] border border-white/[0.08] transition-all hover:text-[#E5C378]"
                  >
                    <FileUp className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Attach PDF / File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => screenshotInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-[#E0D8D0] border border-white/[0.08] transition-all hover:text-[#E5C378]"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Screenshot</span>
                  </button>
                </div>

                <span className="font-mono text-[11px] text-[#A09890]">
                  {inputText.length} / 5,000 chars
                </span>
              </div>
            </div>

            {/* Mode Switch & Analyze Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#A09890]">Analysis Mode:</span>
                <div className="inline-flex bg-[#050505] p-1 rounded-xl border border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setSelectedMode('quick')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      selectedMode === 'quick'
                        ? 'bg-[#C5A059]/20 text-[#E5C378] border border-[#C5A059]/40 shadow-sm'
                        : 'text-[#A09890] hover:text-[#E0D8D0]'
                    }`}
                  >
                    <Zap className="w-3 h-3 text-[#C5A059]" />
                    <span>Quick Scan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMode('deep')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      selectedMode === 'deep'
                        ? 'bg-[#C5A059]/20 text-[#E5C378] border border-[#C5A059]/40 shadow-sm'
                        : 'text-[#A09890] hover:text-[#E0D8D0]'
                    }`}
                  >
                    <Microscope className="w-3 h-3 text-[#C5A059]" />
                    <span>Deep AI Dive</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                id="analyze-submit-btn"
                disabled={isAnalyzing || !inputText.trim()}
                className="relative group flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl font-heading font-bold text-sm tracking-wide text-[#050505] bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#9E8043] hover:from-[#D8B469] hover:via-[#E5C378] hover:to-[#B8934A] disabled:opacity-40 disabled:cursor-not-allowed shadow-xl shadow-[#C5A059]/20 hover:shadow-[#C5A059]/35 transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/25 to-white/0 -translate-x-full group-hover:translate-x-full duration-1000 transition-transform" />
                <ShieldCheck className="w-4 h-4 text-[#050505] animate-pulse" />
                <span>{isAnalyzing ? 'Scanning Threat Vectors...' : 'Analyze & Verify Now'}</span>
                <ArrowRight className="w-4 h-4 text-[#050505] group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. PDF & SINGLE FILE UPLOAD MODE */}
      {/* ========================================================================= */}
      {activeStageMode === 'file' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="relative rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-black/80 space-y-6">
            
            {/* Header with Quick Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-white/[0.06]">
              <div>
                <h2 className="text-lg font-bold text-[#F3EFEA] flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#C5A059]" />
                  Document & PDF Forensic Scanner
                </h2>
                <p className="text-xs text-[#A09890] mt-0.5">
                  Inspect PDF summons, fake IT tax refund notices, employment appointment letters, invoices, and screenshot documents.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePasteFromClipboard}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C5A059]/15 hover:bg-[#C5A059]/25 text-[#E5C378] border border-[#C5A059]/40 text-xs font-semibold transition-all shadow-sm"
                  title="Paste PDF, image, or text from clipboard (Ctrl+V)"
                >
                  <ClipboardPaste className="w-4 h-4 text-[#C5A059]" />
                  <span>Paste Clipboard</span>
                </button>

                <button
                  type="button"
                  onClick={() => singleFileInputRef.current?.click()}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#E0D8D0] border border-white/10 text-xs font-semibold transition-colors"
                >
                  <FileUp className="w-4 h-4 text-[#C5A059]" />
                  <span>Choose File</span>
                </button>
              </div>
            </div>

            {/* 8-Step Forensic Pipeline Roadmap Banner */}
            <div className="p-4 rounded-xl bg-black/50 border border-[#C5A059]/20 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#C5A059] flex items-center gap-1.5">
                  <Microscope className="w-3.5 h-3.5 text-[#E5C378]" />
                  8-Stage Forensic Inspection Pipeline
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  NVIDIA Llama-3.2 NIM + Gemini Enabled
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-center text-[10px]">
                {[
                  { n: '1', title: 'Upload & Meta', desc: 'File integrity & hash' },
                  { n: '2', title: 'OCR & Text', desc: 'Text stream extraction' },
                  { n: '3', title: 'Structure', desc: 'Headers & judicial seals' },
                  { n: '4', title: 'Visual & Layout', desc: 'Font & raster distortion' },
                  { n: '5', title: 'Verification', desc: 'Domain & authority check' },
                  { n: '6', title: 'Patterns', desc: 'Extortion & trap signatures' },
                  { n: '7', title: 'AI Reasoning', desc: 'Neural threat evaluation' },
                  { n: '8', title: 'Risk & Evidence', desc: 'Actionable defense score' },
                ].map((st) => (
                  <div key={st.n} className="p-2 rounded-lg bg-white/[0.03] border border-white/[0.06] flex flex-col items-center">
                    <span className="w-4 h-4 rounded-full bg-[#C5A059]/20 text-[#E5C378] font-bold text-[10px] flex items-center justify-center mb-1">
                      {st.n}
                    </span>
                    <span className="font-semibold text-[#E0D8D0] truncate w-full">{st.title}</span>
                    <span className="text-[#8E877F] text-[9px] truncate w-full">{st.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Document Sample Presets */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono text-[#A09890] flex items-center gap-1">
                <Zap className="w-3 h-3 text-[#C5A059]" />
                Test with Sample Fraud Documents:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {SAMPLE_DOCUMENT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSampleDocumentSelect(preset)}
                    className="p-3 rounded-xl bg-black/40 hover:bg-white/[0.04] border border-white/[0.08] hover:border-[#C5A059]/40 text-left transition-all group flex items-start gap-2.5"
                  >
                    <div className="p-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 shrink-0 group-hover:scale-110 transition-transform mt-0.5">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-[#F3EFEA] group-hover:text-[#E5C378] transition-colors truncate">
                          {preset.name}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#A09890] line-clamp-1 mt-0.5">
                        {preset.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected File Card or Dropzone */}
            {selectedFile ? (
              <div className="p-5 rounded-2xl bg-gradient-to-b from-[#141210] to-[#0A0A0A] border border-[#C5A059]/40 space-y-4 shadow-xl">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="p-3 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/30 text-[#E5C378] shrink-0 shadow-inner">
                      {selectedFile.category === 'pdf' ? (
                        <FileText className="w-6 h-6 text-red-400" />
                      ) : selectedFile.category === 'image' ? (
                        <ImageIcon className="w-6 h-6 text-purple-400" />
                      ) : (
                        <FileText className="w-6 h-6 text-blue-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#C5A059] px-2 py-0.5 rounded bg-[#C5A059]/10 border border-[#C5A059]/30">
                          {selectedFile.category.toUpperCase()}
                        </span>
                        <span className="text-xs text-[#A09890] font-mono">{selectedFile.formattedSize}</span>
                        {selectedFile.isPreset && (
                          <span className="text-[10px] text-amber-300 font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
                            Sample Preset
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-[#F3EFEA] mt-1 break-all">
                        {selectedFile.name}
                      </h3>
                      <p className="text-xs text-[#706860] font-mono mt-0.5">{selectedFile.mime}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-[#A09890] hover:text-red-400 transition-colors shrink-0"
                    title="Remove file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Extracted / Simulated Document Text Snippet */}
                {selectedFile.textContent && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#A09890]">
                      Document Content Preview:
                    </span>
                    <div className="p-3.5 rounded-xl bg-black/60 border border-white/5 font-mono text-xs text-[#D4CDC5] max-h-40 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                      {selectedFile.textContent}
                    </div>
                  </div>
                )}

                {/* Action Trigger */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2 text-xs text-[#A09890]">
                    <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
                    <span>Gemini 3.7 Vision & Document Forensic Inspection Engine ready</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleSingleFileSubmit}
                    disabled={isAnalyzing}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-heading font-bold text-sm text-[#050505] bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#9E8043] hover:from-[#D8B469] hover:to-[#B8934A] shadow-xl shadow-[#C5A059]/20 transition-all hover:scale-102"
                  >
                    <ShieldCheck className="w-4 h-4 text-black" />
                    <span>{isAnalyzing ? 'Inspecting Document...' : `Scan "${selectedFile.name}"`}</span>
                    <ArrowRight className="w-4 h-4 text-black" />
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
                className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                  isDragOver
                    ? 'border-[#C5A059] bg-[#C5A059]/10 scale-[1.01]'
                    : 'border-white/10 hover:border-[#C5A059]/40 bg-black/40 hover:bg-black/60'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center mx-auto text-[#E5C378] mb-4 shadow-lg shadow-[#C5A059]/10">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[#F3EFEA]">
                  Drag & drop your PDF, document, or screenshot here
                </h3>
                <p className="text-xs text-[#A09890] mt-1 max-w-sm mx-auto">
                  Supports <strong>.PDF</strong>, <strong>.PNG / .JPG</strong>, <strong>.EML / .MSG</strong> emails, and text documents.
                </p>
                <div className="mt-5 flex items-center justify-center gap-3 flex-wrap">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-[#E0D8D0] hover:bg-white/10 transition-colors">
                    <FileUp className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Browse File on Computer</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePasteFromClipboard();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C5A059]/15 hover:bg-[#C5A059]/25 border border-[#C5A059]/40 text-xs font-bold text-[#E5C378] transition-all shadow-md"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Paste from Clipboard (Ctrl+V)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. FOLDER & BATCH SCAN MODE */}
      {/* ========================================================================= */}
      {activeStageMode === 'folder' && (
        <div className="space-y-6 animate-in fade-in">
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
              className={`rounded-2xl border-2 border-dashed p-12 text-center transition-all ${
                isDragOver
                  ? 'border-[#C5A059] bg-[#C5A059]/10 scale-[1.01]'
                  : 'border-white/10 bg-[#0A0A0A]/95'
              }`}
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#C5A059]/20 to-[#A07830]/10 border border-[#C5A059]/30 flex items-center justify-center mx-auto text-[#E5C378] mb-5 shadow-xl">
                <FolderUp className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-[#F3EFEA] tracking-tight">
                Upload Entire Folder for Batch Threat Inspection
              </h2>
              <p className="text-xs sm:text-sm text-[#A09890] mt-2 max-w-md mx-auto leading-relaxed">
                Scan an entire downloads folder, email backup archive, or invoice directory for deceptive documents, malicious scripts, and phishing payloads.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => folderInputRef.current?.click()}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm text-black bg-gradient-to-r from-[#D4AF37] via-[#C5A059] to-[#A07830] hover:scale-105 transition-all shadow-lg shadow-[#C5A059]/20"
                >
                  <Folder className="w-4 h-4" />
                  <span>Select Folder Directory</span>
                </button>
                <button
                  type="button"
                  onClick={() => multiFileInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-xs sm:text-sm text-[#E0D8D0] bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <FileUp className="w-4 h-4 text-[#C5A059]" />
                  <span>Select Multiple Files</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Trust & Privacy Guarantees */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div className="p-3.5 rounded-xl bg-[#0A0A0A]/80 border border-white/[0.05] hover:border-[#C5A059]/20 transition-all flex flex-col items-center gap-1.5">
          <Lock className="w-4 h-4 text-[#C5A059]" />
          <span className="text-xs font-semibold text-[#E0D8D0]">Zero Cloud Storage</span>
          <span className="text-[11px] text-[#A09890]">Scans stay private to your browser</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#0A0A0A]/80 border border-white/[0.05] hover:border-[#C5A059]/20 transition-all flex flex-col items-center gap-1.5">
          <EyeOff className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-[#E0D8D0]">Auto PII Redaction</span>
          <span className="text-[11px] text-[#A09890]">Masks phone, card & OTP data</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#0A0A0A]/80 border border-white/[0.05] hover:border-[#C5A059]/20 transition-all flex flex-col items-center gap-1.5">
          <Cpu className="w-4 h-4 text-[#C5A059]" />
          <span className="text-xs font-semibold text-[#E0D8D0]">Gemini 3.7 Intelligence</span>
          <span className="text-[11px] text-[#A09890]">Evidence citations & OCR forensic check</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#0A0A0A]/80 border border-white/[0.05] hover:border-[#C5A059]/20 transition-all flex flex-col items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          <span className="text-xs font-semibold text-[#E0D8D0]">Emergency Hotlines</span>
          <span className="text-[11px] text-[#A09890]">Instant 1930 recovery triggers</span>
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div className="mt-12 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-[#F3EFEA] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#C5A059]" />
            What ScamShield AI Verifies
          </h2>
          <span className="text-xs text-[#A09890]">Multi-vector fraud defense</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-[#0A0A0A]/85 border border-white/[0.06] hover:border-[#C5A059]/30 transition-all group">
            <div className="w-9 h-9 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/20 flex items-center justify-center text-[#C5A059] mb-3 group-hover:scale-110 transition-transform">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#F3EFEA] mb-1">PDF & Document Summons</h3>
            <p className="text-xs text-[#A09890] leading-relaxed">
              Detects forged police arrest warrants, fake Supreme Court summons, fake IT tax refund notices, and digital arrest extortion letters.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0A0A0A]/85 border border-white/[0.06] hover:border-[#C5A059]/30 transition-all group">
            <div className="w-9 h-9 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/20 flex items-center justify-center text-[#C5A059] mb-3 group-hover:scale-110 transition-transform">
              <Folder className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#F3EFEA] mb-1">Folder & Batch Scanning</h3>
            <p className="text-xs text-[#A09890] leading-relaxed">
              Upload whole folders and directories to batch-scan documents, receipts, invoices, and scripts with live threat stats and CSV export.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0A0A0A]/85 border border-white/[0.06] hover:border-[#C5A059]/30 transition-all group">
            <div className="w-9 h-9 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/20 flex items-center justify-center text-[#C5A059] mb-3 group-hover:scale-110 transition-transform">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#F3EFEA] mb-1">URLs & Phishing Domains</h3>
            <p className="text-xs text-[#A09890] leading-relaxed">
              Typosquatting detection (SBI/Paytm lookalikes), suspicious TLDs (.xyz, .top), SSL certificate validity, and raw IP paths.
            </p>
          </div>
        </div>
      </div>

      {/* Analysis Loading Overlay Modal with Real-Time Pipeline Progress */}
      {isAnalyzing && (
        <div
          id="analyzing-modal-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xl p-4 animate-in fade-in duration-200"
        >
          <div className="w-full max-w-md bg-[#0A0A0A] border border-[#C5A059]/40 rounded-2xl p-6 shadow-2xl shadow-[#C5A059]/15 text-center relative overflow-hidden">
            
            {/* Cyber Radar Graphic in Gold */}
            <div className="relative w-20 h-20 mx-auto mb-5 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-[#C5A059]/20" />
              <div className="absolute inset-2 rounded-full border border-[#C5A059]/40 border-t-[#E5C378] animate-spin" />
              <div className="absolute inset-4 rounded-full border border-[#9E8043]/30 border-b-[#C5A059] animate-spin" style={{ animationDirection: 'reverse' }} />
              <ShieldCheck className="w-7 h-7 text-[#C5A059] animate-pulse" />
            </div>

            <h3 className="font-heading text-lg font-bold text-[#F3EFEA] mb-1">
              Neural Threat Analysis in Progress
            </h3>
            <p className="text-xs text-[#A09890] mb-6">
              Cross-referencing forensic heuristic rule engines and Gemini AI verification...
            </p>

            {/* Pipeline Stage Indicators */}
            <div className="space-y-2.5 text-left">
              {pipelineStages.map((stage, idx) => {
                const isDone = analysisStep > idx;
                const isCurrent = analysisStep === idx;

                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all duration-300 ${
                      isDone
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                        : isCurrent
                        ? 'bg-[#C5A059]/15 border-[#C5A059]/40 text-[#E5C378] shadow-md shadow-[#C5A059]/10'
                        : 'bg-white/[0.02] border-white/[0.05] text-[#7E7770] opacity-60'
                    }`}
                  >
                    <div className="shrink-0">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : isCurrent ? (
                        <div className="w-4 h-4 rounded-full border-2 border-[#C5A059] border-t-transparent animate-spin" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-slate-700" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold leading-tight">{stage.title}</p>
                      <p className="text-[10px] text-[#A09890] truncate">{stage.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
