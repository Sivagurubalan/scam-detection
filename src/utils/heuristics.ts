/**
 * ScamShield AI — Rule Engine, URL Analyzer & Heuristic Threat Matrix
 */

import { ContentType, RiskLevelInfo, RiskSeverity, SignalItem, EvidenceItem, ActionItem } from '../types';

// Well-known brands for brand lookalike detection
const KNOWN_BRANDS = [
  'google', 'microsoft', 'apple', 'amazon', 'flipkart', 'paypal', 'netflix',
  'paytm', 'phonepe', 'gpay', 'sbi', 'hdfc', 'icici', 'axis', 'kotak',
  'whatsapp', 'telegram', 'instagram', 'facebook', 'twitter', 'linkedin',
  'irctc', 'uidai', 'incometax', 'rbi', 'sebi', 'fedex', 'dhl', 'bluedart',
  'swiggy', 'zomato', 'meesho', 'jio', 'airtel', 'vi', 'tataneu',
];

const SUSPICIOUS_TLDS = [
  '.xyz', '.top', '.club', '.online', '.site', '.fun', '.icu', '.info',
  '.link', '.click', '.gq', '.ml', '.ga', '.cf', '.tk', '.pw', '.buzz',
  '.live', '.cc', '.vip', '.rest', '.quest', '.shop', '.store', '.fit'
];

const TRUSTED_TLDS = ['.com', '.org', '.net', '.gov', '.gov.in', '.edu', '.in', '.co.in', '.ai', '.io'];

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

export function classifyContent(text: string, forcedType: ContentType = 'auto'): { type: ContentType; confidence: number } {
  if (forcedType && forcedType !== 'auto') {
    return { type: forcedType, confidence: 1 };
  }

  const trimmed = text.trim();

  // Pure URL check
  const isUrlOnly = /^(https?:\/\/|www\.)[^\s]{4,}$/i.test(trimmed);
  if (isUrlOnly) {
    return { type: 'url', confidence: 0.98 };
  }

  const scores = { email: 0, job: 0, product: 0, sms: 0 };

  // Email triggers
  if (/\b(?:from|to|subject|dear customer|dear user|unsubscribe|regards)\b/i.test(trimmed)) scores.email += 3;
  if (/^subject:/im.test(trimmed)) scores.email += 4;

  // Job triggers
  if (/\b(?:congratulations|selected|shortlisted|vacancy|hiring|recruiter|hr|salary|stipend|wfh|work from home|part time job|data entry)\b/i.test(trimmed)) scores.job += 3;
  if (/\b(?:daily earning|task completion|telegram channel|youtube like)\b/i.test(trimmed)) scores.job += 3;

  // Product triggers
  if (/\b(?:sale|discount|deal|flat \d+% off|limited time offer|buy now|add to cart|mrp|free delivery|cash on delivery)\b/i.test(trimmed)) scores.product += 3;

  // SMS triggers
  if (/\b(?:your a\/c|bank account|debited|credited|otp|kyc update|service blocked|electricity bill|sim block)\b/i.test(trimmed)) scores.sms += 3;

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  if (sorted[0][1] >= 3) {
    return { type: sorted[0][0] as ContentType, confidence: 0.85 };
  }

  // If text contains a URL
  if (/https?:\/\/[^\s]+/i.test(trimmed)) {
    return { type: 'url', confidence: 0.75 };
  }

  return { type: 'sms', confidence: 0.5 };
}

export function analyzeUrlLocally(urlStr: string): { signals: SignalItem[]; score: number } {
  const signals: SignalItem[] = [];
  let score = 0;

  try {
    const formattedUrl = urlStr.startsWith('http') ? urlStr : `https://${urlStr}`;
    const parsed = new URL(formattedUrl);
    const hostname = parsed.hostname.toLowerCase();
    const parts = hostname.split('.');
    const tld = parts.length >= 2 ? '.' + parts.slice(-2).join('.') : '';
    const singleTld = parts.length >= 1 ? '.' + parts[parts.length - 1] : '';
    const domainName = parts.length >= 2 ? parts[parts.length - 2] : hostname;
    const subdomains = parts.slice(0, -2);

    // 1. HTTPS Protocol
    if (parsed.protocol === 'https:') {
      signals.push({ signal: 'HTTPS Encryption', finding: 'Valid HTTPS protocol detected', risk: 'safe', score: 0 });
    } else {
      signals.push({ signal: 'No HTTPS', finding: 'Insecure unencrypted HTTP connection — high credential risk', risk: 'high', score: 25 });
      score += 25;
    }

    // 2. Suspicious / High-Abuse TLD
    if (SUSPICIOUS_TLDS.some(t => singleTld === t || tld === t)) {
      signals.push({ signal: 'Suspicious TLD Extension', finding: `Uses high-risk, low-reputation domain extension (${singleTld || tld})`, risk: 'high', score: 20 });
      score += 20;
    } else if (TRUSTED_TLDS.some(t => singleTld === t || tld === t)) {
      signals.push({ signal: 'Standard Top-Level Domain', finding: `Uses established domain extension (${singleTld || tld})`, risk: 'safe', score: 0 });
    }

    // 3. Raw IP Address as Hostname
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)) {
      signals.push({ signal: 'Raw IP Address Host', finding: 'URL points directly to an IP address instead of an authenticated domain', risk: 'high', score: 30 });
      score += 30;
    }

    // 4. Excessive Subdomains
    if (subdomains.length >= 3) {
      signals.push({ signal: 'Deep Subdomain Nesting', finding: `Detected ${subdomains.length} subdomains (${subdomains.join('.')}) — often used to camouflage fake hosts`, risk: 'high', score: 20 });
      score += 20;
    }

    // 5. Brand Lookalike / Typosquatting Check
    for (const brand of KNOWN_BRANDS) {
      const dist = levenshteinDistance(domainName, brand);
      if (dist === 0) {
        // Exact name match: if domain isn't in trusted TLD or has fishy prefix
        if (SUSPICIOUS_TLDS.some(t => singleTld === t || tld === t)) {
          signals.push({
            signal: 'Brand Impersonation in TLD',
            finding: `Domain claims brand name "${brand}" but uses suspicious TLD "${singleTld || tld}"`,
            risk: 'high',
            score: 30,
          });
          score += 30;
        }
      } else if (dist === 1 || dist === 2) {
        signals.push({
          signal: 'Typosquatting Lookalike Domain',
          finding: `Domain "${domainName}" closely mimics reputable brand "${brand}" (${dist} character typo)`,
          risk: 'high',
          score: 30,
        });
        score += 30;
        break;
      } else if (domainName.includes(brand) && domainName !== brand) {
        signals.push({
          signal: 'Brand Camouflage in Substring',
          finding: `Domain contains reputable brand string "${brand}" within "${domainName}" (e.g. ${brand}-verify.com)`,
          risk: 'high',
          score: 22,
        });
        score += 22;
        break;
      }
    }

    // 6. Suspicious Phishing Keywords in Path / Query
    const pathAndQuery = (parsed.pathname + parsed.search).toLowerCase();
    const phishingKeywords = ['login', 'signin', 'verify', 'account', 'update', 'banking', 'secure', 'otp', 'passcode', 'unlock', 'wallet'];
    const matchedKeywords = phishingKeywords.filter(k => pathAndQuery.includes(k));
    if (matchedKeywords.length >= 2) {
      signals.push({
        signal: 'Phishing Keyword Stacking',
        finding: `Path contains high-risk credential keywords: [${matchedKeywords.join(', ')}]`,
        risk: 'high',
        score: 20,
      });
      score += 20;
    }

    // 7. URL Shorteners
    if (/(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|buff\.ly|ow\.ly|cutt\.ly|rb\.gy)/i.test(hostname)) {
      signals.push({
        signal: 'URL Shortener Redirection',
        finding: 'URL uses a shortener service to conceal the true destination host',
        risk: 'medium',
        score: 15,
      });
      score += 15;
    }

  } catch {
    signals.push({ signal: 'Malformed URL', finding: 'Invalid URL formatting could not be safely resolved', risk: 'medium', score: 15 });
    score += 15;
  }

  return { signals, score: Math.min(score, 65) };
}

export function analyzeTextLocally(text: string, type: ContentType): { signals: SignalItem[]; score: number } {
  const signals: SignalItem[] = [];
  let score = 0;

  const runCheck = (regexList: RegExp[], signalName: string, finding: string, risk: 'safe' | 'low' | 'medium' | 'high', scoreWeight: number) => {
    for (const regex of regexList) {
      const match = text.match(regex);
      if (match) {
        signals.push({
          signal: signalName,
          finding,
          risk,
          score: scoreWeight,
          quote: match[0].trim(),
        });
        score += scoreWeight;
        break;
      }
    }
  };

  // 1. Artificial Urgency & Fear Tactics
  runCheck([
    /\b(?:immediate(?:ly)?|urgent(?:ly)?|action required|expires? (?:in|within|today)|within \d+\s*(?:hrs?|hours?|minutes?|mins?)|last chance|don'?t delay|before it'?s blocked)\b/i,
    /\b(?:account (?:suspended|deactivated|closed|frozen|disabled|blocked)|electricity (?:cut|disconnected)|bill overdue)\b/i,
  ], 'Artificial Urgency & Threat Triggers', 'High-pressure panic triggers designed to force impulsive action', 'high', 22);

  // 2. Advance Payments & Registration Fees
  runCheck([
    /\b(?:registration fee|processing fee|activation charge|security deposit|refundable fee|advance payment|clearance fee)\b/i,
    /\b(?:pay|deposit|transfer|send)\s+(?:₹|rs\.?|inr|\$)\s*[\d,]+\s+(?:first|before|in advance|for kit|for laptop)\b/i,
  ], 'Upfront Advance Payment Demand', 'Demands upfront payment before delivery of job, prize, or service', 'high', 28);

  // 3. Sensitive Credentials / OTP Interception
  runCheck([
    /\b(?:share|send|enter|give|provide|verify)\s+(?:your\s+)?(?:otp|one[- ]time[- ]password|pin|cvv|netbanking password|upi pin)\b/i,
    /\b(?:click here to (?:verify|claim|update kyc|unblock))\b/i,
  ], 'Credential / OTP Interception', 'Solicits private authentication codes or banking PINs', 'high', 32);

  // 4. Fake Jobs / Task Fraud (Telegram / YouTube Like / Crypto Tasks)
  if (type === 'job' || type === 'auto' || type === 'sms') {
    runCheck([
      /\b(?:earn (?:₹|rs\.?|\$)\s*[\d,]{3,}\s*(?:daily|per day)|part[- ]time job|like youtube videos|google review job|work from home)\b/i,
      /\b(?:daily payout|no experience needed|instant withdrawal|telegram task|contact hr on (?:whatsapp|telegram))\b/i,
    ], 'Task Scam / WFH Job Fraud', 'Hallmark characteristics of task-based payment scams and fake HR recruiters', 'high', 24);
  }

  // 5. Unrealistic Discounts / Lottery / Prize Wins
  if (type === 'product' || type === 'auto' || type === 'sms') {
    runCheck([
      /\b(?:lucky winner|won (?:₹|rs\.?|\$)\s*[\d,]{4,}|lottery winner|selected for grand prize|claim your reward)\b/i,
      /\b(?:9[0-9]% off|iphone for (?:₹|rs\.?)\s*(?:999|1999|2999|4999)|clearance flash sale today only)\b/i,
    ], 'Extreme Price Anomaly / Prize Trap', 'Unrealistic prizes or 90%+ discounts designed to harvest payment card details', 'high', 22);
  }

  // 6. Impersonation of Authorities / Regulators / Banks
  runCheck([
    /\b(?:rbi|sebi|income tax department|uidai|cyber crime cell|mha|police department|sbi security|hdfc alert|icici notice)\b/i,
    /\b(?:official warning|legal notice|fir will be lodged|arrest warrant|non-bailable|enforcement directorate|supreme court|digital arrest)\b/i,
  ], 'Institutional Impersonation', 'Falsely claims authority of law enforcement, tax officers, or major financial institutions', 'high', 25);

  // 7. PDF / Legal Summons / Digital Arrest Extortion
  if (type === 'pdf' || type === 'document' || type === 'file' || type === 'auto') {
    runCheck([
      /\b(?:provisional arrest warrant|order of immediate freezing|pmla|special investigation team|secret escrow account|safety vault|digital audit)\b/i,
      /\b(?:section 420|section 120b|it act|contraband|money laundering parcel|skype video investigation)\b/i,
    ], 'Forged Legal Warrant / Digital Arrest Extortion', 'Hallmark extortion pattern using fabricated court orders and video call intimidation', 'high', 35);

    runCheck([
      /\b(?:centralized refund processing center|refund recovery notice|section 245|forfeiture of refund|section 271)\b/i,
      /\b(?:net banking credentials and debit card pin|claim immediate refund)\b/i,
    ], 'Forged Tax Department Refund Notice', 'Deceptive tax authority letter harvesting net banking PINs and passwords', 'high', 32);

    runCheck([
      /\b(?:revised banking details|supplier bank|beneficiary bank is undergoing|offshore trust bank|do not send .* previous)\b/i,
    ], 'Business Email Compromise (BEC) / Invoice Fraud', 'Attempts to hijack vendor payments by fraudulently changing bank wire instructions', 'high', 28);

    runCheck([
      /\b(?:courier insurance|security deposit of \$[\d,]+|remit a refundable|onboarding requirement|equipment deposit)\b/i,
    ], 'Employment Letter Advance Fee Trap', 'Bogus employment contract demanding advance fees for remote laptop hardware', 'high', 26);
  }

  return { signals, score: Math.min(score, 75) };
}

export function scoreToRiskLevel(score: number): RiskLevelInfo {
  if (score <= 25) {
    return {
      level: 'low',
      label: 'LOW RISK',
      color: '#14b8a6',
      badgeBg: 'rgba(20, 184, 166, 0.12)',
      borderColor: 'rgba(20, 184, 166, 0.4)',
      textColor: '#2dd4bf',
      description: 'No major deceptive patterns detected. Low-risk results do not guarantee absolute safety.',
    };
  }
  if (score <= 45) {
    return {
      level: 'caution',
      label: 'SUSPICIOUS',
      color: '#d97706',
      badgeBg: 'rgba(217, 119, 6, 0.12)',
      borderColor: 'rgba(217, 119, 6, 0.42)',
      textColor: '#fbbf24',
      description: 'Unverified elements or mild anomalies identified. Verify independently before acting.',
    };
  }
  if (score <= 65) {
    return {
      level: 'suspicious',
      label: 'SUSPICIOUS',
      color: '#d97706',
      badgeBg: 'rgba(217, 119, 6, 0.14)',
      borderColor: 'rgba(217, 119, 6, 0.5)',
      textColor: '#fbbf24',
      description: 'Multiple deceptive indicators identified. Do not share funds or credentials.',
    };
  }
  if (score <= 82) {
    return {
      level: 'high',
      label: 'HIGH RISK',
      color: '#dc2626',
      badgeBg: 'rgba(220, 38, 38, 0.14)',
      borderColor: 'rgba(220, 38, 38, 0.5)',
      textColor: '#f87171',
      description: 'Strong structural and behavioral indicators consistent with fraud or phishing.',
    };
  }
  return {
    level: 'critical',
    label: 'HIGH RISK',
    color: '#dc2626',
    badgeBg: 'rgba(220, 38, 38, 0.18)',
    borderColor: 'rgba(220, 38, 38, 0.6)',
    textColor: '#f87171',
    description: 'Severe deceptive signals detected. Avoid clicking links, replying, or sending payment.',
  };
}

export function generateFallbackEvidence(signals: SignalItem[]): EvidenceItem[] {
  if (signals.length === 0) {
    return [
      {
        title: 'No Common Scam Cues Detected',
        explanation: 'Heuristic scans did not detect urgency language, unverified payment requests, or impersonation attempts.',
        riskLevel: 'safe',
      },
    ];
  }

  return signals.map(s => ({
    title: s.signal,
    quote: s.quote || null,
    explanation: `${s.finding}. This technique is widely documented in cyber fraud and phishing campaigns.`,
    riskLevel: s.risk,
  }));
}

export function generateFallbackActions(score: number): ActionItem[] {
  if (score > 60) {
    return [
      {
        title: 'DO NOT Send Money or Advance Fees',
        description: 'Never pay registration fees, processing charges, or security deposits for jobs or prizes.',
      },
      {
        title: 'DO NOT Disclose OTPs or PINs',
        description: 'No legitimate bank, employer, or government official will ever ask for your OTP or password.',
      },
      {
        title: 'DO NOT Click Embedded Links',
        description: 'Open a clean browser tab and type the official URL manually from an independent search.',
      },
      {
        title: 'Report Incident to National Helpline 1930',
        description: 'If funds were transferred, immediately dial 1930 or submit a ticket at cybercrime.gov.in.',
      },
    ];
  }

  if (score > 30) {
    return [
      {
        title: 'Verify Through Official Channels',
        description: 'Check customer care phone numbers from the back of your debit/credit card or the official portal.',
      },
      {
        title: 'Inspect Sender Details Carefully',
        description: 'Confirm the full email domain or phone number format matches authenticated communications.',
      },
    ];
  }

  return [
    {
      title: 'Standard Security Vigilance',
      description: 'While this content appears benign, remember to keep your account 2-factor authentication active.',
    },
  ];
}
