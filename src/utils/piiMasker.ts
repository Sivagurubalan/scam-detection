/**
 * ScamShield AI — PII Detection & Auto-Masking Engine
 */

export interface PIIDetectionResult {
  hasPII: boolean;
  typesFound: string[];
  maskedText: string;
}

const PII_PATTERNS = [
  {
    type: 'Phone Number',
    regex: /(?:\+91[-\s]?)?[6-9]\d{9}/g,
    replace: (match: string) => {
      // Keep country prefix if any, mask middle digits
      if (match.length >= 10) {
        return match.slice(0, 3) + '••••' + match.slice(-3);
      }
      return '••••••••••';
    },
  },
  {
    type: 'Email Address',
    regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    replace: (match: string) => {
      const parts = match.split('@');
      if (parts.length === 2) {
        const user = parts[0];
        const domain = parts[1];
        const maskedUser = user.length > 2 ? user[0] + '•••' + user[user.length - 1] : user[0] + '••';
        return `${maskedUser}@${domain}`;
      }
      return '••••@••••.com';
    },
  },
  {
    type: 'OTP / Passcode',
    regex: /\b(?:otp|one[- ]time[- ]password|verification[- ]code|pin|code)\s*[:=]?\s*(\d{4,8})\b/gi,
    replace: (_match: string, code: string) => `[OTP: ${'•'.repeat(code.length)}]`,
  },
  {
    type: 'Credit/Debit Card',
    regex: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
    replace: (match: string) => {
      const digits = match.replace(/[-\s]/g, '');
      return `••••-••••-••••-${digits.slice(-4)}`;
    },
  },
  {
    type: 'Bank Account Number',
    regex: /\b(?:A\/C|account|acct|acc)\s*(?:no|num|number)?\s*[:=]?\s*(\d{9,18})\b/gi,
    replace: (_match: string, acc: string) => `[ACCOUNT: ••••••${acc.slice(-4)}]`,
  },
  {
    type: 'Aadhaar / National ID',
    regex: /\b\d{4}\s\d{4}\s\d{4}\b/g,
    replace: (match: string) => `••••-••••-${match.slice(-4)}`,
  },
  {
    type: 'PAN Card / Tax ID',
    regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g,
    replace: (match: string) => `${match.slice(0, 2)}•••${match.slice(-2)}`,
  },
];

export function detectAndMaskPII(text: string): PIIDetectionResult {
  if (!text) {
    return { hasPII: false, typesFound: [], maskedText: '' };
  }

  const typesFound = new Set<string>();
  let maskedText = text;

  for (const pattern of PII_PATTERNS) {
    pattern.regex.lastIndex = 0;
    if (pattern.regex.test(text)) {
      typesFound.add(pattern.type);
      pattern.regex.lastIndex = 0;
      maskedText = maskedText.replace(pattern.regex, pattern.replace as any);
    }
  }

  return {
    hasPII: typesFound.size > 0,
    typesFound: Array.from(typesFound),
    maskedText,
  };
}
