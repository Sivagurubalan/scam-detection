/**
 * ScamShield AI — Sample Presets for 1-Click Verification Testing
 */

import { ContentType } from '../types';

export interface SamplePreset {
  id: string;
  label: string;
  category: string;
  type: ContentType;
  badgeColor: string;
  text: string;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'bank-kyc',
    label: '🚨 Fake Bank KYC Threat',
    category: 'Banking Phishing',
    type: 'sms',
    badgeColor: 'text-red-400 border-red-500/30 bg-red-500/10',
    text: 'Dear Customer, Your SBI Bank account will be BLOCKED today at 11:59 PM due to pending KYC update. Click immediately to verify: http://sbi-netbanking-kyc-update.top/login to avoid suspension of debit card.',
  },
  {
    id: 'wfh-job',
    label: '💼 Telegram / WFH Job Scam',
    category: 'Job Offer Fraud',
    type: 'job',
    badgeColor: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    text: 'Congratulations! You are shortlisted for Part-Time Work From Home Role at Amazon Digital. Earn ₹3,500 - ₹8,000 daily simply by reviewing products and liking YouTube videos. Instant daily payout. Please deposit ₹1,500 refundable security kit fee to HR on Telegram @AmazonHR_Official to receive your assignment.',
  },
  {
    id: 'typo-url',
    label: '🌐 Typosquatting Phishing URL',
    category: 'Malicious Website',
    type: 'url',
    badgeColor: 'text-orange-400 border-orange-500/30 bg-orange-500/10',
    text: 'https://paytm-secure-wallet-login.xyz/auth/verify?session=9821839281',
  },
  {
    id: 'fake-sale',
    label: '🛒 90% Off iPhone Flash Sale',
    category: 'E-Commerce Trap',
    type: 'product',
    badgeColor: 'text-rose-400 border-rose-500/30 bg-rose-500/10',
    text: 'MEGA CLEARANCE SALE! Brand New Apple iPhone 16 Pro Max (1TB) available for only ₹4,999 (95% OFF! MRP ₹1,59,900). Only 3 units left in stock! Deal expires in 14 minutes. Pre-pay via UPI to claim free shipping: https://apple-mega-clearance.store/buy',
  },
  {
    id: 'electricity-cut',
    label: '⚡ Electricity Disconnection Alert',
    category: 'Utility Scam',
    type: 'sms',
    badgeColor: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10',
    text: 'Dear Consumer, Your Power Electricity connection will be disconnected tonight at 9:30 PM from the electricity office because your previous month bill was not updated. Please immediately contact our Electricity Officer Mr. Verma at 9876543210.',
  },
  {
    id: 'legit-security',
    label: '🟢 Real Google Security Alert',
    category: 'Legitimate Notice',
    type: 'email',
    badgeColor: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    text: 'Subject: Security alert: New device signed in to your Google Account. A new sign-in was detected on Windows from San Jose, CA. If this was you, you don\'t need to do anything. If not, visit https://myaccount.google.com/security to review your devices.',
  },
];
