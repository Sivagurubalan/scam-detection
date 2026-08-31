/**
 * ScamShield AI — Local Persistence & Storage Management
 */

import { HistoryEntry, AppSettings, AnalysisResult } from '../types';

const HISTORY_KEY = 'scamshield_analysis_history';
const SETTINGS_KEY = 'scamshield_user_settings';

export const DEFAULT_SETTINGS: AppSettings = {
  enable3dBackground: true,
  backgroundParticleDensity: 'high',
  autoMaskPii: true,
  preferredModel: 'gemini-3.7-flash',
  analysisMode: 'quick',
};

const INITIAL_HISTORY: HistoryEntry[] = [
  {
    id: 'seed-1',
    inputPreview: 'Dear Customer, Your SBI Bank account will be BLOCKED today at 11:59 PM due to pending KYC...',
    fullText: 'Dear Customer, Your SBI Bank account will be BLOCKED today at 11:59 PM due to pending KYC update. Click immediately to verify: http://sbi-netbanking-kyc-update.top/login to avoid suspension of debit card.',
    type: 'sms',
    score: 88,
    riskLevel: 'critical',
    timestamp: Date.now() - 1000 * 60 * 35, // 35 mins ago
    result: {
      id: 'seed-1',
      score: 88,
      level: {
        level: 'critical',
        label: 'CRITICAL DANGER',
        color: '#dc2626',
        badgeBg: 'rgba(220, 38, 38, 0.2)',
        borderColor: 'rgba(220, 38, 38, 0.6)',
        textColor: '#ef4444',
        description: 'Active malicious attempt to steal net banking credentials and debit card details.',
      },
      confidence: 96,
      type: 'sms',
      contentTypeDetected: 'Banking Phishing SMS',
      signals: [
        { signal: 'Institutional Impersonation', finding: 'Impersonates State Bank of India', risk: 'high', score: 25 },
        { signal: 'Artificial Urgency & Threat Triggers', finding: 'Threatens immediate account blockage tonight', risk: 'high', score: 22 },
        { signal: 'Suspicious TLD Extension', finding: 'Uses untrusted .top domain instead of .sbi or .co.in', risk: 'high', score: 20 },
      ],
      evidence: [
        {
          title: 'Fake Banking Domain (.top)',
          quote: 'http://sbi-netbanking-kyc-update.top/login',
          explanation: 'SBI solely uses onlinesbi.sbi or sbi.co.in. The .top top-level domain is widely registered by cybercrime syndicates for credential harvesting.',
          riskLevel: 'high',
        },
        {
          title: 'Threat-Based Social Engineering',
          quote: 'account will be BLOCKED today at 11:59 PM',
          explanation: 'Imposing strict midnight deadlines causes psychological urgency to rush users past normal caution.',
          riskLevel: 'high',
        },
      ],
      reasoning: 'The message matches standard banking trojan phishing campaigns. The link directs to a counterfeit credential-stealing form hosted on an unverified TLD.',
      actions: [
        { title: 'Do not click or open the link', description: 'Delete the SMS and mark the sender as spam.' },
        { title: 'Verify account in official YONO app', description: 'Log in only through your official bank application.' },
      ],
      verificationSteps: [
        'Visit onlinesbi.sbi directly from an independent search.',
        'Call the official SBI helpline 1800 1234 to verify account status.',
      ],
      riskSummary: 'Critical danger: High-severity banking phishing campaign impersonating SBI.',
      inputText: 'Dear Customer, Your SBI Bank account will be BLOCKED today at 11:59 PM due to pending KYC update...',
      timestamp: Date.now() - 1000 * 60 * 35,
      isLikelySafe: false,
    },
  },
  {
    id: 'seed-2',
    inputPreview: 'Congratulations! You are shortlisted for Part-Time Work From Home Role at Amazon Digital...',
    fullText: 'Congratulations! You are shortlisted for Part-Time Work From Home Role at Amazon Digital. Earn ₹3,500 - ₹8,000 daily simply by reviewing products and liking YouTube videos. Instant daily payout. Please deposit ₹1,500 refundable security kit fee to HR on Telegram @AmazonHR_Official to receive your assignment.',
    type: 'job',
    score: 82,
    riskLevel: 'critical',
    timestamp: Date.now() - 1000 * 60 * 180, // 3 hours ago
    result: {
      id: 'seed-2',
      score: 82,
      level: {
        level: 'critical',
        label: 'CRITICAL DANGER',
        color: '#dc2626',
        badgeBg: 'rgba(220, 38, 38, 0.2)',
        borderColor: 'rgba(220, 38, 38, 0.6)',
        textColor: '#ef4444',
        description: 'Classic task-scam requiring upfront payment for fictitious online work.',
      },
      confidence: 94,
      type: 'job',
      contentTypeDetected: 'WFH Task & Advance Payment Scam',
      signals: [
        { signal: 'Upfront Advance Payment Demand', finding: 'Demands ₹1,500 registration / refundable kit deposit', risk: 'high', score: 28 },
        { signal: 'Task Scam / WFH Job Fraud', finding: 'Promises ₹8,000 daily for liking videos', risk: 'high', score: 24 },
        { signal: 'Anonymous Channel Recruiting', finding: 'Directs victim to anonymous Telegram handle', risk: 'high', score: 20 },
      ],
      evidence: [
        {
          title: 'Advance Security Deposit Demand',
          quote: 'deposit ₹1,500 refundable security kit fee',
          explanation: 'Legitimate employers never charge candidates money for onboarding materials or interview clearances.',
          riskLevel: 'high',
        },
      ],
      reasoning: 'Matches widespread Telegram task scams where victims are lured with small mock payouts before losing thousands in unrecoverable deposits.',
      actions: [
        { title: 'Do not pay any deposit', description: 'Block the recruiter on Telegram and WhatsApp.' },
        { title: 'Report to cybercrime.gov.in', description: 'Provide the Telegram handle and UPI ID given.' },
      ],
      verificationSteps: ['Check official Amazon jobs portal at amazon.jobs.'],
      riskSummary: 'High-risk task fraud targeting job seekers with fictitious daily payouts.',
      inputText: 'Congratulations! You are shortlisted for Part-Time Work From Home Role at Amazon Digital...',
      timestamp: Date.now() - 1000 * 60 * 180,
      isLikelySafe: false,
    },
  },
  {
    id: 'seed-3',
    inputPreview: 'Security alert: New device signed in to your Google Account on Windows from San Jose, CA...',
    fullText: 'Subject: Security alert: New device signed in to your Google Account. A new sign-in was detected on Windows from San Jose, CA. If this was you, you don\'t need to do anything. If not, visit https://myaccount.google.com/security to review your devices.',
    type: 'email',
    score: 8,
    riskLevel: 'low',
    timestamp: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
    result: {
      id: 'seed-3',
      score: 8,
      level: {
        level: 'low',
        label: 'LOW RISK / SAFE',
        color: '#22c55e',
        badgeBg: 'rgba(34, 197, 94, 0.12)',
        borderColor: 'rgba(34, 197, 94, 0.35)',
        textColor: '#4ade80',
        description: 'Authentic security communication from official Google infrastructure.',
      },
      confidence: 98,
      type: 'email',
      contentTypeDetected: 'Legitimate Google Account Alert',
      signals: [
        { signal: 'Authenticated Domain', finding: 'Points to official myaccount.google.com domain with HTTPS', risk: 'safe', score: 0 },
        { signal: 'No Coercive Payment Demands', finding: 'Does not ask for funds, OTPs, or immediate panic clicks', risk: 'safe', score: 0 },
      ],
      evidence: [
        {
          title: 'Official Domain Verification',
          quote: 'https://myaccount.google.com/security',
          explanation: 'The URL is the verified standard domain owned by Google LLC for user account security management.',
          riskLevel: 'safe',
        },
      ],
      reasoning: 'Content is authentic and contains no high-pressure threats, payment requests, or malicious redirect URLs.',
      actions: [
        { title: 'Review activity if unexpected', description: 'Visit myaccount.google.com to verify whether you initiated this sign-in.' },
      ],
      verificationSteps: ['Open your Google Account settings directly in browser.'],
      riskSummary: 'Safe: Standard security advisory notification from Google.',
      inputText: 'Subject: Security alert: New device signed in to your Google Account...',
      timestamp: Date.now() - 1000 * 60 * 60 * 24,
      isLikelySafe: true,
    },
  },
];

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(INITIAL_HISTORY));
      return INITIAL_HISTORY;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load history from localStorage:', e);
    return INITIAL_HISTORY;
  }
}

export function saveHistory(history: HistoryEntry[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 100)));
  } catch (e) {
    console.error('Failed to save history to localStorage:', e);
  }
}

export function addHistoryEntry(entry: HistoryEntry): void {
  const current = loadHistory();
  const filtered = current.filter(h => h.id !== entry.id);
  filtered.unshift(entry);
  saveHistory(filtered);
}

export function clearHistory(): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify([]));
  } catch (e) {
    console.error('Failed to clear history:', e);
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}
