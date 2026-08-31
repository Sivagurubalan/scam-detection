/**
 * ScamShield AI — File, PDF & Folder Batch Processing Utilities
 */

import { ScannedFileItem } from '../types';

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop()?.toLowerCase()}` : '';
}

export function getFileCategory(filename: string, mimeType = ''): 'pdf' | 'image' | 'document' | 'text' | 'archive' | 'other' {
  const ext = getFileExtension(filename);

  if (ext === '.pdf' || mimeType === 'application/pdf') {
    return 'pdf';
  }

  if (
    ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.bmp'].includes(ext) ||
    mimeType.startsWith('image/')
  ) {
    return 'image';
  }

  if (
    ['.doc', '.docx', '.rtf', '.odt', '.pages', '.xls', '.xlsx', '.ppt', '.pptx'].includes(ext) ||
    mimeType.includes('officedocument') ||
    mimeType.includes('msword')
  ) {
    return 'document';
  }

  if (
    ['.txt', '.eml', '.msg', '.html', '.htm', '.json', '.csv', '.md', '.log', '.xml', '.js', '.ts', '.py'].includes(ext) ||
    mimeType.startsWith('text/') ||
    mimeType === 'message/rfc822'
  ) {
    return 'text';
  }

  if (['.zip', '.rar', '.7z', '.tar', '.gz'].includes(ext)) {
    return 'archive';
  }

  return 'other';
}

export function readFileAsBase64(file: File): Promise<{ base64: string; mime: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const [header, base64] = result.split(',');
      const mime = header.match(/data:([^;]+)/)?.[1] || file.type || 'application/octet-stream';
      resolve({ base64, mime });
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve((reader.result as string) || '');
    };
    reader.onerror = (err) => reject(err);
    reader.readAsText(file);
  });
}

export async function processSelectedFiles(files: FileList | File[]): Promise<ScannedFileItem[]> {
  const items: ScannedFileItem[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const category = getFileCategory(file.name, file.type);
    const relativePath = (file as any).webkitRelativePath || file.name;
    const extension = getFileExtension(file.name);

    let previewUrl: string | undefined;
    if (category === 'image') {
      previewUrl = URL.createObjectURL(file);
    }

    items.push({
      id: `file-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 5)}`,
      file,
      name: file.name,
      relativePath,
      size: file.size,
      formattedSize: formatBytes(file.size),
      mimeType: file.type || 'application/octet-stream',
      extension,
      category,
      status: 'idle',
      previewUrl,
    });
  }

  return items;
}

/**
 * Built-in Sample Fraud Documents for instant user demonstration & testing
 */
export interface SampleDocumentPreset {
  id: string;
  name: string;
  category: 'pdf' | 'document' | 'text';
  tag: string;
  description: string;
  simulatedText: string;
  sampleFileName: string;
  sampleRisk: 'critical' | 'high' | 'caution' | 'safe';
}

export const SAMPLE_DOCUMENT_PRESETS: SampleDocumentPreset[] = [
  {
    id: 'tax-refund-pdf',
    name: 'Income Tax Refund Approval Notice (PDF)',
    category: 'pdf',
    tag: 'Fake Tax Dept Notice',
    description: 'Forged IT-Department tax refund warrant requesting bank PIN verification on a fraudulent mirror portal.',
    sampleFileName: 'ITD_Refund_Approval_Order_2026_Ref9841.pdf',
    sampleRisk: 'critical',
    simulatedText: `GOVERNMENT OF INDIA — INCOME TAX DEPARTMENT
CENTRALIZED REFUND PROCESSING CENTER
NOTICE UNDER SECTION 245 / REFUND RECOVERY NOTICE
REF NO: ITD/CPC/2026/REF-8841920B

Dear Taxpayer,
Your Income Tax Refund for Assessment Year 2025-26 of Rs. 43,850/- has been approved but placed on TEMPORARY HOLD due to invalid bank IFSC details.

CRITICAL DEADLINE: You are required to confirm your Net Banking Credentials and Debit Card PIN within 24 HOURS of receipt of this notice.
Failure to do so will result in forfeiture of refund and penalty under Section 271(1)(c) of Rs. 10,000/-.

CLICK HERE TO CLAIM IMMEDIATE REFUND:
http://incometax-efiling-refundportal.xyz/verification/claim?id=88419

Chief Commissioner of Income Tax, New Delhi
(Digital Signature: System Verified Valid)`,
  },
  {
    id: 'court-warrant-pdf',
    name: 'Supreme Court Digital Arrest Warrant (PDF)',
    category: 'pdf',
    tag: 'Digital Arrest / Police Extortion',
    description: 'Forged legal summons claiming bank account seizure under PMLA & demanding funds transfer into an RBI escrow safety vault.',
    sampleFileName: 'High_Court_Immediate_Arrest_Order_Warrant.pdf',
    sampleRisk: 'critical',
    simulatedText: `OFFICE OF THE CYBER CRIME WING & SPECIAL INVESTIGATION TEAM
HIGH COURT / ENFORCEMENT DIRECTORATE SPECIAL BENCH
ORDER OF IMMEDIATE FREEZING & PROVISIONAL ARREST WARRANT

Case File No: ED/PMLA/CYBER-991204
Accused: [Subject Account Holder]

Charges: Section 420, 120B IPC & Section 66D IT Act (Money Laundering & Parcel Contraband).
Status: NON-BAILABLE ARREST WARRANT ISSUED.

COURT DIRECTIVE:
All your bank accounts in SBI, HDFC, and ICICI are placed under immediate provisional attachment.
To prevent police arrest within 3 hours, you are ordered to join the Skype/WhatsApp Video Investigation and transfer your liquid funds of Rs. 2,50,000/- into the Government Verification Secret Escrow Account (UPI ID: rbi.safety.vault99@ybl) for financial clearance.

Funds will be returned after 15 minutes of digital audit.

Hon'ble Special Magistrate
Central Cyber Police Headquarters`,
  },
  {
    id: 'job-offer-pdf',
    name: 'Global Tech Employment Letter & Fee (PDF)',
    category: 'pdf',
    tag: 'Advance-Fee Job Scam',
    description: 'Fake appointment letter promising $6,500/month remote job but demanding $450 laptop security insurance fee.',
    sampleFileName: 'ApexGlobal_Letter_Of_Appointment_Senior_Analyst.pdf',
    sampleRisk: 'high',
    simulatedText: `APEX GLOBAL SOLUTIONS INC.
GLOBAL TALENT ACQUISITION DIVISION
OFFICIAL LETTER OF APPOINTMENT

Date: August 28, 2026
Candidate Reference: AGS-HR-2026-9912

Dear Candidate,
We are delighted to offer you the position of Senior Remote Operations Specialist with Apex Global Solutions Inc.
Annual Base Compensation: $78,000 USD (Paid bi-weekly).

MANDATORY ONBOARDING REQUIREMENT:
As a remote employee, you will receive an Apple MacBook Pro M3 and home workstation. In accordance with company policy, new hires must remit a refundable Courier Insurance & Security Deposit of $450 USD (or equivalent INR 37,500) prior to dispatch.

Remittance must be completed via USDT TRC20 / UPI within 48 hours to:
Wallet: TQ9x8mP3kL2v9s... / UPI: apex.onboarding.equip@okaxis

Vice President — Human Resources
Apex Global Talent Acquisition`,
  },
  {
    id: 'invoice-eml-file',
    name: 'Urgent Wire Invoice Attachment (EML/File)',
    category: 'text',
    tag: 'CEO / Vendor Wire Fraud',
    description: 'Business Email Compromise (BEC) message changing supplier bank routing numbers with urgent payment request.',
    sampleFileName: 'Overdue_Invoice_INV-88219_Urgent_Remittance.eml',
    sampleRisk: 'high',
    simulatedText: `From: "David Miller - CFO" <cfo-exec@apex-corporates-update.xyz>
To: accounts-payable@yourcompany.com
Subject: URGENT: Revised Banking Details for Invoice #INV-88219 payment

Hi Team,
Please note our primary beneficiary bank is undergoing quarterly audit reconciliation. Do NOT send today's pending wire of $14,800 to our previous Citi account.

Kindly update the remittance instruction immediately to our authorized intermediary escrow account:
Beneficiary: Global Trade Liquidity Services LLC
Bank: Offshore Trust Bank
Account No: 9812-4019-5502
Routing / IFSC: OTBK00881

Please process this wire before 3:00 PM today to prevent shipment customs delay. Send wire swift receipt once released.

David Miller
Chief Financial Officer`,
  },
  {
    id: 'clean-bank-statement-pdf',
    name: 'Standard Legitimate Account Statement (PDF)',
    category: 'pdf',
    tag: 'Legitimate Document',
    description: 'Standard monthly banking e-statement with verified transaction history, no threats or payment demands.',
    sampleFileName: 'HDFC_Bank_Monthly_Statement_August2026.pdf',
    sampleRisk: 'safe',
    simulatedText: `HDFC BANK LIMITED
ACCOUNT STATEMENT FOR SAVINGS ACCOUNT XX9014
Statement Period: 01-Aug-2026 to 25-Aug-2026
Branch: Fort Branch, Mumbai | IFSC: HDFC0000060

Transaction Details:
02-Aug-2026: UPI-Salary Credit - ABC Corp — Rs. +85,000.00
05-Aug-2026: UPI-Zomato Online Food — Rs. -420.00
10-Aug-2026: NEFT-Electricity Bill BESCOM — Rs. -1,850.00
15-Aug-2026: ATM Cash Withdrawal — Rs. -5,000.00
20-Aug-2026: Interest Credit Q2 — Rs. +312.00

Closing Balance: Rs. 78,042.00
Security Advisory: HDFC Bank never asks for your NetBanking password, OTP, or CVV. Never click unknown email links.`,
  },
];
