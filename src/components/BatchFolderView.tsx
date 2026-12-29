/**
 * ScamShield AI — Folder & Multi-File Batch Inspection Hub
 */

import React, { useState } from 'react';
import {
  Folder,
  FileText,
  FileCode,
  FileSpreadsheet,
  FileArchive,
  Image as ImageIcon,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Play,
  CheckCircle2,
  RefreshCw,
  Download,
  Trash2,
  ChevronRight,
  ExternalLink,
  Search,
  Filter,
  Eye,
  FileUp,
} from 'lucide-react';
import { ScannedFileItem, AnalysisResult, RiskSeverity } from '../types';

interface BatchFolderViewProps {
  folderName: string;
  files: ScannedFileItem[];
  isScanningBatch: boolean;
  scanProgress: { current: number; total: number; currentFileName?: string };
  onStartBatchScan: () => void;
  onScanSingleFile: (item: ScannedFileItem) => void;
  onViewReport: (result: AnalysisResult) => void;
  onClearFiles: () => void;
  onAddMoreFiles: () => void;
  onAddMoreFolder: () => void;
}

export const BatchFolderView: React.FC<BatchFolderViewProps> = ({
  folderName,
  files,
  isScanningBatch,
  scanProgress,
  onStartBatchScan,
  onScanSingleFile,
  onViewReport,
  onClearFiles,
  onAddMoreFiles,
  onAddMoreFolder,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'threats' | 'safe' | 'pending'>('all');

  // Compute metrics
  const totalFiles = files.length;
  const completedFiles = files.filter((f) => f.status === 'done');
  const threatFiles = completedFiles.filter((f) => f.result && f.result.score >= 50);
  const safeFiles = completedFiles.filter((f) => f.result && f.result.score < 50);
  const pendingFiles = files.filter((f) => f.status === 'idle');

  const maxScore = completedFiles.reduce((max, f) => {
    return f.result ? Math.max(max, f.result.score) : max;
  }, 0);

  const averageScore = completedFiles.length > 0
    ? Math.round(
        completedFiles.reduce((sum, f) => sum + (f.result?.score || 0), 0) /
          completedFiles.length
      )
    : 0;

  // Filtered files
  const filteredFiles = files.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.relativePath.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedFilter === 'threats') {
      return f.status === 'done' && f.result && f.result.score >= 50;
    }
    if (selectedFilter === 'safe') {
      return f.status === 'done' && f.result && f.result.score < 50;
    }
    if (selectedFilter === 'pending') {
      return f.status === 'idle' || f.status === 'analyzing';
    }
    return true;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'pdf':
        return <FileText className="w-5 h-5 text-red-400" />;
      case 'image':
        return <ImageIcon className="w-5 h-5 text-purple-400" />;
      case 'text':
      case 'document':
        return <FileText className="w-5 h-5 text-blue-400" />;
      case 'archive':
        return <FileArchive className="w-5 h-5 text-amber-400" />;
      default:
        return <FileCode className="w-5 h-5 text-[#94A3B8]" />;
    }
  };

  const getRiskPill = (item: ScannedFileItem) => {
    if (item.status === 'analyzing') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#3B82F6]/20 text-[#93C5FD] border border-[#3B82F6]/40 text-xs font-semibold animate-pulse">
          <RefreshCw className="w-3 h-3 animate-spin" />
          Analyzing...
        </span>
      );
    }
    if (item.status === 'error') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-950/40 text-red-400 border border-red-500/30 text-xs font-semibold">
          <AlertTriangle className="w-3 h-3" />
          Failed
        </span>
      );
    }
    if (item.status === 'idle') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 text-[#94A3B8] border border-white/10 text-xs font-medium">
          Queued
        </span>
      );
    }

    const score = item.result?.score ?? 0;
    if (score >= 70) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-bold">
          <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
          {score}/100 • Critical
        </span>
      );
    }
    if (score >= 40) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          {score}/100 • Suspicious
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        {score}/100 • Clean
      </span>
    );
  };

  const handleExportCsv = () => {
    const headers = ['File Name', 'Path', 'Category', 'Size', 'Status', 'Risk Score', 'Risk Level', 'Summary'];
    const rows = files.map((f) => [
      `"${f.name.replace(/"/g, '""')}"`,
      `"${f.relativePath.replace(/"/g, '""')}"`,
      f.category,
      f.formattedSize,
      f.status,
      f.result?.score ?? 'N/A',
      f.result?.level?.label ?? 'N/A',
      `"${(f.result?.riskSummary || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `scamshield-folder-audit-${folderName.replace(/[^a-zA-Z0-9_-]/g, '_')}-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Folder Header Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#101723]/90 to-[#0B1019]/95 border border-[#3B82F6]/30 p-5 sm:p-6 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#3B82F6]/20 to-[#1D4ED8]/10 border border-[#3B82F6]/40 flex items-center justify-center shrink-0 shadow-inner">
              <Folder className="w-6 h-6 text-[#93C5FD]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B82F6] px-2 py-0.5 rounded-full bg-[#3B82F6]/10 border border-[#3B82F6]/30">
                  Folder Directory Batch
                </span>
                <span className="text-xs text-[#94A3B8]">
                  {totalFiles} file{totalFiles !== 1 ? 's' : ''} loaded
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#F1F5F9] tracking-tight mt-1 truncate max-w-lg">
                {folderName}
              </h2>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={onStartBatchScan}
              disabled={isScanningBatch || pendingFiles.length === 0}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg ${
                isScanningBatch
                  ? 'bg-[#3B82F6]/20 text-[#93C5FD] border border-[#3B82F6]/40 cursor-wait'
                  : pendingFiles.length === 0
                  ? 'bg-white/5 text-[#94A3B8] border border-white/10 cursor-not-allowed'
                  : 'bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-[#1D4ED8] hover:from-[#93C5FD] hover:to-[#1D4ED8] text-white shadow-[#3B82F6]/20 hover:scale-[1.02]'
              }`}
            >
              {isScanningBatch ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#93C5FD]" />
                  <span>Scanning Batch ({scanProgress.current}/{scanProgress.total})...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Scan All ({pendingFiles.length} Pending)</span>
                </>
              )}
            </button>

            {completedFiles.length > 0 && (
              <button
                onClick={handleExportCsv}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#E2E8F0] border border-white/10 text-xs font-semibold transition-colors"
                title="Export batch report to CSV"
              >
                <Download className="w-4 h-4 text-[#3B82F6]" />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
            )}

            <button
              onClick={onClearFiles}
              disabled={isScanningBatch}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Clear current folder"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar when scanning */}
        {isScanningBatch && (
          <div className="mt-5 space-y-2 pt-4 border-t border-white/10 animate-in fade-in">
            <div className="flex items-center justify-between text-xs text-[#E2E8F0]">
              <span className="flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#3B82F6]" />
                <span>
                  Inspecting: <strong className="text-white">{scanProgress.currentFileName || 'Processing...'}</strong>
                </span>
              </span>
              <span className="font-mono text-[#93C5FD]">
                {Math.round((scanProgress.current / (scanProgress.total || 1)) * 100)}% ({scanProgress.current}/{scanProgress.total})
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#3B82F6] to-[#93C5FD] transition-all duration-300 rounded-full"
                style={{ width: `${Math.round((scanProgress.current / (scanProgress.total || 1)) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Stats Matrix Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
            <p className="text-xs text-[#94A3B8] font-medium">Scanned / Total</p>
            <p className="text-xl sm:text-2xl font-black text-white font-mono mt-1">
              {completedFiles.length} <span className="text-xs text-[#94A3B8] font-sans font-normal">/ {totalFiles}</span>
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
            <p className="text-xs text-[#94A3B8] font-medium">Threats Detected</p>
            <p className={`text-xl sm:text-2xl font-black font-mono mt-1 ${threatFiles.length > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
              {threatFiles.length} <span className="text-xs font-sans font-normal text-[#94A3B8]">files</span>
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
            <p className="text-xs text-[#94A3B8] font-medium">Clean / Safe</p>
            <p className="text-xl sm:text-2xl font-black text-emerald-400 font-mono mt-1">
              {safeFiles.length} <span className="text-xs font-sans font-normal text-[#94A3B8]">files</span>
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
            <p className="text-xs text-[#94A3B8] font-medium">Highest Threat</p>
            <p className={`text-xl sm:text-2xl font-black font-mono mt-1 ${maxScore >= 70 ? 'text-red-400' : maxScore >= 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {completedFiles.length > 0 ? `${maxScore}/100` : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10 w-full sm:w-auto overflow-x-auto">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              selectedFilter === 'all'
                ? 'bg-[#3B82F6]/20 text-[#93C5FD] border border-[#3B82F6]/40'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            All Files ({files.length})
          </button>
          <button
            onClick={() => setSelectedFilter('threats')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              selectedFilter === 'threats'
                ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            Threats ({threatFiles.length})
          </button>
          <button
            onClick={() => setSelectedFilter('safe')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              selectedFilter === 'safe'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            Safe ({safeFiles.length})
          </button>
          <button
            onClick={() => setSelectedFilter('pending')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              selectedFilter === 'pending'
                ? 'bg-white/10 text-white'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            Pending ({pendingFiles.length})
          </button>
        </div>

        {/* Search & Add buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search file name or path..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-[#64748B] focus:border-[#3B82F6]/50 focus:outline-none"
            />
          </div>

          <button
            onClick={onAddMoreFiles}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#E2E8F0] border border-white/10 text-xs font-semibold shrink-0 transition-colors"
          >
            <FileUp className="w-3.5 h-3.5 text-[#3B82F6]" />
            <span>Add Files</span>
          </button>
        </div>
      </div>

      {/* Files List / Table */}
      <div className="rounded-2xl bg-[#0B1019]/90 border border-white/10 overflow-hidden shadow-xl backdrop-blur-md">
        {filteredFiles.length === 0 ? (
          <div className="text-center py-16 px-4 space-y-3">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[#94A3B8]">
              <Search className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-[#F1F5F9]">No files match your search filter</p>
            <p className="text-xs text-[#94A3B8]">Try clearing the search query or selecting a different tab filter.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredFiles.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
              >
                {/* File Details */}
                <div className="flex items-start gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 shrink-0 mt-0.5">
                    {getCategoryIcon(item.category)}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-[#F1F5F9] truncate max-w-xs sm:max-w-md">
                        {item.name}
                      </p>
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/10 text-[#94A3B8]">
                        {item.extension || item.category}
                      </span>
                      <span className="text-xs text-[#94A3B8]">{item.formattedSize}</span>
                    </div>

                    <p className="text-xs text-[#64748B] font-mono truncate max-w-sm sm:max-w-lg">
                      {item.relativePath}
                    </p>

                    {item.result && (
                      <p className="text-xs text-[#C8C0B8] line-clamp-1 pt-0.5">
                        {item.result.riskSummary}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status & Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                  <div>{getRiskPill(item)}</div>

                  <div className="flex items-center gap-2">
                    {item.result ? (
                      <button
                        onClick={() => onViewReport(item.result!)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#3B82F6]/10 hover:bg-[#3B82F6]/20 text-[#93C5FD] border border-[#3B82F6]/30 text-xs font-semibold transition-all hover:scale-105"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Report</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => onScanSingleFile(item)}
                        disabled={isScanningBatch || item.status === 'analyzing'}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Scan</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
