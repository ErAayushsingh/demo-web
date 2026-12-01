// Test Car SVG Data URL Generator for pure offline reliability and test branding
export const generateTestCarSvg = (name, type, color = '#10b981') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="100%" height="100%">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0c1322"/>
        <stop offset="50%" stop-color="#111a2e"/>
        <stop offset="100%" stop-color="#070b14"/>
      </linearGradient>
      <linearGradient id="carGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="50%" stop-color="#334155"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
      <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color}"/>
        <stop offset="100%" stop-color="#06b6d4"/>
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>
    
    <!-- Background Grid -->
    <rect width="800" height="450" fill="url(#bgGrad)"/>
    <g stroke="rgba(255,255,255,0.04)" stroke-width="1">
      <line x1="0" y1="90" x2="800" y2="90"/>
      <line x1="0" y1="180" x2="800" y2="180"/>
      <line x1="0" y1="270" x2="800" y2="270"/>
      <line x1="0" y1="360" x2="800" y2="360"/>
      <line x1="160" y1="0" x2="160" y2="450"/>
      <line x1="320" y1="0" x2="320" y2="450"/>
      <line x1="480" y1="0" x2="480" y2="450"/>
      <line x1="640" y1="0" x2="640" y2="450"/>
    </g>

    <!-- Floor Shadow / Platform -->
    <ellipse cx="400" cy="360" rx="320" ry="24" fill="rgba(0,0,0,0.6)" filter="blur(6px)"/>
    <ellipse cx="400" cy="355" rx="280" ry="8" fill="${color}" opacity="0.15" filter="url(#glow)"/>

    <!-- Test Car Silhouette Outline (Modern Aerodynamic Form) -->
    <path d="M 160 320 
             L 190 320 
             C 195 280, 260 280, 265 320 
             L 535 320 
             C 540 280, 605 280, 610 320 
             L 660 320 
             C 680 320, 695 305, 690 285 
             L 670 230 
             C 660 205, 630 195, 595 190 
             L 500 180 
             L 420 130 
             C 400 120, 310 120, 280 135 
             L 215 190 
             L 150 215 
             C 130 225, 120 245, 125 270 
             L 135 305 
             C 140 315, 150 320, 160 320 Z" 
          fill="url(#carGrad)" stroke="#475569" stroke-width="2"/>

    <!-- Aerodynamic Roof Line & Windows -->
    <path d="M 285 140 L 415 135 L 490 180 L 225 190 Z" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
    <line x1="355" y1="137" x2="360" y2="185" stroke="#334155" stroke-width="2"/>

    <!-- Neon Accent Glow Lines -->
    <path d="M 130 255 Q 380 230 670 250" fill="none" stroke="url(#accentGrad)" stroke-width="3" filter="url(#glow)"/>
    
    <!-- Wheels -->
    <g>
      <circle cx="230" cy="320" r="42" fill="#090d16" stroke="#475569" stroke-width="5"/>
      <circle cx="230" cy="320" r="28" fill="#1e293b" stroke="${color}" stroke-width="2"/>
      <circle cx="230" cy="320" r="10" fill="#cbd5e1"/>
      <line x1="230" y1="292" x2="230" y2="348" stroke="#64748b" stroke-width="2"/>
      <line x1="202" y1="320" x2="258" y2="320" stroke="#64748b" stroke-width="2"/>

      <circle cx="570" cy="320" r="42" fill="#090d16" stroke="#475569" stroke-width="5"/>
      <circle cx="570" cy="320" r="28" fill="#1e293b" stroke="${color}" stroke-width="2"/>
      <circle cx="570" cy="320" r="10" fill="#cbd5e1"/>
      <line x1="570" y1="292" x2="570" y2="348" stroke="#64748b" stroke-width="2"/>
      <line x1="542" y1="320" x2="598" y2="320" stroke="#64748b" stroke-width="2"/>
    </g>

    <!-- Headlight & Taillight -->
    <path d="M 125 245 L 145 250 L 138 260 Z" fill="#38bdf8" filter="url(#glow)"/>
    <path d="M 685 240 L 670 242 L 675 255 Z" fill="#ef4444" filter="url(#glow)"/>

    <!-- Watermark / Technical Badge -->
    <rect x="25" y="25" width="220" height="34" rx="8" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(255,255,255,0.1)"/>
    <circle cx="42" cy="42" r="5" fill="${color}"/>
    <text x="56" y="46" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#f8fafc" letter-spacing="1">TEST CAR IMAGE</text>

    <!-- Bottom Specs Strip -->
    <rect x="25" y="390" width="750" height="38" rx="8" fill="rgba(15, 23, 42, 0.75)" stroke="rgba(255,255,255,0.06)"/>
    <text x="45" y="414" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="#f8fafc">${name}</text>
    <text x="450" y="414" font-family="monospace" font-size="11" font-weight="500" fill="${color}">SPEC: ${type} • TEST CHASSIS 2026</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const VEHICLE_MODELS = [
  {
    id: 'test-suv-300',
    model: 'Test SUV 300',
    variant: 'Test SUV 300 4MATIC Luxury',
    vehicle_class: 'Luxury SUV',
    fuel_type: 'Turbo Petrol',
    transmission: 'Automatic 9-Speed',
    ex_showroom_price: 7590000,
    rto_charges: 759000,
    insurance_charges: 245000,
    tcs_charges: 75900,
    registration_fastag: 15000,
    image: generateTestCarSvg('TEST SUV 300 4MATIC', '4WD LUXURY SUV', '#10b981'),
    tagline: 'Refined Dynamics, High Clearance & Intelligent Drive'
  },
  {
    id: 'test-sedan-200',
    model: 'Test Sedan 200',
    variant: 'Test Sedan 200 Executive Line',
    vehicle_class: 'Executive Sedan',
    fuel_type: 'Mild-Hybrid Petrol',
    transmission: 'Automatic 9-Speed',
    ex_showroom_price: 6185000,
    rto_charges: 618500,
    insurance_charges: 210000,
    tcs_charges: 61850,
    registration_fastag: 15000,
    image: generateTestCarSvg('TEST SEDAN 200 EXECUTIVE', 'MILD-HYBRID SEDAN', '#06b6d4'),
    tagline: 'The Pinnacle of Executive Comfort & Agile Performance'
  },
  {
    id: 'test-lwb-250',
    model: 'Test LWB 250',
    variant: 'Test LWB 250 Long Wheelbase Prestige',
    vehicle_class: 'Long Wheelbase Sedan',
    fuel_type: 'Turbo Petrol',
    transmission: 'Automatic 9-Speed',
    ex_showroom_price: 7850000,
    rto_charges: 785000,
    insurance_charges: 260000,
    tcs_charges: 78500,
    registration_fastag: 15000,
    image: generateTestCarSvg('TEST LWB 250 PRESTIGE', 'LONG WHEELBASE LUXURY', '#a855f7'),
    tagline: 'First-Class Rear Seat Comfort & Business Suite Features'
  },
  {
    id: 'test-suv-450',
    model: 'Test Grand SUV 450',
    variant: 'Test Grand SUV 450 7-Seater',
    vehicle_class: 'Full-Size SUV',
    fuel_type: 'In-line 6 Turbo Petrol',
    transmission: 'Automatic 9-Speed',
    ex_showroom_price: 9785000,
    rto_charges: 978500,
    insurance_charges: 320000,
    tcs_charges: 97850,
    registration_fastag: 15000,
    image: generateTestCarSvg('TEST GRAND SUV 450', 'FULL-SIZE 7-SEATER', '#f59e0b'),
    tagline: 'Dominant Presence, Off-road Tech & 7-Seater Capability'
  },
  {
    id: 'test-ev-580',
    model: 'Test Flagship EV 580',
    variant: 'Test Flagship EV 580 Dual-Motor',
    vehicle_class: 'All-Electric Flagship',
    fuel_type: 'Pure Electric (107.8 kWh)',
    transmission: 'Single-Speed Direct Drive',
    ex_showroom_price: 16200000,
    rto_charges: 324000, // Reduced RTO for EV
    insurance_charges: 450000,
    tcs_charges: 162000,
    registration_fastag: 15000,
    image: generateTestCarSvg('TEST FLAGSHIP EV 580', 'ALL-ELECTRIC DUAL-MOTOR', '#38bdf8'),
    tagline: 'Zero Emission Hyper-Luxury with 680 km Certified Range'
  }
];

export const DEALERS = [
  { code: 'DLR-001', name: 'Authorized Dealership - Chanakyapuri', city: 'Delhi', advisor: 'Vikram Malhotra', phone: '+91 98110 22345' },
  { code: 'DLR-002', name: 'Authorized Dealership - Prabhadevi', city: 'Mumbai', advisor: 'Pooja Singhania', phone: '+91 98200 44567' },
  { code: 'DLR-003', name: 'Authorized Dealership - Kasturba Road', city: 'Bengaluru', advisor: 'Karthik Rao', phone: '+91 98450 67890' },
  { code: 'DLR-004', name: 'Authorized Dealership - Golf Course Road', city: 'Gurugram', advisor: 'Ananya Deshmukh', phone: '+91 98100 88901' },
  { code: 'DLR-005', name: 'Authorized Dealership - SG Highway', city: 'Ahmedabad', advisor: 'Nikhil Patel', phone: '+91 98980 11223' }
];

export const JOURNEY_STEPS = [
  { id: 1, key: 'vehicle_lead', title: 'Vehicle & Contact', subtitle: 'Model & Enquiry' },
  { id: 2, key: 'quote_eligibility', title: 'Loan Quote & Product', subtitle: 'Standard vs Agility' },
  { id: 3, key: 'application', title: 'Customer Profile', subtitle: 'Identity & Financials' },
  { id: 4, key: 'documents', title: 'Upload Documents', subtitle: 'Bank & Income Proof' },
  { id: 5, key: 'kyc_session', title: 'Digital Video KYC', subtitle: 'Biometric Verification' },
  { id: 6, key: 'credit_review', title: 'Credit Underwriting', subtitle: 'Bureau Scoring' },
  { id: 7, key: 'sanction_offer', title: 'Sanction Letter', subtitle: 'Offer Terms & GFV' },
  { id: 8, key: 'mandate_agreement', title: 'e-Mandate & Agreement', subtitle: 'NACH & Aadhaar eSign' },
  { id: 9, key: 'down_payment', title: 'Margin Down Payment', subtitle: 'Online Settlement' },
  { id: 10, key: 'disbursement', title: 'Delivery Order & Disburse', subtitle: 'Dealer DO Release' },
  { id: 11, key: 'lms_servicing', title: 'My Loan Portal', subtitle: 'Repayment & NOC' }
];

export const WHATSAPP_TEMPLATES = {
  LEAD_WELCOME: {
    key: 'mbil_step1_vehicle_lead_received',
    stage: 'Step 1 – Vehicle Lead',
    title: 'Lead Enquiry Acknowledgement',
    body: 'Dear {{customer_name}},\n\nThank you for your interest in {{vehicle_brand_model}}.\nWe have received your vehicle and finance enquiry. Your lead reference is {{lead_reference}}.\nOur team will contact you to assist with the next steps.\n\nThis is a test template.',
    cta: 'View Details'
  },
  ELIGIBILITY_QUOTE: {
    key: 'mbil_step2_eligibility_quote_ready',
    stage: 'Step 2 – Eligibility & Quote',
    title: 'Quotation Ready',
    body: 'Dear {{customer_name}},\n\nYour finance eligibility and quotation details for {{vehicle_model}} are ready.\nIndicative finance amount: ₹{{indicative_finance_amount}}\nTenure: {{loan_tenure_months}} Months\nPlease review the details with your finance advisor. Final terms are subject to approval.\n\nThis is a test template.',
    cta: 'Review Quote'
  },
  APPLICATION_STARTED: {
    key: 'mbil_step3_application_started',
    stage: 'Step 3 – Application',
    title: 'Finance Application Initiated',
    body: 'Dear {{customer_name}},\n\nYour vehicle finance application has been initiated successfully.\nApplication Reference: {{application_reference}}\nVehicle Model: {{vehicle_model}}\nPlease use the application reference for future communication.\n\nThis is a test template.',
    cta: 'Continue Application'
  },
  DOC_PENDING: {
    key: 'mbil_step4_documents_required',
    stage: 'Step 4 – Documents',
    title: 'Pending Documents Required',
    body: 'Dear {{customer_name}},\n\nTo proceed with finance application {{application_reference}}, the following documents are pending:\n{{pending_document_list}}\nPlease submit the documents using the secure link provided.\n\nThis is a test template.',
    cta: 'Upload Documents'
  },
  KYC_START: {
    key: 'mbil_step5_kyc_session',
    stage: 'Step 5 – KYC Session',
    title: 'Digital KYC Verification',
    body: 'Dear {{customer_name}},\n\nYour KYC session for finance application {{application_reference}} is scheduled.\nDate: {{kyc_session_date}}\nTime: {{kyc_session_time}}\nPlease keep the required identity documents ready and complete the verification through the secure link.\n\nThis is a test template.',
    cta: 'Start Verification'
  },
  CREDIT_ASSESSMENT: {
    key: 'mbil_step6_credit_assessment',
    stage: 'Step 6 – Credit Assessment',
    title: 'Credit Assessment Under Review',
    body: 'Dear {{customer_name}},\n\nYour finance application {{application_reference}} has moved to the credit assessment stage.\nOur team is reviewing the submitted details. We will notify you when an update is available.\n\nThis is a test template.',
    cta: 'View Assessment Status'
  },
  LOAN_APPROVED: {
    key: 'mbil_step7_sanction_offer_available',
    stage: 'Step 7 – Sanction Offer',
    title: 'Sanction Offer Available',
    body: 'Dear {{customer_name}},\n\nAn update is available for your finance application {{application_reference}}.\nYour sanction offer is ready for review.\nSanctioned Amount: ₹{{sanctioned_amount}}\nOffer Valid Until: {{offer_valid_until}}\nPlease review the offer and contact your finance advisor if you need assistance.\n\nThis is a test template.',
    cta: 'Accept Sanction Offer'
  },
  AGREEMENT_ESIGN: {
    key: 'mbil_step8_agreement_esign_pending',
    stage: 'Step 8 – Agreement eSign',
    title: 'Agreement eSign Pending',
    body: 'Dear {{customer_name}},\n\nThe loan agreement for application {{application_reference}} is ready for your review and e-signature.\nPlease review the agreement carefully and complete the e-sign process using the secure link.\n\nThis is a test template.',
    cta: 'eSign Agreement'
  },
  DOWNPAYMENT_PENDING: {
    key: 'mbil_step9_downpayment_pending',
    stage: 'Step 9 – Down Payment',
    title: 'Down Payment Pending',
    body: 'Dear {{customer_name}},\n\nThe down payment for finance application {{application_reference}} is pending.\nAmount Due: ₹{{downpayment_amount_due}}\nDue Date: {{downpayment_due_date}}\nPlease use the payment link provided by your finance advisor to complete the payment.\n\nThis is a test template.',
    cta: 'Pay Down Payment'
  },
  DISBURSEMENT_COMPLETED: {
    key: 'mbil_step10_disbursement_update',
    stage: 'Step 10 – Disbursement',
    title: 'Disbursement Update',
    body: 'Dear {{customer_name}},\n\nAn update is available for finance application {{application_reference}}.\nDisbursement Status: {{disbursement_status}}\nAmount: ₹{{disbursement_amount}}\nDate: {{disbursement_date}}\nThis status is based on the finance system\'s latest update.\n\nThis is a test template.',
    cta: 'View Loan Portal'
  },
  LMS_ACCOUNT_UPDATE: {
    key: 'mbil_step11_lms_loan_account_update',
    stage: 'Step 11 – LMS Dashboard',
    title: 'Loan Account Servicing Update',
    body: 'Dear {{customer_name}},\n\nYour loan account details are available.\nLoan Account Number: {{loan_account_number}}\nEMI Amount: ₹{{emi_amount}}\nNext EMI Due Date: {{next_emi_due_date}}\nYou can review your repayment schedule and account updates through the loan management portal.\n\nThis is a test template.',
    cta: 'Manage Loan'
  },
  LOAN_CLOSED_NOC: {
    key: 'mbil_step11_loan_closed_noc',
    stage: 'Step 11 – NOC Generated',
    title: 'Loan Closure & NOC',
    body: 'Dear {{customer_name}},\n\nYour vehicle loan account {{loan_account_number}} has been fully repaid and successfully closed.\nYour official No Objection Certificate (NOC) and Hypothecation Removal document is now available for download.\n\nThis is a test template.',
    cta: 'Download NOC'
  }
};
