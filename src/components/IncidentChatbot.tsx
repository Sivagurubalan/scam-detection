import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  Sparkles,
  ShieldAlert,
  AlertTriangle,
  X,
  RefreshCw,
  Copy,
  Check,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Flame,
  PhoneCall,
  Lock,
  ArrowRight,
  Maximize2,
  Minimize2,
  Cpu,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage, GroundingSource } from '../types';

interface IncidentChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  initialContext?: {
    riskScore?: number;
    threatType?: string;
    riskSummary?: string;
    extractedText?: string;
  } | null;
  className?: string;
}

export const IncidentChatbot: React.FC<IncidentChatbotProps> = ({
  isOpen,
  onClose,
  initialContext = null,
  className = '',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<'gemini-3.1-flash-lite' | 'gemini-3.5-flash' | 'gemini-3.1-pro-preview'>('gemini-3.5-flash');
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize initial greeting or contextual emergency awareness prompt
  useEffect(() => {
    if (messages.length === 0) {
      if (initialContext && typeof initialContext.riskScore === 'number' && initialContext.riskScore >= 40) {
        const isHigh = initialContext.riskScore >= 70;
        setMessages([
          {
            id: 'init_ctx',
            role: 'model',
            content: `### 🚨 ScamShield Incident Protocol Activated

I have ingested the active forensic report for **${initialContext.threatType || 'Suspicious Communication'}** with **Risk Score ${initialContext.riskScore}/100** (${isHigh ? 'High Risk Threat' : 'Suspicious Anomaly'}).

${isHigh ? '⚠️ **Immediate Caution Required**: Do not send funds, do not click provided links, and do not provide verification codes.' : 'Please review containment steps below.'}

How can I assist you right now? Pick an urgent emergency protocol below or ask any question:`,
            timestamp: Date.now(),
            modelUsed: 'gemini-3.5-flash',
            isHighRiskProtocol: isHigh,
            suggestedActions: [
              'Emergency Bank Account Freeze Protocol',
              'Digital Arrest / Police Extortion Protocol',
              'I Clicked the Link — Immediate Device Containment',
              'How to File Cybercrime Complaint (Helpline 1930)',
            ],
          },
        ]);
      } else {
        setMessages([
          {
            id: 'init_def',
            role: 'model',
            content: `### 🛡️ ScamShield AI — Incident Response & Safety Protocol Officer

I provide evidence-based threat awareness and real-time containment protocols for phishing attacks, digital arrest extortion, banking fraud, and malicious communications.

Select a rapid protocol below or describe what you received:`,
            timestamp: Date.now(),
            modelUsed: 'gemini-3.5-flash',
            suggestedActions: [
              'What are the steps if I clicked a fake link?',
              'Someone is claiming Digital Arrest on Skype / WhatsApp',
              'I shared an OTP / Net Banking PIN — urgent containment',
              'How do I verify if a courier parcel fee is genuine?',
            ],
          },
        ]);
      }
    }
  }, [initialContext]);

  // Scroll to bottom whenever messages update
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: Date.now(),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat-protocol', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          modelPreference: selectedModel,
          contextData: initialContext,
        }),
      });

      if (!response.ok) {
        throw new Error(`Chat service returned ${response.status}`);
      }

      const data = await response.json();
      if (data.message) {
        setMessages((prev) => [...prev, data.message]);
      }
    } catch (err: any) {
      console.error('Chat Protocol error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'model',
          content: `⚠️ **Protocol Emergency Standby**: If you are in active distress or have transferred money, immediately call **1930** (National Cyber Crime Reporting Helpline) or your bank's 24/7 emergency toll-free number to freeze the transactions. Do not engage with the caller.`,
          timestamp: Date.now(),
          modelUsed: 'Emergency Safe Protocol',
          suggestedActions: ['Freeze Bank Card / Net Banking', 'Dial 1930 Cyber Helpline'],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
    setMessages([
      {
        id: `rst_${Date.now()}`,
        role: 'model',
        content: `### 🛡️ Incident Chat Cleared

Ready for new incident triage. You can type any suspicious message, sender phone number, or select a protocol below.`,
        timestamp: Date.now(),
        modelUsed: selectedModel,
        suggestedActions: [
          'Digital Arrest Defense Protocol',
          'Emergency Bank Account Freeze Steps',
          'Phishing SMS Analysis',
        ],
      },
    ]);
  };

  if (!isOpen) return null;

  return (
    <div
      id="gemini-protocol-chatbot-container"
      className={`fixed z-50 transition-all duration-300 ${
        isExpanded
          ? 'inset-2 sm:inset-6 flex flex-col'
          : 'bottom-4 right-4 sm:right-6 w-[95vw] sm:w-[480px] h-[640px] max-h-[85vh] flex flex-col'
      } rounded-2xl bg-[#0A0A0A] border border-[#C5A059]/40 shadow-2xl overflow-hidden backdrop-blur-2xl ${className}`}
    >
      {/* Top Header */}
      <div className="p-4 bg-[#12100E] border-b border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/30 text-[#E5C378]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-heading text-sm sm:text-base font-bold text-[#F3EFEA]">
                Incident Protocol & Safety Advisor
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Active
              </span>
            </div>
            <p className="text-[11px] text-[#A09890]">
              Powered by Google Gemini Multi-Turn Defense Engine
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5 text-[#A09890]">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg hover:bg-white/10 hover:text-[#F3EFEA] transition-colors"
            title={isExpanded ? 'Minimize Window' : 'Expand Window'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={clearChat}
            className="p-1.5 rounded-lg hover:bg-white/10 hover:text-[#F3EFEA] transition-colors"
            title="Reset Conversation"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 hover:text-[#F3EFEA] transition-colors"
            title="Close Chat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Model Selector Bar */}
      <div className="px-4 py-2 bg-[#050505] border-b border-white/[0.06] flex items-center justify-between text-xs gap-2 shrink-0">
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#A09890]">
          <Cpu className="w-3.5 h-3.5 text-[#C5A059]" />
          <span>Active Gemini Model:</span>
        </div>

        <div className="flex items-center gap-1 bg-[#12100E] p-0.5 rounded-lg border border-white/10">
          <button
            onClick={() => setSelectedModel('gemini-3.1-flash-lite')}
            className={`px-2 py-1 rounded text-[10px] font-mono transition-colors ${
              selectedModel === 'gemini-3.1-flash-lite'
                ? 'bg-[#C5A059] text-black font-bold shadow-sm'
                : 'text-[#A09890] hover:text-[#F3EFEA]'
            }`}
            title="Fastest responses for quick awareness"
          >
            3.1 Lite (Fast)
          </button>
          <button
            onClick={() => setSelectedModel('gemini-3.5-flash')}
            className={`px-2 py-1 rounded text-[10px] font-mono transition-colors ${
              selectedModel === 'gemini-3.5-flash'
                ? 'bg-[#C5A059] text-black font-bold shadow-sm'
                : 'text-[#A09890] hover:text-[#F3EFEA]'
            }`}
            title="Balanced protocol awareness with search grounding"
          >
            3.5 Flash (Standard)
          </button>
          <button
            onClick={() => setSelectedModel('gemini-3.1-pro-preview')}
            className={`px-2 py-1 rounded text-[10px] font-mono transition-colors ${
              selectedModel === 'gemini-3.1-pro-preview'
                ? 'bg-[#C5A059] text-black font-bold shadow-sm'
                : 'text-[#A09890] hover:text-[#F3EFEA]'
            }`}
            title="Deep forensic incident analysis & legal/financial escalation"
          >
            3.1 Pro (Deep)
          </button>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-left">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5`}
            >
              <div className="flex items-center gap-2 px-1">
                <span className="text-[10px] font-mono text-[#706860]">
                  {isUser ? 'You' : `ScamShield Officer (${msg.modelUsed || selectedModel})`}
                </span>
                <span className="text-[9px] font-mono text-[#504840]">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div
                className={`p-4 rounded-2xl max-w-[90%] sm:max-w-[85%] text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-[#C5A059] text-black font-medium rounded-tr-sm shadow-md'
                    : msg.isHighRiskProtocol
                    ? 'bg-[#181410] border border-red-500/30 text-[#F3EFEA] rounded-tl-sm shadow-lg'
                    : 'bg-[#12100E] border border-white/[0.08] text-[#E0D8D0] rounded-tl-sm shadow-md'
                }`}
              >
                {/* Markdown content container */}
                <div className="prose prose-invert max-w-none text-xs sm:text-sm space-y-2 [&_h3]:text-sm [&_h3]:font-bold [&_h3]:text-[#F3EFEA] [&_h3]:mt-1 [&_strong]:text-[#F3EFEA] [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_li]:my-0.5">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>

                {/* Grounding Source citations if returned by model */}
                {msg.groundingSources && msg.groundingSources.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-white/10 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#A09890] block">
                      Google Search Grounding Sources:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.groundingSources.map((src, idx) => (
                        <a
                          key={idx}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/40 hover:bg-black/60 text-[10px] font-mono text-[#C5A059] hover:underline border border-white/5"
                        >
                          <span className="truncate max-w-[140px]">{src.title}</span>
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggested Action Chips */}
                {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-white/10 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#A09890] block">
                      Recommended Protocol Directives:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggestedActions.map((action, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(`Execute protocol: ${action}`)}
                          className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-[#C5A059]/20 border border-white/10 hover:border-[#C5A059]/40 text-[11px] text-[#D4CDC5] hover:text-[#F3EFEA] transition-colors flex items-center gap-1.5"
                        >
                          <span>{action}</span>
                          <ArrowRight className="w-3 h-3 text-[#C5A059]" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Copy button */}
                {!isUser && (
                  <div className="mt-2 pt-1 flex justify-end">
                    <button
                      onClick={() => copyToClipboard(msg.content, msg.id)}
                      className="p-1 rounded text-[#706860] hover:text-[#F3EFEA] hover:bg-white/5 text-[10px] flex items-center gap-1 font-mono transition-colors"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Protocol</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex flex-col items-start space-y-1.5">
            <span className="text-[10px] font-mono text-[#706860] px-1">
              ScamShield AI reasoning...
            </span>
            <div className="p-4 rounded-2xl bg-[#12100E] border border-white/[0.08] text-[#E0D8D0] rounded-tl-sm flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-[#C5A059]" />
              <span className="text-xs font-mono text-[#A09890]">
                Generating cyber defense protocol & searching intelligence...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 sm:p-4 bg-[#12100E] border-t border-white/[0.08] space-y-2 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your emergency query or ask for protocol..."
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#050505] border border-white/10 text-xs sm:text-sm text-[#F3EFEA] placeholder-[#706860] focus:outline-none focus:border-[#C5A059] transition-colors"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="p-2.5 rounded-xl bg-[#C5A059] hover:bg-[#D4B069] text-black font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[10px] font-mono text-[#706860]">
          <span>Emergency Helpline: Dial 1930 (India) / 112 (EU) / IC3 (US)</span>
          <span>Google Search Grounding Enabled</span>
        </div>
      </div>
    </div>
  );
};
