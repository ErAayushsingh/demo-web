import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { apiService } from '../services/apiService';
import { webhookService } from '../services/webhookService';
import { leadApiService } from '../services/leadApiService';
import { synergyApiService } from '../services/synergyApiService';
import { VEHICLE_MODELS, DEALERS, WHATSAPP_TEMPLATES, JOURNEY_STEPS } from '../data/constants';

const FinanceContext = createContext(null);

export const STEP_STATUS_MAP = {
  1: 'Enquiry Received',
  2: 'QUOTE CONFIGURED',
  3: 'Profile & Bank Details Captured',
  4: 'DOCUMENTS UPLOADED',
  5: 'KYC VERIFIED',
  6: 'CREDIT APPROVED',
  7: 'Sanction Accepted',
  8: 'Agreement & Mandate Active',
  9: 'Down Payment Received',
  10: 'Disbursed & DO Issued'
};

export function FinanceProvider({ children }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [activeRole, setActiveRole] = useState('customer'); // 'customer' | 'agent'
  const [apiLogs, setApiLogs] = useState([]);
  const [apiConfig, setApiConfig] = useState(apiService.config);
  const [leadApiResult, setLeadApiResult] = useState(null);

  // Read saved lead ID, strictly ignoring old dummy IDs like MBFMAR...
  const [leadRecordId, setLeadRecordId] = useState(() => {
    const saved = localStorage.getItem('tf_unified_lead_id') || localStorage.getItem('tf_last_lead_id');
    if (saved && !saved.startsWith('MBFMAR')) return saved;
    return null;
  });

  const [activeLeadId, setActiveLeadId] = useState(() => {
    const saved = localStorage.getItem('tf_unified_lead_id') || localStorage.getItem('tf_last_lead_id');
    if (saved && !saved.startsWith('MBFMAR')) return saved;
    return null;
  });

  // Mutable ref so current lead ID is immediately accessible across async functions without React re-render delay
  const leadIdRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('tf_unified_lead_id') || localStorage.getItem('tf_last_lead_id');
    if (saved && !saved.startsWith('MBFMAR')) {
      leadIdRef.current = saved;
    }
  }, []);

  const [activeCustomerId, setActiveCustomerId] = useState(() => {
    return 'CUST-' + Math.floor(100000 + Math.random() * 900000);
  });

  const [activeApplicationId, setActiveApplicationId] = useState(() => {
    return 'APP-2026-' + Math.floor(100000 + Math.random() * 900000);
  });

  const [activeAgreementId, setActiveAgreementId] = useState(() => {
    return 'AGR-TF-2026-' + Math.floor(1000 + Math.random() * 9000);
  });

  const [activeLoanAccountRef, setActiveLoanAccountRef] = useState(() => {
    return 'LN-TF-2026-' + Math.floor(100000 + Math.random() * 900000);
  });

  const [activeKycRef, setActiveKycRef] = useState(() => {
    return 'KYC-TF-' + Math.floor(100000 + Math.random() * 900000);
  });

  const [activeSanctionRef, setActiveSanctionRef] = useState(() => {
    return 'SAN-TF-' + Math.floor(100000 + Math.random() * 900000);
  });

  // Vehicle & Lead State (Aligned with Synergytop Multi-Service Schema)
  const [selectedVehicle, setSelectedVehicle] = useState(VEHICLE_MODELS[0]);
  const [leadData, setLeadData] = useState({
    external_customer_id: activeCustomerId,
    customer_name: '',
    first_name: '',
    last_name: '',
    mobile: '',
    email: '',
    preferred_language: 'English',
    preferred_contact_time: 'Morning (10 AM - 1 PM)',
    dealer_code: 'DLR-001',
    city: '',
    pincode: '',
    lead_source: 'WEBSITE',
    finance_required: true,
    communication_consent: true,
    consent_channels: ['WHATSAPP', 'SMS'],
    consent_purpose: 'Vehicle Finance Underwriting & Servicing',
    consent_timestamp: new Date().toISOString(),
    book_test_drive: false,
    test_drive_date: '',
    test_drive_location: 'Dealership'
  });

  // Quote & Product Selection (Standard Loan vs Agility Balloon Finance as in MBFS)
  const [financeProduct, setFinanceProduct] = useState('STANDARD'); // 'STANDARD' | 'AGILITY'
  const [quoteData, setQuoteData] = useState({
    vehicle_price: VEHICLE_MODELS[0].ex_showroom_price,
    rto_charges: VEHICLE_MODELS[0].rto_charges,
    insurance_charges: VEHICLE_MODELS[0].insurance_charges,
    tcs_charges: VEHICLE_MODELS[0].tcs_charges,
    on_road_price: VEHICLE_MODELS[0].ex_showroom_price + VEHICLE_MODELS[0].rto_charges + VEHICLE_MODELS[0].insurance_charges + VEHICLE_MODELS[0].tcs_charges,
    down_payment: Math.round(VEHICLE_MODELS[0].ex_showroom_price * 0.2),
    requested_loan_amount: Math.round(VEHICLE_MODELS[0].ex_showroom_price * 0.8),
    tenure_months: 60,
    interest_rate: 8.25,
    indicative_emi: 122420,
    gfv_balloon_amount: 0, // For Agility: Guaranteed Future Value
    eligibility_status: 'ELIGIBLE',
    quote_reference: 'QTE-TF-9921'
  });

  // Comprehensive Customer Profile (Matching Luxury Auto Finance requirements)
  const [applicationData, setApplicationData] = useState({
    application_number: 'APP-2026-000123',
    application_status: 'IN_PROGRESS',
    applicant_type: 'INDIVIDUAL', // INDIVIDUAL | CORPORATE_ENTITY
    gender: 'MALE',
    date_of_birth: '1990-01-01',
    pan: '',
    aadhaar_masked: 'XXXX-XXXX-1234',
    residence_type: 'OWNED_SELF', // OWNED_SELF | OWNED_PARENTS | RENTED | COMPANY_PROVIDED
    residence_vintage: '3 to 5 Years',
    current_address: '',
    city: '',
    pincode: '',
    // Employment & Income
    employment_type: 'SALARIED', // SALARIED | SELF_EMPLOYED_PROFESSIONAL | BUSINESS_OWNER
    employer_name: '',
    designation: '',
    work_email: '',
    total_experience_years: '5+ Years',
    monthly_income_band: '₹2,50,000 - ₹5,00,000',
    net_monthly_salary: 250000,
    // Banking Details for e-Mandate
    primary_bank_name: '',
    bank_account_number: '',
    bank_ifsc: '',
    account_type: 'SAVINGS',
    existing_loan_emis: 0,
    // Co-applicant
    dealer_code: 'DLR-001',
    has_co_applicant: false,
    co_applicant: {
      full_name: '',
      relationship: 'SPOUSE',
      mobile: '',
      pan: '',
      employment_type: 'SALARIED'
    }
  });

  // Documents Hub State
  const [documents, setDocuments] = useState([
    {
      id: 'pan_card',
      name: 'Permanent Account Number (PAN) Card',
      category: 'IDENTITY',
      required: true,
      status: 'PENDING',
      fileName: null,
      fileSize: null,
      updatedAt: null
    },
    {
      id: 'address_proof',
      name: 'Aadhaar XML / Passport (Current Residence)',
      category: 'ADDRESS',
      required: true,
      status: 'PENDING',
      fileName: null,
      fileSize: null,
      updatedAt: null
    },
    {
      id: 'bank_statement',
      name: 'Last 6 Months Bank Statement (e-Statement)',
      category: 'BANKING',
      required: true,
      status: 'PENDING',
      fileName: null,
      fileSize: null,
      updatedAt: null
    },
    {
      id: 'salary_slips',
      name: 'Last 3 Months Salary Slips & Form 16',
      category: 'INCOME',
      required: true,
      status: 'PENDING',
      fileName: null,
      fileSize: null,
      updatedAt: null
    }
  ]);

  // Digital & Video KYC State
  const [kycData, setKycData] = useState({
    kyc_reference_id: 'KYC-77881',
    kyc_mode: 'VIDEO_KYC',
    kyc_status: 'PENDING',
    kyc_step: 'SESSION_CREATED',
    session_url: 'https://secure.testfinance.com/kyc/session-token-9912',
    biometric_score: '98.8%',
    geotag_verified: true,
    completed_at: null
  });

  // Credit Assessment State
  const [creditData, setCreditData] = useState({
    credit_status: 'UNDER_REVIEW',
    cibil_score: 795,
    risk_tier: 'TIER_1_SUPER_PRIME',
    max_eligible_limit: 6500000,
    debt_burden_ratio: '28%',
    additional_info_required: false,
    underwriter_notes: 'Applicant displays pristine repayment track record, low debt-to-income ratio, and stable high-income corporate tenure.'
  });

  // Sanction Offer State
  const [sanctionData, setSanctionData] = useState({
    decision_status: 'APPROVED',
    sanctioned_amount: 6000000,
    tenure_months: 60,
    interest_rate: 8.25,
    emi_amount: 122420,
    processing_fee: 15000,
    sanction_valid_until: '2026-12-15',
    is_accepted: false,
    decision_at: '25 Nov 2026, 11:30 AM'
  });

  // e-Mandate & Digital Agreement State
  const [mandateData, setMandateData] = useState({
    mandate_id: 'MNDT-NPCI-88712',
    bank_name: 'HDFC Bank',
    account_number: '50100234891234',
    max_limit: 150000,
    mandate_status: 'REGISTERED',
    auto_debit_date: '5th of every month'
  });

  const [agreementData, setAgreementData] = useState({
    agreement_id: 'AGR-TF-9981',
    agreement_status: 'PENDING_SIGNATURE',
    esign_status: 'IDLE',
    otp: '',
    signed_at: null,
    esign_url: 'https://secure.testfinance.com/esign/token-9981'
  });

  // Down Payment State
  const [downpaymentData, setDownpaymentData] = useState({
    payment_reference: 'PAY-DP-88771',
    amount_due: 1590000,
    payment_status: 'PENDING',
    paid_at: null,
    payment_mode: 'NET_BANKING',
    transaction_id: null
  });

  // Disbursement & Delivery Order State
  const [disbursementData, setDisbursementData] = useState({
    loan_account_reference: 'LN-TF-2026-000123',
    delivery_order_number: 'DO-TF-2026-00441',
    disbursement_status: 'PENDING',
    disbursed_amount: 6000000,
    disbursement_date: null,
    beneficiary_dealer: 'Authorized Dealership - Chanakyapuri (DLR-001)',
    loan_activation_status: 'INACTIVE',
    vin_chassis_allotted: 'VIN-TEST-2026-992104'
  });

  // LMS Post-Disbursement State
  const [lmsData, setLmsData] = useState({
    loan_account_number: 'LN-TF-2026-000123',
    total_tenure: 60,
    installments_paid: 0,
    outstanding_principal: 6000000,
    next_due_date: '2026-12-05',
    next_emi_amount: 122420,
    schedule: [
      { installment: 1, due_date: '2026-12-05', emi: 122420, principal: 81170, interest: 41250, status: 'DUE' },
      { installment: 2, due_date: '2027-01-05', emi: 122420, principal: 81728, interest: 40692, status: 'UPCOMING' },
      { installment: 3, due_date: '2027-02-05', emi: 122420, principal: 82290, interest: 40130, status: 'UPCOMING' },
      { installment: 4, due_date: '2027-03-05', emi: 122420, principal: 82856, interest: 39564, status: 'UPCOMING' },
      { installment: 5, due_date: '2027-04-05', emi: 122420, principal: 83425, interest: 38995, status: 'UPCOMING' },
      { installment: 6, due_date: '2027-05-05', emi: 122420, principal: 83999, interest: 38421, status: 'UPCOMING' }
    ],
    foreclosure_quote: 5850000,
    quote_valid_until: '2026-12-30',
    noc_status: 'LOCKED'
  });

  // WhatsApp Messages State
  const [whatsappMessages, setWhatsappMessages] = useState([
    {
      id: 'msg_welcome',
      timestamp: 'Just now',
      sender: 'Test Finance',
      template_name: 'tf_greeting',
      text: `👋 Welcome to Test Finance! Please select your vehicle model and start your quick digital vehicle finance application.\n\nYou can complete your entire finance journey right here inside this chat!`,
      status: 'DELIVERED',
      actionCta: '🚀 Start Finance Application (Step 1)',
      actionStep: 1
    }
  ]);

  useEffect(() => {
    const unsubscribe = apiService.subscribe(({ logs, config }) => {
      setApiLogs(logs);
      setApiConfig(config);
    });
    return unsubscribe;
  }, []);

  // Restore local documents and KYC photo for the active customer ID
  useEffect(() => {
    if (!activeCustomerId) return;
    setDocuments((prevDocs) =>
      prevDocs.map((doc) => {
        const saved = localStorage.getItem(`tf_doc_${activeCustomerId}_${doc.id}`);
        if (saved) {
          return {
            ...doc,
            status: 'VERIFIED',
            previewUrl: saved,
            fileName: `${doc.id}_uploaded.png`,
            fileSize: 'Uploaded Locally',
            updatedAt: 'Restored from local'
          };
        }
        return doc;
      })
    );

    const savedKycPhoto = localStorage.getItem(`tf_kyc_photo_${activeCustomerId}`);
    if (savedKycPhoto) {
      setKycData((prev) => ({
        ...prev,
        kyc_status: 'COMPLETED',
        kyc_step: 'VERIFIED',
        kyc_photo: savedKycPhoto,
        completed_at: prev.completed_at || new Date().toISOString()
      }));
    }
  }, [activeCustomerId]);

  // Evaluates mandatory vs missing fields for each journey step to notify test.synergytop
  const evaluateStepRequirements = (stepNumber) => {
    let mandatory = [];
    let completed = [];
    let missing = [];
    let missingPrompts = '';
    let recommendedTemplate = 'LEAD_WELCOME';

    switch (stepNumber) {
      case 1:
        mandatory = ['full_name', 'mobile', 'city', 'pincode', 'vehicle_model'];
        if (leadData.first_name || leadData.customer_name) completed.push('full_name');
        if (leadData.mobile) completed.push('mobile');
        if (leadData.city) completed.push('city');
        if (leadData.pincode) completed.push('pincode');
        if (selectedVehicle?.model) completed.push('vehicle_model');
        missing = mandatory.filter((f) => !completed.includes(f));
        missingPrompts = missing.length > 0
          ? `Please provide your ${missing.join(', ')} to generate your luxury vehicle finance quote.`
          : 'Lead and vehicle details complete. Ready for finance requirement.';
        recommendedTemplate = 'LEAD_WELCOME';
        break;

      case 2:
        mandatory = ['requested_loan_amount', 'tenure_months', 'down_payment', 'finance_product'];
        if (quoteData.requested_loan_amount > 0) completed.push('requested_loan_amount');
        if (quoteData.tenure_months > 0) completed.push('tenure_months');
        if (quoteData.down_payment >= 0) completed.push('down_payment');
        if (financeProduct) completed.push('finance_product');
        missing = mandatory.filter((f) => !completed.includes(f));
        missingPrompts = missing.length > 0
          ? `Please confirm your preferred loan amount and tenure (${missing.join(', ')}).`
          : 'Finance quote configured successfully.';
        recommendedTemplate = 'QUOTE_CONFIRMED';
        break;

      case 3:
        mandatory = ['pan', 'employment_type', 'employer_name', 'monthly_income_band', 'primary_bank_name', 'bank_account_number', 'bank_ifsc'];
        if (applicationData.pan) completed.push('pan');
        if (applicationData.employment_type) completed.push('employment_type');
        if (applicationData.employer_name) completed.push('employer_name');
        if (applicationData.monthly_income_band) completed.push('monthly_income_band');
        if (applicationData.primary_bank_name) completed.push('primary_bank_name');
        if (applicationData.bank_account_number) completed.push('bank_account_number');
        if (applicationData.bank_ifsc) completed.push('bank_ifsc');
        missing = mandatory.filter((f) => !completed.includes(f));
        missingPrompts = missing.length > 0
          ? `Missing financial information: ${missing.join(', ')}. Please reply with these details on WhatsApp to complete your application.`
          : 'Customer profile & financial information verified.';
        recommendedTemplate = 'APPLICATION_STARTED';
        break;

      case 4:
        mandatory = documents.filter((d) => d.required).map((d) => d.id);
        completed = documents.filter((d) => d.status === 'VERIFIED').map((d) => d.id);
        missing = mandatory.filter((f) => !completed.includes(f));
        missingPrompts = missing.length > 0
          ? `Missing Documents: ${missing.map((id) => documents.find((d) => d.id === id)?.name || id).join(', ')}. Please upload clear photos or PDF copies.`
          : 'All mandatory KYC and income documents uploaded and verified.';
        recommendedTemplate = 'DOCUMENT_PENDING';
        break;

      case 5:
        mandatory = ['kyc_photo_or_video_verification'];
        if (kycData.kyc_status === 'COMPLETED') {
          completed.push('kyc_photo_or_video_verification');
        }
        missing = mandatory.filter((f) => !completed.includes(f));
        missingPrompts = missing.length > 0
          ? 'Digital KYC is pending. Please complete your 2-minute video verification or send your selfie photo on WhatsApp.'
          : 'Digital KYC verification completed.';
        recommendedTemplate = 'KYC_START';
        break;

      case 6:
        mandatory = ['cibil_bureau_score', 'underwriting_approval'];
        if (creditData.credit_status === 'APPROVED') {
          completed.push('cibil_bureau_score');
          completed.push('underwriting_approval');
        }
        missing = mandatory.filter((f) => !completed.includes(f));
        missingPrompts = missing.length > 0 ? 'Credit evaluation underway.' : 'Credit assessment approved.';
        recommendedTemplate = 'CREDIT_APPROVED';
        break;

      case 7:
        mandatory = ['sanction_letter_acceptance'];
        if (sanctionData.is_accepted) completed.push('sanction_letter_acceptance');
        missing = mandatory.filter((f) => !completed.includes(f));
        missingPrompts = missing.length > 0 ? 'Sanction letter awaits customer acceptance.' : 'Sanction letter accepted.';
        recommendedTemplate = 'LOAN_APPROVED';
        break;

      case 8:
        mandatory = ['e_mandate_nach', 'digital_agreement_esign'];
        if (agreementData.agreement_status === 'SIGNED') {
          completed.push('e_mandate_nach');
          completed.push('digital_agreement_esign');
        }
        missing = mandatory.filter((f) => !completed.includes(f));
        missingPrompts = missing.length > 0 ? 'Please eSign the finance agreement and authorize e-Mandate.' : 'Agreement eSigned and mandate active.';
        recommendedTemplate = 'AGREEMENT_ESIGN';
        break;

      case 9:
        mandatory = ['down_payment_receipt'];
        if (downpaymentData.payment_status === 'SUCCESS') completed.push('down_payment_receipt');
        missing = mandatory.filter((f) => !completed.includes(f));
        missingPrompts = missing.length > 0 ? `Down payment of ₹${(downpaymentData.amount_due).toLocaleString('en-IN')} pending.` : 'Down payment received successfully.';
        recommendedTemplate = 'DOWNPAYMENT_PENDING';
        break;

      case 10:
        mandatory = ['rtgs_disbursement', 'delivery_order'];
        if (disbursementData.disbursement_status === 'COMPLETED') {
          completed.push('rtgs_disbursement');
          completed.push('delivery_order');
        }
        missing = mandatory.filter((f) => !completed.includes(f));
        missingPrompts = missing.length > 0 ? 'Loan disbursement in progress.' : 'Loan disbursed and Delivery Order issued.';
        recommendedTemplate = 'DISBURSEMENT_COMPLETED';
        break;

      case 11:
        mandatory = ['lms_repayment_active'];
        if (lmsData.installments_paid > 0) completed.push('lms_repayment_active');
        missing = mandatory.filter((f) => !completed.includes(f));
        missingPrompts = 'Auto-debit active for monthly EMI.';
        recommendedTemplate = 'EMI_REMINDER';
        break;

      default:
        break;
    }

    return { mandatory, completed, missing, missingPrompts, recommendedTemplate };
  };

  // Compiles cumulative master record containing ALL fields from Step 1 up to current step
  // Since HTTP PUT replaces the entire record, sending the full cumulative snapshot ensures
  // no previous fields are blanked out when transitioning between steps!
  const getMasterRecordSnapshot = (stepNumber, stageName, overrides = {}) => {
    const custName = (leadData.customer_name || `${leadData.first_name || ''} ${leadData.last_name || ''}`).trim() || 'Valued Customer';
    const [fName, ...lParts] = custName.split(' ');
    const lName = lParts.join(' ') || '';
    const selectedDealer = DEALERS.find((d) => d.code === leadData.dealer_code) || DEALERS[0];
    const activeCustId = leadData.external_customer_id || activeCustomerId;
    const currentLeadStatus = STEP_STATUS_MAP[stepNumber] || stageName || 'Enquiry Received';

    const snapshot = {
      // Step 1 Base & Header
      'phone-number': leadData.mobile || '9876543210',
      'created-at': leadData.created_at || new Date().toISOString(),
      'lead-source': leadData.lead_source || 'WEBSITE',
      'current-step': String(stepNumber),
      'stage': currentLeadStatus,
      'lead-status': currentLeadStatus,
      'customer-id': activeCustId,
      'first-name': fName,
      'last-name': lName,
      'email': leadData.email || '',
      'city': leadData.city || 'Delhi',
      'pincode': leadData.pincode || '110021',
      'preferred-language': leadData.preferred_language || 'English',
      'preferred-contact-time': leadData.preferred_contact_time || 'Morning (10 AM - 1 PM)',
      'vehicle-class': selectedVehicle.vehicle_class,
      'model': selectedVehicle.model,
      'variant': selectedVehicle.variant,
      'fuel-type': selectedVehicle.fuel_type,
      'transmission': selectedVehicle.transmission,
      'ex-showroom-price': String(selectedVehicle.ex_showroom_price),
      'on-road-price': String(quoteData.on_road_price || selectedVehicle.ex_showroom_price),
      'dealer-code': leadData.dealer_code || 'DLR-001',
      'dealer-name': selectedDealer.name,

      // Step 2 Quote Fields
      'finance-required': leadData.finance_required ? 'YES' : 'NO',
      'finance-product': financeProduct || 'STANDARD',
      'requested-loan-amount': String(quoteData.requested_loan_amount || 0),
      'down-payment-estimate': String(quoteData.down_payment || 0),
      'preferred-tenure-months': String(quoteData.tenure_months || 60),
      'indicative-interest-rate': String(quoteData.interest_rate || 8.25),
      'indicative-emi': String(quoteData.indicative_emi || 0)
    };

    // Step 3 Profile & Banking Fields
    if (stepNumber >= 3 || applicationData.pan || applicationData.employer_name) {
      snapshot['pan-number'] = applicationData.pan || '';
      snapshot['date-of-birth'] = applicationData.date_of_birth || '1990-01-01';
      snapshot['employment-type'] = applicationData.employment_type || 'SALARIED';
      snapshot['employer-name'] = applicationData.employer_name || '';
      snapshot['designation'] = applicationData.designation || '';
      snapshot['monthly-income-band'] = applicationData.monthly_income_band || '';
      snapshot['current-address'] = applicationData.current_address || '';
      snapshot['residence-type'] = applicationData.residence_type || 'OWNED_SELF';
      snapshot['primary-bank-name'] = applicationData.primary_bank_name || '';
      snapshot['bank-account-number'] = applicationData.bank_account_number || '';
      snapshot['bank-ifsc'] = applicationData.bank_ifsc || '';
    }

    // Step 4 Documents Hub (Preserve all document statuses and URLs)
    documents.forEach((d) => {
      const prefix = d.id === 'pan_card' ? 'doc-pan' :
                     d.id === 'address_proof' ? 'doc-address' :
                     d.id === 'bank_statement' ? 'doc-bank' : 'doc-income';
      if (d.status) {
        snapshot[`${prefix}-status`] = d.status;
      }
      if (d.previewUrl) {
        snapshot[`${prefix}-url`] = 'LOCAL_STORAGE_STORED';
      }
    });

    // Step 5 KYC
    if (stepNumber >= 5 || kycData.kyc_status === 'COMPLETED') {
      snapshot['kyc-reference-id'] = kycData.kyc_reference_id || activeKycRef;
      snapshot['kyc-mode'] = kycData.kyc_photo ? 'PHOTO_SELFIE' : 'VIDEO_KYC';
      snapshot['kyc-photo-url'] = kycData.kyc_photo ? 'LOCAL_STORAGE_STORED' : '';
      snapshot['kyc-status'] = kycData.kyc_status || 'PENDING';
      snapshot['biometric-match-percentage'] = '99.2%';
      if (kycData.completed_at) {
        snapshot['kyc-completed-at'] = kycData.completed_at;
      }
    }

    // Step 6 Credit Assessment
    if (stepNumber >= 6 || creditData.credit_status === 'APPROVED') {
      snapshot['credit-assessment-id'] = creditData.assessment_reference_id || `ASM-${activeCustId.slice(-6)}`;
      snapshot['cibil-score'] = String(creditData.cibil_score || 795);
      snapshot['risk-tier'] = creditData.risk_tier || 'TIER_1_SUPER_PRIME';
      snapshot['max-approved-limit'] = String(creditData.max_approved_limit || 6500000);
      snapshot['credit-status'] = creditData.credit_status || 'APPROVED';
      snapshot['credit-approved-at'] = new Date().toISOString();
    }

    // Step 7 Sanction Acceptance
    if (stepNumber >= 7 || sanctionData.is_accepted) {
      snapshot['sanction-reference-id'] = sanctionData.sanction_letter_reference || activeSanctionRef;
      snapshot['sanctioned-amount'] = String(sanctionData.sanctioned_amount || quoteData.requested_loan_amount);
      snapshot['approved-tenure-months'] = String(sanctionData.tenure_months || quoteData.tenure_months);
      snapshot['approved-interest-rate'] = String(quoteData.interest_rate || 8.25);
      snapshot['approved-emi-amount'] = String(sanctionData.emi_amount || quoteData.indicative_emi);
      snapshot['sanction-status'] = sanctionData.is_accepted ? 'ACCEPTED' : 'ISSUED';
      snapshot['sanction-accepted-at'] = new Date().toISOString();
    }

    // Step 8 Agreement & e-Mandate
    if (stepNumber >= 8 || agreementData.agreement_status === 'SIGNED') {
      snapshot['agreement-id'] = agreementData.agreement_id || activeAgreementId;
      snapshot['mandate-id'] = mandateData.mandate_id || `MANDATE-${activeCustId.slice(-6)}`;
      snapshot['mandate-status'] = agreementData.agreement_status === 'SIGNED' ? 'ACTIVE' : 'PENDING';
      snapshot['esign-status'] = agreementData.esign_status || 'COMPLETED';
      snapshot['esign-url'] = 'https://digio.in/esign-completed';
      snapshot['agreement-signed-at'] = agreementData.signed_at || new Date().toISOString();
    }

    // Step 9 Down Payment
    if (stepNumber >= 9 || downpaymentData.payment_status === 'SUCCESS') {
      snapshot['downpayment-reference-id'] = downpaymentData.payment_reference;
      snapshot['downpayment-amount'] = String(downpaymentData.amount_due);
      snapshot['downpayment-status'] = downpaymentData.payment_status || 'SUCCESS';
      snapshot['downpayment-txn-id'] = downpaymentData.transaction_id || `TXN-TF-${activeCustId.slice(-6)}`;
      snapshot['downpayment-paid-at'] = downpaymentData.paid_at || new Date().toISOString();
    }

    // Step 10 Disbursement & Delivery Order
    if (stepNumber >= 10 || disbursementData.disbursement_status === 'COMPLETED') {
      snapshot['loan-account-number'] = disbursementData.loan_account_reference || activeLoanAccountRef;
      snapshot['delivery-order-number'] = disbursementData.delivery_order_number || `DO-TF-${activeCustId.slice(-6)}`;
      snapshot['disbursement-amount'] = String(disbursementData.disbursed_amount || quoteData.requested_loan_amount);
      snapshot['disbursement-status'] = disbursementData.disbursement_status || 'COMPLETED';
      snapshot['payment-type'] = 'RTGS';
      snapshot['disbursement-ref-id'] = `PAY-RTGS-${activeCustId.slice(-6)}`;
      snapshot['beneficiary-dealer'] = disbursementData.beneficiary_dealer;
      snapshot['vin-chassis-number'] = disbursementData.vin_chassis_allotted;
      snapshot['disbursed-at'] = disbursementData.disbursement_date || new Date().toISOString();
      snapshot['loan-activation-status'] = 'ACTIVE';
    }

    return { ...snapshot, ...overrides };
  };

  // Direct notification to testapi.synergytop.com with current step and cumulative field snapshot
  const notifyStepProgress = async (stepNumber, stageName, overrides = {}, explicitLeadId = null) => {
    let targetLeadId = explicitLeadId || leadIdRef.current || leadRecordId || activeLeadId || localStorage.getItem('tf_unified_lead_id');
    
    // Discard any stale dummy IDs from old forms (e.g. MBFMAR...)
    if (targetLeadId && String(targetLeadId).startsWith('MBFMAR')) {
      targetLeadId = null;
    }

    if (!targetLeadId) {
      console.warn(`[Synergytop Step ${stepNumber}] No active valid lead ID found yet to update.`);
      return;
    }

    const { mandatory, completed, missing, missingPrompts, recommendedTemplate } = evaluateStepRequirements(stepNumber);
    const custName = (leadData.customer_name || `${leadData.first_name || ''} ${leadData.last_name || ''}`).trim() || 'Valued Customer';
    const activeCustId = leadData.external_customer_id || activeCustomerId;
    const effectiveStage = stageName || STEP_STATUS_MAP[stepNumber] || 'Enquiry Received';

    const commentSummary = missing.length > 0
      ? `Step ${stepNumber}/10: ${effectiveStage} [PENDING: ${missing.join(', ')}]`
      : `Step ${stepNumber}/10: ${effectiveStage} [READY]`;

    const notificationPayload = {
      current_step: stepNumber,
      stage_name: effectiveStage,
      customer_id: activeCustId,
      lead_id: targetLeadId,
      customer_name: custName,
      mobile: leadData.mobile,
      vehicle_model: selectedVehicle.model,
      vehicle_variant: selectedVehicle.variant,
      mandatory_fields_count: mandatory.length,
      completed_fields: completed,
      missing_fields: missing,
      missing_fields_prompt: missingPrompts,
      recommended_whatsapp_template: recommendedTemplate,
      whatsapp_action_required: missing.length > 0 ? 'REQUEST_MISSING_DATA' : 'NONE',
      portal_url: window.location.href,
      timestamp: new Date().toISOString()
    };

    // Full cumulative snapshot: sends ALL previously collected fields alongside new ones so PUT never blanks out anything!
    const cumulativeSnapshot = getMasterRecordSnapshot(stepNumber, effectiveStage, {
      'current-step': String(stepNumber),
      'stage': effectiveStage,
      'lead-status': effectiveStage,
      'last-machadalo-comment-comment': commentSummary,
      'aichat': JSON.stringify(notificationPayload),
      ...overrides
    });

    try {
      await synergyApiService.updateLead(targetLeadId, cumulativeSnapshot);
      console.log(`[Synergytop Step Notification] Step ${stepNumber} (${effectiveStage}) cumulative snapshot updated for Lead ${targetLeadId}`);
    } catch (err) {
      console.warn('[Synergytop Step Notification Notice]:', err);
    }
  };

  const triggerWhatsApp = (templateKey, customData = {}, actionStep = null) => {
    const template = WHATSAPP_TEMPLATES[templateKey];
    if (!template) return;

    const customerName = (leadData.customer_name || `${leadData.first_name || ''} ${leadData.last_name || ''}`).trim() || 'Customer';

    let bodyText = template.body
      .replaceAll('{{customer_name}}', customerName)
      .replaceAll('{{vehicle_brand_model}}', selectedVehicle.variant)
      .replaceAll('{{vehicle_model}}', selectedVehicle.model)
      .replaceAll('{{lead_reference}}', leadRecordId || 'LEAD-1001')
      .replaceAll('{{application_reference}}', applicationData.application_number)
      .replaceAll('{{indicative_finance_amount}}', (quoteData.requested_loan_amount).toLocaleString('en-IN'))
      .replaceAll('{{loan_tenure_months}}', String(quoteData.tenure_months))
      .replaceAll('{{pending_document_list}}', '1. Aadhaar Card\n2. 6-Month Bank Statement\n3. Latest Salary Slip')
      .replaceAll('{{kyc_session_date}}', 'Today')
      .replaceAll('{{kyc_session_time}}', 'Immediate (Online Video KYC)')
      .replaceAll('{{sanctioned_amount}}', (sanctionData.sanctioned_amount).toLocaleString('en-IN'))
      .replaceAll('{{offer_valid_until}}', '15 Days from Issue')
      .replaceAll('{{downpayment_amount_due}}', (downpaymentData.amount_due).toLocaleString('en-IN'))
      .replaceAll('{{downpayment_due_date}}', 'Within 48 Hours')
      .replaceAll('{{disbursement_status}}', disbursementData.disbursement_status || 'COMPLETED')
      .replaceAll('{{disbursement_amount}}', (disbursementData.disbursed_amount).toLocaleString('en-IN'))
      .replaceAll('{{disbursement_date}}', disbursementData.disbursement_date || new Date().toISOString().split('T')[0])
      .replaceAll('{{loan_account_number}}', disbursementData.loan_account_reference)
      .replaceAll('{{emi_amount}}', (sanctionData.emi_amount).toLocaleString('en-IN'))
      .replaceAll('{{next_emi_due_date}}', lmsData.next_due_date);

    const newMsg = {
      id: `msg_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sender: 'Test Finance',
      template_name: template.key,
      text: bodyText,
      status: 'DELIVERED',
      actionCta: template.cta,
      actionStep: actionStep
    };

    setWhatsappMessages((prev) => [newMsg, ...prev]);
  };

  // Step 1: Submit Lead & Vehicle (Dispatches to Synergytop Multi-Services)
  const submitLead = async () => {
    const selectedDealer = DEALERS.find((d) => d.code === leadData.dealer_code) || DEALERS[0];
    const custName = (leadData.customer_name || `${leadData.first_name || ''} ${leadData.last_name || ''}`).trim() || 'Valued Customer';
    const [fName, ...lParts] = custName.split(' ');
    const lName = lParts.join(' ') || '';

    // Generate fresh unique IDs for this specific customer journey
    const phoneDigits = (leadData.mobile || '').replace(/\D/g, '').slice(-4) || String(Math.floor(1000 + Math.random() * 9000));
    const uniqueCustId = `CUST-${phoneDigits}-${Math.floor(1000 + Math.random() * 9000)}`;
    const uniqueAppId = `APP-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    const uniqueLoanRef = `LN-TF-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    const uniqueAgreementId = `AGR-TF-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const uniqueKycRef = `KYC-TF-${Math.floor(100000 + Math.random() * 900000)}`;
    const uniqueSanctionRef = `SAN-TF-${Math.floor(100000 + Math.random() * 900000)}`;

    setActiveCustomerId(uniqueCustId);
    setActiveApplicationId(uniqueAppId);
    setActiveLoanAccountRef(uniqueLoanRef);
    setActiveAgreementId(uniqueAgreementId);
    setActiveKycRef(uniqueKycRef);
    setActiveSanctionRef(uniqueSanctionRef);

    setLeadData((prev) => ({ ...prev, external_customer_id: uniqueCustId }));
    setApplicationData((prev) => ({ ...prev, application_number: uniqueAppId }));
    setDisbursementData((prev) => ({ ...prev, loan_account_reference: uniqueLoanRef }));
    setAgreementData((prev) => ({ ...prev, agreement_id: uniqueAgreementId, agreement_number: uniqueAgreementId }));
    setKycData((prev) => ({ ...prev, kyc_reference_id: uniqueKycRef }));
    setSanctionData((prev) => ({ ...prev, sanction_letter_reference: uniqueSanctionRef }));
    setLmsData((prev) => ({ ...prev, loan_account_number: uniqueLoanRef }));

    const activeCustId = uniqueCustId;
    let activeLeadId = leadRecordId || `LEAD-TF-${Date.now().toString().slice(-6)}`;

    const masterInitialPayload = {
      'phone-number': leadData.mobile,
      'created-at': new Date().toISOString(),
      'last-machadalo-comment-comment': `Step 1/10: Enquiry Received for ${selectedVehicle.variant} - ${custName}`,
      'audio-summary': 'N/A - Direct Web Portal Submission',
      'aichat': `Interested in financing for ${selectedVehicle.variant}. Loan required: ${leadData.finance_required ? 'YES' : 'NO'}.`,
      'current-step': '1',
      'stage': 'Enquiry Received',
      'lead-status': 'Enquiry Received',
      'lead-source': leadData.lead_source || 'WEBSITE',
      'customer-id': activeCustId,
      'first-name': fName,
      'last-name': lName,
      'email': leadData.email || '',
      'city': leadData.city || 'Delhi',
      'pincode': leadData.pincode || '110021',
      'preferred-language': leadData.preferred_language || 'English',
      'preferred-contact-time': leadData.preferred_contact_time || 'Immediate / Morning 10 AM - 1 PM',
      'vehicle-class': selectedVehicle.vehicle_class,
      'model': selectedVehicle.model,
      'variant': selectedVehicle.variant,
      'fuel-type': selectedVehicle.fuel_type,
      'transmission': selectedVehicle.transmission,
      'ex-showroom-price': String(selectedVehicle.ex_showroom_price),
      'on-road-price': String(quoteData.on_road_price || selectedVehicle.ex_showroom_price),
      'dealer-code': leadData.dealer_code || 'DLR-001',
      'dealer-name': selectedDealer.name,
      'finance-required': leadData.finance_required ? 'YES' : 'NO',
      'finance-product': financeProduct || 'STANDARD',
      'requested-loan-amount': String(quoteData.requested_loan_amount),
      'down-payment-estimate': String(quoteData.down_payment),
      'preferred-tenure-months': String(quoteData.tenure_months),
      'indicative-interest-rate': String(quoteData.interest_rate),
      'indicative-emi': String(quoteData.indicative_emi)
    };

    // Dispatch to Unified New Vehicle Finance Master Form (POST)
    let createdLeadId = null;
    try {
      const synRes = await synergyApiService.submitNewVehicleEnquiry(masterInitialPayload);
      setLeadApiResult(synRes);
      createdLeadId = synRes?.data?.lead_id || synRes?.data?.data?.lead_id || synRes?.lead_id;
      if (createdLeadId) {
        leadIdRef.current = createdLeadId; // Synchronous mutable ref update
        setLeadRecordId(createdLeadId);
        setActiveLeadId(createdLeadId);
        leadApiService.setLastLeadId(createdLeadId);
        localStorage.setItem('tf_unified_lead_id', createdLeadId);
        localStorage.setItem('tf_last_lead_id', createdLeadId);
      }
    } catch (e) {
      console.warn('Synergytop Master Form API notice:', e);
    }

    triggerWhatsApp('LEAD_WELCOME', {}, 2);
    if (createdLeadId) {
      // User has completed Step 1 and landed on Step 2 (QUOTE CONFIGURED)
      await notifyStepProgress(2, 'QUOTE CONFIGURED', {}, createdLeadId);
    }
    setCurrentStep(2);
  };

  // Helper to update Machadalo lead record via PUT
  const updateLeadOnMachadalo = async (stageNote, overrides = {}) => {
    try {
      const selectedDealer = DEALERS.find((d) => d.code === leadData.dealer_code) || DEALERS[0];
      const targetLeadId = leadRecordId || leadApiService.getLastLeadId();
      return await leadApiService.updateLeadRecord(targetLeadId, leadData, selectedVehicle, selectedDealer, {
        'last-machadalo-comment-comment': stageNote || `Updated at stage: Step ${currentStep} - Test Finance`,
        ...overrides
      });
    } catch (err) {
      console.warn('Failed to update lead on Machadalo:', err);
      return { success: false, error: err.message };
    }
  };

  // Step 2: Request Quote / Product (Updates Master Form via PUT)
  const requestEligibility = async (quoteParams) => {
    const updatedQuote = { ...quoteData, ...quoteParams };
    setQuoteData(updatedQuote);

    const payload = {
      application_id: applicationData.application_number,
      customer_id: leadData.external_customer_id,
      finance_product: financeProduct,
      vehicle_price: updatedQuote.vehicle_price,
      on_road_price: updatedQuote.on_road_price,
      down_payment: updatedQuote.down_payment,
      requested_loan_amount: updatedQuote.requested_loan_amount,
      tenure_months: updatedQuote.tenure_months,
      interest_rate: updatedQuote.interest_rate,
      indicative_emi: updatedQuote.indicative_emi,
      gfv_balloon_amount: updatedQuote.gfv_balloon_amount
    };

    await apiService.sendEvent('finance.quote.calculated', payload, applicationData.application_number, '/events/eligibility');
    await webhookService.dispatchEvent('finance.quote.calculated', payload, applicationData.application_number);

    // Update Master Record on Synergytop (PUT)
    await notifyStepProgress(2, 'QUOTE CONFIGURED', {
      'finance-required': 'YES',
      'finance-product': financeProduct,
      'requested-loan-amount': String(updatedQuote.requested_loan_amount),
      'down-payment-estimate': String(updatedQuote.down_payment),
      'preferred-tenure-months': String(updatedQuote.tenure_months),
      'indicative-interest-rate': String(updatedQuote.interest_rate),
      'indicative-emi': String(updatedQuote.indicative_emi)
    });

    setCurrentStep(3);
  };

  // Step 3: Submit Customer Profile (Updates Master Form via PUT)
  const submitApplication = async () => {
    const payload = {
      application_number: applicationData.application_number,
      applicant_type: applicationData.applicant_type,
      pan: applicationData.pan,
      residence_type: applicationData.residence_type,
      residence_vintage: applicationData.residence_vintage,
      employment_type: applicationData.employment_type,
      employer_name: applicationData.employer_name,
      designation: applicationData.designation,
      work_email: applicationData.work_email,
      monthly_income_band: applicationData.monthly_income_band,
      primary_bank_name: applicationData.primary_bank_name,
      bank_account_number: applicationData.bank_account_number,
      bank_ifsc: applicationData.bank_ifsc,
      existing_loan_emis: applicationData.existing_loan_emis,
      has_co_applicant: applicationData.has_co_applicant,
      co_applicant: applicationData.has_co_applicant ? applicationData.co_applicant : null
    };

    await apiService.sendEvent('finance.application.created', payload, applicationData.application_number, '/events/application');
    await webhookService.dispatchEvent('finance.application.created', payload, applicationData.application_number);

    triggerWhatsApp('APPLICATION_STARTED', {}, 4);

    // Update Master Record on Synergytop (PUT)
    await notifyStepProgress(3, 'Profile & Bank Details Captured', {
      'pan-number': applicationData.pan || '',
      'date-of-birth': applicationData.date_of_birth || '1990-01-01',
      'employment-type': applicationData.employment_type || 'SALARIED',
      'employer-name': applicationData.employer_name || '',
      'designation': applicationData.designation || '',
      'monthly-income-band': applicationData.monthly_income_band || '',
      'current-address': applicationData.current_address || '',
      'residence-type': applicationData.residence_type || 'OWNED_SELF',
      'primary-bank-name': applicationData.primary_bank_name || '',
      'bank-account-number': applicationData.bank_account_number || '',
      'bank-ifsc': applicationData.bank_ifsc || ''
    });

    setCurrentStep(4);
  };

  // Step 4: Documents Hub (Updates Master Form via PUT)
  const updateDocumentFile = async (docId, fileMetadata, dataUrl) => {
    try {
      localStorage.setItem(`tf_doc_${activeCustomerId}_${docId}`, dataUrl);
    } catch (e) {
      console.warn('LocalStorage save notice:', e);
    }

    const updated = documents.map((doc) => {
      if (doc.id === docId) {
        return {
          ...doc,
          status: 'VERIFIED',
          fileName: fileMetadata?.name || `${doc.id}.png`,
          fileSize: fileMetadata?.size || '1.2 MB',
          previewUrl: dataUrl,
          updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      }
      return doc;
    });
    setDocuments(updated);

    const targetDoc = updated.find((d) => d.id === docId);
    const payload = {
      application_id: applicationData.application_number,
      document_type: targetDoc.id,
      document_name: targetDoc.name,
      document_status: 'VERIFIED',
      file_name: fileMetadata?.name,
      file_size: fileMetadata?.size,
      updated_at: new Date().toISOString()
    };

    await apiService.sendEvent('finance.document.status', payload, applicationData.application_number, '/events/documents');
    await webhookService.dispatchEvent('finance.document.status', payload, applicationData.application_number);

    // Map docId to Master Form fields
    const docKeyPrefix = docId === 'pan_card' ? 'doc-pan' :
                         docId === 'address_proof' ? 'doc-address' :
                         docId === 'bank_statement' ? 'doc-bank' : 'doc-income';

    await notifyStepProgress(4, 'DOCUMENTS UPLOADED', {
      [`${docKeyPrefix}-url`]: dataUrl ? 'LOCAL_STORAGE_STORED' : '',
      [`${docKeyPrefix}-status`]: 'VERIFIED'
    });
  };

  const updateDocumentStatus = async (docId, newStatus) => {
    const updated = documents.map((doc) => {
      if (doc.id === docId) {
        return {
          ...doc,
          status: newStatus,
          updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      }
      return doc;
    });
    setDocuments(updated);

    const targetDoc = updated.find((d) => d.id === docId);
    const docKeyPrefix = docId === 'pan_card' ? 'doc-pan' :
                         docId === 'address_proof' ? 'doc-address' :
                         docId === 'bank_statement' ? 'doc-bank' : 'doc-income';

    await notifyStepProgress(4, 'DOCUMENTS UPLOADED', {
      [`${docKeyPrefix}-status`]: newStatus
    });
  };

  // Step 5: Digital Video KYC (Updates Master Form via PUT)
  const initiateKYC = async () => {
    setKycData((prev) => ({ ...prev, kyc_status: 'IN_PROGRESS', kyc_step: 'VIDEO_CALL_CONNECTING' }));
    const payload = {
      application_id: applicationData.application_number,
      kyc_reference_id: kycData.kyc_reference_id,
      kyc_status: 'IN_PROGRESS',
      session_url: kycData.session_url
    };

    await apiService.sendEvent('finance.kyc.initiated', payload, applicationData.application_number, '/events/kyc');
    await webhookService.dispatchEvent('finance.kyc.initiated', payload, applicationData.application_number);

    triggerWhatsApp('KYC_START', {}, 5);
  };

  const completeKYC = async (photoDataUrl = null) => {
    if (photoDataUrl) {
      try {
        localStorage.setItem(`tf_kyc_photo_${activeCustomerId}`, photoDataUrl);
      } catch (e) {
        console.warn('LocalStorage save notice:', e);
      }
    }

    setKycData((prev) => ({
      ...prev,
      kyc_status: 'COMPLETED',
      kyc_step: 'VERIFIED',
      kyc_photo: photoDataUrl || prev.kyc_photo || null,
      completed_at: new Date().toISOString()
    }));

    const payload = {
      application_id: applicationData.application_number,
      kyc_reference_id: kycData.kyc_reference_id,
      kyc_status: 'COMPLETED',
      biometric_match: '98.8%',
      geotag_valid: true,
      completed_at: new Date().toISOString()
    };

    await apiService.sendEvent('finance.kyc.completed', payload, applicationData.application_number, '/events/kyc');
    await webhookService.dispatchEvent('finance.kyc.completed', payload, applicationData.application_number);

    triggerWhatsApp('KYC_COMPLETED', {}, 6);

    // Update Master Form on Synergytop (PUT)
    await notifyStepProgress(5, 'KYC VERIFIED', {
      'kyc-reference-id': kycData.kyc_reference_id || activeKycRef,
      'kyc-mode': photoDataUrl ? 'PHOTO_SELFIE' : 'VIDEO_KYC',
      'kyc-photo-url': photoDataUrl ? 'LOCAL_STORAGE_STORED' : '',
      'kyc-status': 'COMPLETED',
      'biometric-match-percentage': '99.2%',
      'kyc-completed-at': new Date().toISOString()
    });

    setCurrentStep(6);
  };

  // Step 6: Credit Assessment (Updates Master Form via PUT)
  const runCreditAssessment = async () => {
    setCreditData((prev) => ({ ...prev, credit_status: 'APPROVED' }));
    const payload = {
      application_id: applicationData.application_number,
      credit_status: 'APPROVED',
      cibil_score: 795,
      risk_tier: 'TIER_1_SUPER_PRIME',
      max_approved_limit: 6500000,
      foir_ratio: '28%'
    };

    await apiService.sendEvent('finance.credit.approved', payload, applicationData.application_number, '/events/credit');
    await webhookService.dispatchEvent('finance.credit.approved', payload, applicationData.application_number);

    // Update Master Form on Synergytop (PUT)
    await notifyStepProgress(6, 'CREDIT APPROVED', {
      'credit-assessment-id': `ASM-${Date.now()}`,
      'cibil-score': '795',
      'risk-tier': 'TIER_1_SUPER_PRIME',
      'max-approved-limit': '6500000',
      'credit-status': 'APPROVED',
      'credit-approved-at': new Date().toISOString()
    });

    setCurrentStep(7);
  };

  // Step 7: Sanction Acceptance (Updates Master Form via PUT)
  const issueSanction = async () => {
    const payload = {
      application_id: applicationData.application_number,
      decision_status: 'APPROVED',
      sanctioned_amount: sanctionData.sanctioned_amount,
      tenure_months: sanctionData.tenure_months,
      emi_amount: sanctionData.emi_amount,
      sanction_valid_until: sanctionData.sanction_valid_until
    };

    await apiService.sendEvent('finance.decision', payload, applicationData.application_number, '/events/decision');
    await webhookService.dispatchEvent('finance.decision', payload, applicationData.application_number);

    triggerWhatsApp('LOAN_APPROVED', {}, 7);
  };

  const acceptSanction = async () => {
    setSanctionData((prev) => ({ ...prev, is_accepted: true }));
    const payload = {
      application_id: applicationData.application_number,
      sanction_accepted: true,
      accepted_amount: sanctionData.sanctioned_amount,
      accepted_at: new Date().toISOString()
    };

    await webhookService.dispatchEvent('finance.sanction.accepted', payload, applicationData.application_number);

    triggerWhatsApp('AGREEMENT_ESIGN', {}, 8);

    // Update Master Form on Synergytop (PUT)
    await notifyStepProgress(7, 'Sanction Accepted', {
      'sanction-reference-id': sanctionData.sanction_letter_reference || activeSanctionRef,
      'sanctioned-amount': String(sanctionData.sanctioned_amount),
      'approved-tenure-months': String(sanctionData.tenure_months),
      'approved-interest-rate': String(quoteData.interest_rate),
      'approved-emi-amount': String(sanctionData.emi_amount),
      'sanction-status': 'ACCEPTED',
      'sanction-accepted-at': new Date().toISOString()
    });

    setCurrentStep(8);
  };

  // Step 8: e-Mandate & Agreement Signing (Updates Master Form via PUT)
  const completeESign = async () => {
    setAgreementData((prev) => ({
      ...prev,
      agreement_status: 'SIGNED',
      esign_status: 'VERIFIED',
      signed_at: new Date().toISOString()
    }));

    const payload = {
      application_id: applicationData.application_number,
      agreement_id: agreementData.agreement_id,
      agreement_status: 'SIGNED',
      mandate_id: mandateData.mandate_id,
      bank_account: applicationData.bank_account_number,
      ifsc: applicationData.bank_ifsc,
      signed_at: new Date().toISOString()
    };

    await apiService.sendEvent('finance.agreement.signed', payload, applicationData.application_number, '/events/agreement');
    await webhookService.dispatchEvent('finance.agreement.signed', payload, applicationData.application_number);

    triggerWhatsApp('DOWNPAYMENT_PENDING', {}, 9);

    // Update Master Form on Synergytop (PUT)
    await notifyStepProgress(8, 'Agreement & Mandate Active', {
      'agreement-id': agreementData.agreement_id || activeAgreementId,
      'mandate-id': mandateData.mandate_id || `MANDATE-${Date.now().toString().slice(-6)}`,
      'mandate-status': 'ACTIVE',
      'esign-status': 'COMPLETED',
      'esign-url': 'https://digio.in/esign-completed',
      'agreement-signed-at': new Date().toISOString()
    });

    setCurrentStep(9);
  };

  // Step 9: Down Payment (Updates Master Form via PUT)
  const completeDownPayment = async () => {
    const txId = `TXN-TF-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    setDownpaymentData((prev) => ({
      ...prev,
      payment_status: 'SUCCESS',
      paid_at: new Date().toISOString(),
      transaction_id: txId
    }));

    const payload = {
      application_id: applicationData.application_number,
      payment_reference: downpaymentData.payment_reference,
      amount_paid: downpaymentData.amount_due,
      payment_status: 'SUCCESS',
      gateway_reference: txId,
      paid_at: new Date().toISOString()
    };

    await apiService.sendEvent('finance.downpayment.completed', payload, applicationData.application_number, '/events/downpayment');
    await webhookService.dispatchEvent('finance.downpayment.completed', payload, applicationData.application_number);

    // Update Master Form on Synergytop (PUT)
    await notifyStepProgress(9, 'Down Payment Received', {
      'downpayment-reference-id': downpaymentData.payment_reference,
      'downpayment-amount': String(downpaymentData.amount_due),
      'downpayment-status': 'SUCCESS',
      'downpayment-txn-id': txId,
      'downpayment-paid-at': new Date().toISOString()
    });

    setCurrentStep(10);
  };

  // Step 10: Disbursement & Delivery Order (Updates Master Form via PUT)
  const executeDisbursement = async () => {
    const today = new Date().toISOString().split('T')[0];
    setDisbursementData((prev) => ({
      ...prev,
      disbursement_status: 'COMPLETED',
      disbursement_date: today,
      loan_activation_status: 'ACTIVE'
    }));

    const payload = {
      application_id: applicationData.application_number,
      loan_account_reference: disbursementData.loan_account_reference,
      delivery_order_number: disbursementData.delivery_order_number,
      disbursement_status: 'COMPLETED',
      disbursed_amount: disbursementData.disbursed_amount,
      beneficiary_dealer: disbursementData.beneficiary_dealer,
      disbursement_date: today,
      vin_allotted: disbursementData.vin_chassis_allotted
    };

    await apiService.sendEvent('finance.disbursement.completed', payload, applicationData.application_number, '/events/disbursement');
    await webhookService.dispatchEvent('finance.disbursement.completed', payload, applicationData.application_number);

    triggerWhatsApp('DISBURSEMENT_COMPLETED', {}, 11);

    // Final Update to Master Form on Synergytop (PUT)
    await notifyStepProgress(10, 'Disbursed & DO Issued', {
      'loan-account-number': disbursementData.loan_account_reference || activeLoanAccountRef,
      'delivery-order-number': disbursementData.delivery_order_number || `DO-TF-${Date.now().toString().slice(-5)}`,
      'disbursement-amount': String(disbursementData.disbursed_amount),
      'disbursement-status': 'COMPLETED',
      'payment-type': 'RTGS',
      'disbursement-ref-id': `PAY-${Date.now().toString().slice(-6)}`,
      'beneficiary-dealer': disbursementData.beneficiary_dealer,
      'vin-chassis-number': disbursementData.vin_chassis_allotted,
      'disbursed-at': new Date().toISOString(),
      'loan-activation-status': 'ACTIVE'
    });

    setCurrentStep(11);
  };

  // Step 11: LMS EMI Repayment
  const payEMI = async (installmentNum) => {
    const updatedSchedule = lmsData.schedule.map((item) => {
      if (item.installment === installmentNum) {
        return { ...item, status: 'PAID' };
      }
      return item;
    });

    setLmsData((prev) => ({
      ...prev,
      installments_paid: prev.installments_paid + 1,
      outstanding_principal: prev.outstanding_principal - 81170,
      schedule: updatedSchedule
    }));

    const payload = {
      loan_account_reference: disbursementData.loan_account_reference,
      installment_number: installmentNum,
      emi_amount: sanctionData.emi_amount,
      payment_status: 'SUCCESS',
      payment_date: new Date().toISOString(),
      payment_mode: 'UPI_AUTOPAY'
    };

    // Synergytop EMI & Collection API
    try {
      await synergyApiService.submitEMICollection({
        'phone-number': leadData.mobile || '9876543210',
        'created-at': new Date().toISOString(),
        'last-machadalo-comment-comment': `EMI #${installmentNum} paid via UPI AutoPay`,
        'audio-summary': 'sample',
        'aichat': 'sample',
        'loan-account-reference': disbursementData.loan_account_reference,
        'installment-number': String(installmentNum),
        'due-date': '2026-12-05',
        'emi-amount': String(sanctionData.emi_amount),
        'payment-status': 'PAID',
        'paid-amount': String(sanctionData.emi_amount),
        'paid-at': new Date().toISOString(),
        'payment-reference-id': `UPI-${Date.now().toString().slice(-6)}`,
        'overdue-days': '0',
        'overdue-amount': '0',
        'ptp-date': 'N/A',
        'ptp-status': 'CLOSED'
      });
    } catch (e) {
      console.warn('Synergytop EMI Collection notice:', e);
    }

    await apiService.sendEvent('finance.emi.paid', payload, disbursementData.loan_account_reference, '/events/emi');
    await webhookService.dispatchEvent('finance.emi.paid', payload, disbursementData.loan_account_reference);

    await notifyStepProgress(11, 'EMI Repayment & LMS');
  };

  const closeLoanAndGenerateNOC = async () => {
    setLmsData((prev) => ({
      ...prev,
      outstanding_principal: 0,
      noc_status: 'AVAILABLE',
      schedule: prev.schedule.map((s) => ({ ...s, status: 'PAID' }))
    }));

    const payload = {
      loan_account_reference: disbursementData.loan_account_reference,
      closure_status: 'CLOSED',
      closure_date: new Date().toISOString().split('T')[0],
      noc_reference: 'NOC-TF-2026-901',
      hypothecation_removed: true
    };

    // Synergytop Loan Closure & NOC API
    try {
      await synergyApiService.submitLoanClosure({
        'phone-number': leadData.mobile || '9876543210',
        'created-at': new Date().toISOString(),
        'last-machadalo-comment-comment': `Loan closed and NOC issued for ${disbursementData.loan_account_reference}`,
        'audio-summary': 'sample',
        'aichat': 'sample',
        'loan-account-reference': disbursementData.loan_account_reference,
        'closure-type': 'FORECLOSURE',
        'closure-request-id': 'REQ-CLOSE-001',
        'foreclosure-quote-amount': '0',
        'quote-valid-until': '2026-12-30',
        'closure-status': 'CLOSED',
        'closed-at': new Date().toISOString(),
        'noc-status': 'AVAILABLE',
        'noc-reference': 'NOC-TF-2026-901',
        'noc-url': 'https://testfinance.com/noc-download.pdf'
      });
    } catch (e) {
      console.warn('Synergytop Loan Closure notice:', e);
    }

    await webhookService.dispatchEvent('finance.loan.closed', payload, disbursementData.loan_account_reference);
    triggerWhatsApp('LOAN_CLOSED_NOC', {}, 11);
  };

  const handleWhatsAppReply = (text) => {
    const replyMsg = {
      id: `reply_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sender: `${leadData.first_name} ${leadData.last_name}`,
      template_name: null,
      text: text,
      status: 'SENT',
      isCustomer: true
    };

    setWhatsappMessages((prev) => [replyMsg, ...prev]);
  };

  return (
    <FinanceContext.Provider
      value={{
        currentStep,
        setCurrentStep,
        STEP_STATUS_MAP,
        currentLeadStatus: STEP_STATUS_MAP[currentStep] || 'Enquiry Received',
        selectedVehicle,
        setSelectedVehicle,
        financeProduct,
        setFinanceProduct,
        leadData,
        setLeadData,
        quoteData,
        setQuoteData,
        applicationData,
        setApplicationData,
        documents,
        setDocuments,
        kycData,
        setKycData,
        creditData,
        setCreditData,
        sanctionData,
        setSanctionData,
        mandateData,
        setMandateData,
        agreementData,
        setAgreementData,
        downpaymentData,
        setDownpaymentData,
        disbursementData,
        setDisbursementData,
        lmsData,
        setLmsData,
        whatsappMessages,
        apiLogs,
        apiConfig,
        activeRole,
        setActiveRole,
        activeCustomerId,
        synergyApiService,
        leadApiResult,
        leadRecordId,
        setLeadRecordId,
        notifyStepProgress,
        evaluateStepRequirements,
        updateLeadOnMachadalo,
        fetchLeadRecords: leadApiService.fetchLeadRecords.bind(leadApiService),
        getLeadRecord: leadApiService.getLeadRecord.bind(leadApiService),
        triggerWhatsApp,
        submitLead,
        requestEligibility,
        submitApplication,
        updateDocumentStatus,
        updateDocumentFile,
        initiateKYC,
        completeKYC,
        runCreditAssessment,
        issueSanction,
        acceptSanction,
        completeESign,
        completeDownPayment,
        executeDisbursement,
        payEMI,
        closeLoanAndGenerateNOC,
        handleWhatsAppReply
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}
