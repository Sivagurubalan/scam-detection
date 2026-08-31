/**
 * ScamShield AI — Scam Knowledge Base & Encyclopedia
 */

import { ScamCategory } from '../types';

export const SCAM_CATEGORIES: ScamCategory[] = [
  {
    id: 'job-scams',
    icon: 'Briefcase',
    title: 'Work-From-Home & Task Scams',
    desc: 'Fraudulent job offers promising lucrative daily earnings for simple tasks (liking videos, typing data, rating apps), which quickly demand "registration fees" or investment deposits.',
    tags: ['Telegram Tasks', 'Refundable Security Fee', 'YouTube Likes', 'Part-Time Hiring'],
    detail: 'Legitimate corporate recruiters never request advance payment for onboarding kits or demand communication strictly over anonymous Telegram channels.',
    redFlags: [
      'Recruiter contacts you via WhatsApp or Telegram without any application submitted',
      'Requires payment for registration, training materials, or software licenses',
      'Promises fixed high returns (e.g. ₹5,000/day) for less than 1 hour of trivial tasks',
      'Initial tiny withdrawal allowed to build trust, followed by requirement to deposit ₹10,000+ to unlock earnings',
    ],
    realExample: '"Congratulations! You are selected as Google Rating Specialist. Complete 3 tasks to get ₹500 immediately. To unlock Level 2 tasks, deposit ₹2,000 security deposit into UPI ID..."',
    prevention: [
      'Never pay money to get a job or interview',
      'Verify openings directly on the official company careers page (e.g. careers.google.com)',
      'Refuse invitations to secret Telegram or WhatsApp task groups',
    ],
  },
  {
    id: 'bank-kyc',
    icon: 'Landmark',
    title: 'Bank KYC & Account Block Phishing',
    desc: 'Urgent SMS or calls warning that your bank account, PAN card link, SIM card, or UPI wallet is suspended or blocked, providing a fake portal link to siphon credentials.',
    tags: ['Account Blocked', 'KYC Expired', 'Unrecognized Debits', 'Fake Banking App'],
    detail: 'Banks will never send links via generic SMS asking you to input net banking passwords, debit card PINs, or OTPs on non-official domains.',
    redFlags: [
      'Extreme urgency: "Account will be permanently closed in 2 hours"',
      'Links with misspelled bank names (e.g. sbi-update-kyc.top instead of onlinesbi.sbi)',
      'Forms asking for full 16-digit debit card number, expiry date, CVV, and OTP',
      'SMS sent from regular 10-digit mobile numbers instead of official bank sender headers (e.g. VK-SBIINB)',
    ],
    realExample: '"Dear SBI User, your YONO account is deactivated. Update your PAN card immediately at http://yono-sbi-secure.xyz to keep services active."',
    prevention: [
      'Only use official mobile banking apps downloaded from Google Play or App Store',
      'Never enter OTPs or passwords into web pages received via SMS or WhatsApp',
      'Call the phone number printed on the physical back of your bank card if in doubt',
    ],
  },
  {
    id: 'ecommerce',
    icon: 'ShoppingBag',
    title: 'Fake E-Commerce & 90% Off Traps',
    desc: 'Cloned web stores offering luxury electronics, branded sneakers, or apparel at 85–95% discounts to harvest credit card numbers or collect upfront UPI payments without delivering goods.',
    tags: ['Flash Sale', 'iPhone 16 at ₹4,999', 'Fake Brand Store', 'COD Advance'],
    detail: 'If a high-value product is being sold at 10% of retail price on an unfamiliar website with no registered business address or customer service number, it is almost certainly a trap.',
    redFlags: [
      'Unbelievable discounts on premium brands (Apple, Sony, Nike, Dyson)',
      'Countdown timers creating false artificial scarcity ("Only 2 units left!")',
      'No physical return address, company registration number, or real reviews',
      'Payment options restricted to direct UPI transfer or untraceable gift cards',
    ],
    realExample: '"Diwali Special Clearance: Apple MacBook M3 for only ₹12,999! Offer valid for next 15 minutes. Pay now via GPay to confirm dispatch."',
    prevention: [
      'Check domain registration age — fraudulent shops are often less than 30 days old',
      'Compare prices across verified authorized retailers',
      'Never pay via personal UPI QR codes on unknown websites',
    ],
  },
  {
    id: 'digital-arrest',
    icon: 'ShieldAlert',
    title: 'Digital Arrest & Law Enforcement Impersonation',
    desc: 'Scammers posing as Police officers, CBI, Narcotics Bureau (NCB), or Customs claiming an illegal parcel (drugs, fake passports) has been detected in your name, demanding video calls and money transfers.',
    tags: ['CBI / Police', 'Illegal Parcel', 'Customs Clearance', 'Skype Interrogation'],
    detail: 'No legitimate law enforcement agency conducts arrests, investigations, or bail proceedings over Skype, WhatsApp video, or requests money transfers to "clear your name".',
    redFlags: [
      'Caller claims to be from FedEx/DHL and transfers you to "Police or CBI officers"',
      'Demands you stay on continuous video call in a closed room ("digital arrest")',
      'Sends fake official letters with forged government stamps and emblems',
      'Asks you to transfer funds to a "Supreme Court safety account" for verification',
    ],
    realExample: '"This is Mumbai Police Cyber Crime Cell. A parcel containing 5 passports and contraband was sent to Taiwan with your Aadhaar ID. Transfer ₹5,00,000 to RBI audit account to avoid immediate arrest."',
    prevention: [
      'Remember: "Digital Arrest" is not a real legal concept anywhere in the world',
      'Disconnect immediately if someone threatens arrest over video call',
      'Report caller numbers instantly to National Cyber Crime portal (cybercrime.gov.in or 1930)',
    ],
  },
  {
    id: 'investment-crypto',
    icon: 'TrendingUp',
    title: 'Guaranteed Return & Crypto Investment Scams',
    desc: 'Schemes promising guaranteed 200–500% returns in stock tips, forex trading, algorithmic bots, or cryptocurrency mining platforms run by self-proclaimed "gurus".',
    tags: ['Guaranteed Returns', 'Forex Trading', 'Crypto Doubler', 'WhatsApp VIP Group'],
    detail: 'All legitimate investments involve risk. Any entity guaranteeing risk-free double-digit returns is a Ponzi or fraudulent scheme.',
    redFlags: [
      'Claims of "100% guaranteed zero-risk profits"',
      'Pressure to join exclusive VIP WhatsApp or Telegram stock advisory groups',
      'Trading platform shows massive fake balances but prevents withdrawals unless "taxes" are pre-paid',
      'Platform is not registered with regulatory authorities (e.g. SEBI, SEC, FCA)',
    ],
    realExample: '"Join our Institutional Trading Pool. Deposit ₹50,000 and get ₹2,50,000 guaranteed profit in 7 days via automated AI trading bots."',
    prevention: [
      'Check if the advisory firm is officially SEBI registered',
      'Never transfer investment capital into personal individual bank accounts',
      'Do not trust screenshots of exorbitant trading profit shared in group chats',
    ],
  },
  {
    id: 'courier-customs',
    icon: 'Package',
    title: 'Fake Delivery & Customs Fee Notices',
    desc: 'Phishing texts pretending to be from Postal services, DHL, FedEx, or BlueDart claiming a package cannot be delivered due to wrong address or unpaid ₹25 re-delivery fee.',
    tags: ['Failed Delivery', 'Address Update', 'India Post / DHL', '₹20 Re-delivery Fee'],
    detail: 'The small ₹20–₹50 payment request is a lure: the fake payment gateway captures your full card CVV or net banking credentials and initiates huge unauthorized debits.',
    redFlags: [
      'Message arrives when you are not expecting any shipment from that specific courier',
      'Shortened link directing to non-official tracking domain (e.g. indiapost-tracking-del.live)',
      'Requires entering credit card details or net banking credentials to pay a nominal ₹10–₹50 fee',
    ],
    realExample: '"[India Post Alert] Your parcel IND9821839 cannot be delivered due to missing house number. Update your address and pay ₹25 re-delivery fee within 24h at http://indiapost-update-address.top"',
    prevention: [
      'Track parcels only on the official courier portal using the tracking number you received during purchase',
      'Never input banking credentials on links sent via SMS',
    ],
  },
];
