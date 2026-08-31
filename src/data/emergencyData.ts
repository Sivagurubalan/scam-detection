/**
 * ScamShield AI — Emergency Crisis Response Playbooks
 */

import { EmergencySituation } from '../types';

export const EMERGENCY_SITUATIONS: Record<string, EmergencySituation> = {
  money: {
    id: 'money',
    title: 'I Transferred Money to a Scammer',
    icon: 'DollarSign',
    summary: 'Time is the single most critical factor. The first 2 to 4 hours (the "Golden Hour") are crucial to freezing funds before scammers cash out through ATM withdrawals or mule accounts.',
    steps: [
      {
        title: 'Step 1: Call Your Bank Immediately to Request Payment Recall',
        desc: 'Call the customer care number on the back of your debit/credit card or your bank\'s 24/7 fraud hotline right now. Request an immediate payment freeze/chargeback and state that you were defrauded.',
        urgent: true,
      },
      {
        title: 'Step 2: Dial National Cyber Crime Helpline (1930)',
        desc: 'In India, dial 1930 immediately. Provide transaction reference ID (UTR), recipient account/UPI details, your account number, and time of transfer. The police portal triggers an automated freeze request across participating banks.',
        urgent: true,
        link: { url: 'tel:1930', label: 'Call 1930 Now', isTel: true },
      },
      {
        title: 'Step 3: Report within UPI App (Google Pay, PhonePe, Paytm)',
        desc: 'Open your UPI app, navigate to Transaction History, tap the fraudulent payment, and select "Report Fraud / Problem with Transaction". This flags the recipient UPI VPA.',
      },
      {
        title: 'Step 4: File Formal Complaint on cybercrime.gov.in',
        desc: 'Submit a comprehensive formal complaint on the government portal. Note your complaint acknowledgment number as banks require this to process refund claims.',
        link: { url: 'https://cybercrime.gov.in', label: 'File at cybercrime.gov.in ↗' },
      },
      {
        title: 'Step 5: Preserve All Evidence without Editing',
        desc: 'Take complete screenshots of chat histories, transaction receipts with UTR numbers, caller phone numbers, website links, and email headers. Do not delete any conversation.',
      },
    ],
  },
  otp: {
    id: 'otp',
    title: 'I Shared an OTP or PIN',
    icon: 'KeyRound',
    summary: 'If an OTP was disclosed, scammers may currently be logging into your banking account or authorizing unauthorized debits. Block access right now.',
    steps: [
      {
        title: 'Step 1: Instantly Block NetBanking and Debit Cards',
        desc: 'Open your official mobile banking app or send an instant SMS to your bank\'s emergency card-block number (or call bank customer care) to freeze all debit/credit cards and disable net banking access.',
        urgent: true,
      },
      {
        title: 'Step 2: Change Main Email and Banking Passwords',
        desc: 'From a secure device, change passwords for your primary email, net banking, UPI apps, and e-commerce accounts. Select "Sign out of all active sessions/devices".',
        urgent: true,
      },
      {
        title: 'Step 3: Audit Recent Bank Account Debits',
        desc: 'Check your mini-statement or transaction SMS notifications. If any unauthorized transaction occurred, immediately dispute it with your bank and note the UTR number.',
      },
      {
        title: 'Step 4: Report to Cybercrime Cell (1930)',
        desc: 'Report the unauthorized access attempt to the 1930 helpline and log details on cybercrime.gov.in.',
        link: { url: 'tel:1930', label: 'Call 1930 Cyber Helpline', isTel: true },
      },
    ],
  },
  password: {
    id: 'password',
    title: 'I Entered My Password on a Phishing Page',
    icon: 'Lock',
    summary: 'When you submit credentials to a phishing website, attackers harvest your password and attempt automated credential-stuffing across your other accounts.',
    steps: [
      {
        title: 'Step 1: Change Your Password on the REAL Official Website',
        desc: 'Go directly to the legitimate official website (type the URL manually in your address bar — do not use the phishing link) and update your password immediately.',
        urgent: true,
      },
      {
        title: 'Step 2: Invalidate All Active Sessions',
        desc: 'In your account security settings, select "Log out of all devices" or "Revoke all active sessions" to kick out any unauthorized attackers.',
      },
      {
        title: 'Step 3: Change Re-used Passwords on Other Platforms',
        desc: 'If you use the same or similar password on other accounts (Gmail, Apple ID, banking, social media), change those passwords immediately.',
      },
      {
        title: 'Step 4: Enable App-Based Two-Factor Authentication (2FA)',
        desc: 'Activate 2FA using Google Authenticator, Authy, or hardware security keys rather than SMS OTP whenever possible.',
      },
    ],
  },
  link: {
    id: 'link',
    title: 'I Clicked a Suspicious Link or Downloaded a File',
    icon: 'ExternalLink',
    summary: 'Phishing and malware links can trigger drive-by downloads or steal browser session cookies. Take device isolation precautions.',
    steps: [
      {
        title: 'Step 1: Disconnect Internet (Airplane Mode / Turn Off Wi-Fi)',
        desc: 'If you downloaded an unknown file or APK, immediately disconnect your phone or computer from Wi-Fi and mobile data to prevent malware communication with command servers.',
        urgent: true,
      },
      {
        title: 'Step 2: Do NOT Open or Install Any Downloaded APK/Executable',
        desc: 'Go to your Downloads folder and delete any downloaded .apk, .exe, .scr, or .zip files immediately without opening them.',
      },
      {
        title: 'Step 3: Clear Browser Cache, Cookies, and Active Logins',
        desc: 'Go to browser settings → Privacy → Clear browsing data (select all cookies and cached files) to clear potentially hijacked session tokens.',
      },
      {
        title: 'Step 4: Run a Reputable Malware & Antivirus Scan',
        desc: 'Run a thorough scan using a trusted mobile or PC security scanner (e.g. Malwarebytes, Bitdefender, Windows Defender).',
      },
    ],
  },
  docs: {
    id: 'docs',
    title: 'I Shared Aadhaar, PAN, or Passport Copies',
    icon: 'FileText',
    summary: 'Leaked identity documents can be misused for fraudulent loan applications, opening money mule bank accounts, or issuing duplicate SIM cards in your name.',
    steps: [
      {
        title: 'Step 1: Lock Aadhaar Biometrics on mAadhaar or UIDAI Portal',
        desc: 'Log in to uidai.gov.in or open the mAadhaar app and turn on "Biometric Lock". This prevents anyone from authenticating fingerprint/iris checks using your Aadhaar number.',
        urgent: true,
        link: { url: 'https://myaadhaar.uidai.gov.in', label: 'Lock Aadhaar on UIDAI ↗' },
      },
      {
        title: 'Step 2: Check Active Mobile Connections via Sanchar Saathi (TAFCOP)',
        desc: 'Visit the Government Sanchar Saathi portal (tafcop.sancharsaathi.gov.in) and enter your mobile number to check all SIM connections registered against your Aadhaar ID. Block any unrecognized numbers.',
        link: { url: 'https://tafcop.sancharsaathi.gov.in', label: 'Check SIMs on TAFCOP ↗' },
      },
      {
        title: 'Step 3: Monitor CIBIL / Experian Credit Reports',
        desc: 'Check your credit score and active loan accounts monthly for the next 6 months to detect any unauthorized loan applications or credit cards issued in your name.',
      },
      {
        title: 'Step 4: File an Identity Theft Incident Report',
        desc: 'Lodge an official identity document compromise report on cybercrime.gov.in. Keep the copy in case an unauthorized debt collector contacts you in the future.',
      },
    ],
  },
  app: {
    id: 'app',
    title: 'I Installed a Remote Access App (AnyDesk, QuickSupport, etc.)',
    icon: 'Smartphone',
    summary: 'Scammers use remote access tools (AnyDesk, TeamViewer, RustDesk, Screen Share APKs) to view your screen, read SMS OTPs in real time, and take over your device.',
    steps: [
      {
        title: 'Step 1: Immediately Turn On Airplane Mode & Disconnect Wi-Fi',
        desc: 'Disconnect all internet connectivity instantly. This immediately severs the attacker\'s remote control connection to your screen.',
        urgent: true,
      },
      {
        title: 'Step 2: Uninstall the App Immediately',
        desc: 'Go to Settings → Apps → Find the suspicious or newly installed app (AnyDesk, TeamViewer QuickSupport, CustomerSupport.apk, etc.) → Tap "Force Stop" and "Uninstall".',
        urgent: true,
      },
      {
        title: 'Step 3: Check Device Administrator and Accessibility Permissions',
        desc: 'Go to Settings → Security / Accessibility → Device Admin Apps. Ensure no rogue app has administrator rights or screen overlay permissions. Revoke if found.',
      },
      {
        title: 'Step 4: Call Your Bank from a DIFFERENT Phone to Freeze Accounts',
        desc: 'While your phone is in airplane mode, use another phone to call your bank immediately and verify that no unauthorized fund transfers were initiated during the remote session.',
      },
      {
        title: 'Step 5: Consider a Factory Reset for Complete Peace of Mind',
        desc: 'Backup personal photos and contacts, then perform a complete Factory Data Reset to eradicate any lingering keyloggers or hidden background services.',
      },
    ],
  },
};
