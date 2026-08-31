/**
 * ScamShield AI — Real-Time Temporal Verification & Timeline Engine
 * Accurately analyzes temporal mentions, dates, relative deadlines, and timestamps
 * against the real-time system clock anchor.
 */

import { DetectedDateItem, RealTimeTemporalReport } from '../types';

const MONTH_MAP: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

export function analyzeTemporalData(
  text: string,
  referenceDate: Date = new Date()
): RealTimeTemporalReport {
  const currentSystemTime = referenceDate.toISOString();
  const currentFormattedDate = referenceDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  const datesFound: DetectedDateItem[] = [];
  const processedStrings = new Set<string>();

  const lower = text.toLowerCase();

  // 1. Match "Month Day, Year" or "Month Day Year" (e.g., "Jul 12, 2026", "July 12th, 2026")
  const mdyRegex = /\b(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)[.]?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,)?\s+(\d{4})\b/gi;
  let match: RegExpExecArray | null;

  while ((match = mdyRegex.exec(text)) !== null) {
    const rawText = match[0];
    if (processedStrings.has(rawText.toLowerCase())) continue;
    processedStrings.add(rawText.toLowerCase());

    const monthStr = match[1].toLowerCase();
    const month = MONTH_MAP[monthStr] ?? 0;
    const day = parseInt(match[2], 10);
    const year = parseInt(match[3], 10);

    const parsed = new Date(year, month, day);
    evaluateDateItem(rawText, parsed, text, referenceDate, datesFound);
  }

  // 2. Match "Day Month Year" (e.g., "14 May 2026", "14th May 2026", "14-May-2026")
  const dmyNamedRegex = /\b(\d{1,2})(?:st|nd|rd|th)?[\s\-\/]+(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)[.]?[\s\-\/]+(\d{4})\b/gi;
  while ((match = dmyNamedRegex.exec(text)) !== null) {
    const rawText = match[0];
    if (processedStrings.has(rawText.toLowerCase())) continue;
    processedStrings.add(rawText.toLowerCase());

    const day = parseInt(match[1], 10);
    const monthStr = match[2].toLowerCase();
    const month = MONTH_MAP[monthStr] ?? 0;
    const year = parseInt(match[3], 10);

    const parsed = new Date(year, month, day);
    evaluateDateItem(rawText, parsed, text, referenceDate, datesFound);
  }

  // 3. Match ISO YYYY-MM-DD or YYYY/MM/DD
  const isoRegex = /\b(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})\b/g;
  while ((match = isoRegex.exec(text)) !== null) {
    const rawText = match[0];
    if (processedStrings.has(rawText.toLowerCase())) continue;
    processedStrings.add(rawText.toLowerCase());

    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const day = parseInt(match[3], 10);

    if (year >= 1990 && year <= 2050 && month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      const parsed = new Date(year, month, day);
      evaluateDateItem(rawText, parsed, text, referenceDate, datesFound);
    }
  }

  // 4. Match DD/MM/YYYY or MM/DD/YYYY
  const slashDateRegex = /\b(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})\b/g;
  while ((match = slashDateRegex.exec(text)) !== null) {
    const rawText = match[0];
    if (processedStrings.has(rawText.toLowerCase())) continue;
    processedStrings.add(rawText.toLowerCase());

    const first = parseInt(match[1], 10);
    const second = parseInt(match[2], 10);
    const year = parseInt(match[3], 10);

    // Assume DD/MM/YYYY unless first > 12
    let day = first;
    let month = second - 1;
    if (first <= 12 && second > 12) {
      day = second;
      month = first - 1;
    }

    if (year >= 1990 && year <= 2050 && month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      const parsed = new Date(year, month, day);
      evaluateDateItem(rawText, parsed, text, referenceDate, datesFound);
    }
  }

  // 5. Relative phrases like "tonight at 9:30 PM", "within 2 hours", "in 24 hours", "tomorrow"
  if (lower.includes('tonight') && !processedStrings.has('tonight')) {
    processedStrings.add('tonight');
    datesFound.push({
      rawText: 'tonight',
      temporalRelation: 'today',
      diffDays: 0,
      formattedRelative: 'Today / Present (Immediate Threat Window)',
      contextRole: 'deadline',
      suspicionStatus: 'normal',
      notes: 'Immediate same-day execution window used to induce panic.',
    });
  }

  if ((lower.includes('within 2 hours') || lower.includes('within 24 hours') || lower.includes('in 2 hours')) && !processedStrings.has('within_hours')) {
    processedStrings.add('within_hours');
    datesFound.push({
      rawText: lower.includes('within 2 hours') ? 'within 2 hours' : 'within 24 hours',
      temporalRelation: 'future',
      diffDays: 0,
      formattedRelative: 'Immediate Future (Sub-24h Deadline)',
      contextRole: 'deadline',
      suspicionStatus: 'normal',
      notes: 'Extremely compressed artificial countdown pressure.',
    });
  }

  // Determine overall verdict & summary
  let temporalVerdict: 'consistent' | 'warning' | 'anachronistic_anomaly' | 'none_detected' = 'none_detected';
  let summary = 'No specific temporal timestamps or dates detected.';

  if (datesFound.length > 0) {
    const hasAnachronism = datesFound.some((d) => d.suspicionStatus === 'anachronistic_future');
    const hasExpiredThreat = datesFound.some((d) => d.suspicionStatus === 'expired_threat');

    if (hasAnachronism) {
      temporalVerdict = 'anachronistic_anomaly';
      summary = `Anachronism detected: One or more dates refer to an impossible timeline relative to current date (${currentFormattedDate}).`;
    } else if (hasExpiredThreat) {
      temporalVerdict = 'warning';
      summary = `Timeline discrepancy: Threat claims urgent imminent action, but document references historical past dates.`;
    } else {
      temporalVerdict = 'consistent';
      const pastCount = datesFound.filter((d) => d.temporalRelation === 'past').length;
      const futureCount = datesFound.filter((d) => d.temporalRelation === 'future').length;
      const todayCount = datesFound.filter((d) => d.temporalRelation === 'today').length;
      summary = `Verified against real-time clock (${currentFormattedDate}): ${pastCount} past, ${todayCount} today, ${futureCount} future date reference(s) analyzed.`;
    }
  }

  return {
    currentSystemTime,
    currentFormattedDate,
    datesFound,
    temporalVerdict,
    summary,
  };
}

function evaluateDateItem(
  rawText: string,
  parsedDate: Date,
  fullText: string,
  referenceDate: Date,
  outList: DetectedDateItem[]
) {
  if (isNaN(parsedDate.getTime())) return;

  const msPerDay = 1000 * 60 * 60 * 24;
  // Normalize both dates to midnight for day comparison
  const refMidnight = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate()).getTime();
  const parsedMidnight = new Date(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate()).getTime();

  const diffDays = Math.round((parsedMidnight - refMidnight) / msPerDay);

  let temporalRelation: 'past' | 'today' | 'future' = 'today';
  if (diffDays < 0) {
    temporalRelation = 'past';
  } else if (diffDays > 0) {
    temporalRelation = 'future';
  }

  // Format relative description
  let formattedRelative = '';
  const absDays = Math.abs(diffDays);

  if (diffDays === 0) {
    formattedRelative = 'Today / Present Date';
  } else if (diffDays < 0) {
    if (absDays < 30) {
      formattedRelative = `${absDays} day${absDays === 1 ? '' : 's'} ago (Past)`;
    } else if (absDays < 365) {
      const months = Math.round(absDays / 30);
      formattedRelative = `${months} month${months === 1 ? '' : 's'} ago (${absDays} days in the Past)`;
    } else {
      const years = (absDays / 365).toFixed(1);
      formattedRelative = `${years} years ago (Past)`;
    }
  } else {
    if (absDays < 30) {
      formattedRelative = `In ${absDays} day${absDays === 1 ? '' : 's'} (Upcoming / Future)`;
    } else if (absDays < 365) {
      const months = Math.round(absDays / 30);
      formattedRelative = `In ${months} month${months === 1 ? '' : 's'} (Future)`;
    } else {
      const years = (absDays / 365).toFixed(1);
      formattedRelative = `In ${years} years (Distant Future)`;
    }
  }

  // Identify context role
  const snippetIdx = fullText.indexOf(rawText);
  const contextSurrounding = snippetIdx >= 0
    ? fullText.substring(Math.max(0, snippetIdx - 60), Math.min(fullText.length, snippetIdx + rawText.length + 60)).toLowerCase()
    : fullText.toLowerCase();

  let contextRole: 'issuance_date' | 'expiry_date' | 'due_date' | 'event_date' | 'deadline' | 'timestamp' | 'other' = 'other';
  if (/order|invoice|bill|dated|issued|dispatch|created|txn date/i.test(contextSurrounding)) {
    contextRole = 'issuance_date';
  } else if (/expiry|expires|valid till|valid through|validity/i.test(contextSurrounding)) {
    contextRole = 'expiry_date';
  } else if (/due date|pay by|before|disconnect|cutoff/i.test(contextSurrounding)) {
    contextRole = 'due_date';
  } else if (/hearing|interrogation|warrant|summons/i.test(contextSurrounding)) {
    contextRole = 'deadline';
  } else if (/scheduled|meeting|event|delivery/i.test(contextSurrounding)) {
    contextRole = 'event_date';
  }

  // Suspicion assessment
  let suspicionStatus: 'normal' | 'expired_threat' | 'anachronistic_future' | 'impossible_backdate' = 'normal';
  let notes = '';

  if (temporalRelation === 'past') {
    if (contextRole === 'issuance_date') {
      notes = `Standard historical transaction or dispatch record (${formattedRelative}).`;
    } else if (contextRole === 'deadline' && absDays > 14) {
      suspicionStatus = 'expired_threat';
      notes = `Threat mentions immediate action but references an old event from ${formattedRelative}.`;
    } else {
      notes = `Past date recorded (${formattedRelative}).`;
    }
  } else if (temporalRelation === 'future') {
    if (absDays > 365 * 3) {
      suspicionStatus = 'anachronistic_future';
      notes = `Extremely distant future date (${formattedRelative}) — likely erroneous or artificial construct.`;
    } else if (contextRole === 'issuance_date') {
      suspicionStatus = 'anachronistic_future';
      notes = `Post-dated anomaly: Document claims to have been issued in the future (${formattedRelative}).`;
    } else {
      notes = `Future deadline or event window (${formattedRelative}).`;
    }
  } else {
    notes = 'Same-day temporal event aligned with current system date.';
  }

  outList.push({
    rawText,
    parsedDate: parsedDate.toISOString().split('T')[0],
    temporalRelation,
    diffDays,
    formattedRelative,
    contextRole,
    suspicionStatus,
    notes,
  });
}
