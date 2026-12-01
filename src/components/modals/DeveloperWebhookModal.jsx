import React, { useState, useEffect } from 'react';
import { webhookService } from '../../services/webhookService';
import { leadApiService } from '../../services/leadApiService';
import { useFinance } from '../../context/FinanceContext';
import { DEALERS } from '../../data/constants';
import { 
  X, 
  Settings, 
  Send, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Check, 
  Trash2, 
  Play, 
  Globe, 
  Key, 
  ShieldCheck,
  Code2,
  Sparkles,
  RefreshCw,
  ArrowRight
} from 'lucide-react';

export default function DeveloperWebhookModal({ isOpen, onClose }) {
  const { 
    currentStep, 
    setCurrentStep, 
    selectedVehicle, 
    leadData, 
    sanctionData, 
    setSanctionData, 
    completeKYC, 
    completeDownPayment, 
    executeDisbursement 
  } = useFinance();

  const [activeTab, setActiveTab] = useState('machadalo_lead'); // 'machadalo_lead' | 'outbound' | 'inbound' | 'logs'
  const [config, setConfig] = useState(webhookService.config);
  const [logs, setLogs] = useState(webhookService.logs);

  // Machadalo Lead API State
  const [machadaloMode, setMachadaloMode] = useState('create'); // 'create' (POST) | 'update' (PUT) | 'get_list' (GET) | 'get_detail' (GET)
  const [leadApiKey, setLeadApiKey] = useState(leadApiService.getApiKey());
  const [leadApiSending, setLeadApiSending] = useState(false);
  const [leadApiResult, setLeadApiResult] = useState(null);

  // PUT Lead Update State - Fully Editable (No hardcoded JSON)
  const [putLeadId, setPutLeadId] = useState(leadApiService.getLastLeadId());
  const [putEditorTab, setPutEditorTab] = useState('form'); // 'form' | 'json'
  const [putLoadingLead, setPutLoadingLead] = useState(false);
  const [putLeadNotice, setPutLeadNotice] = useState(null);

  const initialPutFields = {
    'phone-number': leadData?.mobile || '9068544561',
    'created-at': new Date().toISOString(),
    'last-machadalo-comment-comment': 'Updated customer lead profile with latest preferences',
    'audio-summary': 'N/A - Direct Web Portal Submission',
    'aichat': 'Customer verified loan requirements and timeline.',
    'external-lead-id': leadData?.external_lead_id || `LEAD-${Date.now()}`,
    'customer-id': leadData?.external_customer_id || 'CUST-1001',
    'dealer-code': leadData?.dealer_code || 'DLR-001',
    'dealer-name': 'Authorized Dealership - Chanakyapuri',
    'vehicle-class': selectedVehicle?.vehicle_class || 'Executive Sedan',
    'model': selectedVehicle?.model || 'Test Sedan 200',
    'variant': selectedVehicle?.variant || 'Test Sedan 200 Executive Line',
    'fuel-type': selectedVehicle?.fuel_type || 'Mild-Hybrid Petrol',
    'transmission': selectedVehicle?.transmission || 'Automatic 9-Speed',
    'ex-showroom-price': String(selectedVehicle?.ex_showroom_price || '6185000'),
    'city': leadData?.city || 'Delhi',
    'pincode': leadData?.pincode || '201309',
    'lead-source': 'WEBSITE',
    'enquiry-datetime': new Date().toISOString(),
    'finance-required': 'YES',
    'preferred-contact-time': 'Immediate / Morning 10 AM - 1 PM'
  };

  const [putFields, setPutFields] = useState(initialPutFields);
  const [putJsonText, setPutJsonText] = useState(JSON.stringify(initialPutFields, null, 2));
  const [putJsonError, setPutJsonError] = useState(null);
  const [putSending, setPutSending] = useState(false);
  const [putResult, setPutResult] = useState(null);

  // GET List State (?page=1&page_size=20)
  const [listPage, setListPage] = useState(1);
  const [listPageSize, setListPageSize] = useState(20);
  const [listLoading, setListLoading] = useState(false);
  const [listResult, setListResult] = useState(null);

  // GET Single Lead Detail State ({lead_id})
  const [detailLeadId, setDetailLeadId] = useState(leadApiService.getLastLeadId());
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailResult, setDetailResult] = useState(null);

  const [testSending, setTestSending] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  // Inbound Editor State
  const [inboundPreset, setInboundPreset] = useState('sanction_approval');
  const [inboundJson, setInboundJson] = useState(
    JSON.stringify(
      {
        event_name: 'finance.sanction.issued',
        application_id: 'APP-2026-000123',
        decision_status: 'APPROVED',
        sanctioned_amount: 6000000,
        interest_rate: 8.25,
        tenure_months: 60,
        monthly_emi: 122420,
        sanction_expiry: '2026-12-30'
      },
      null,
      2
    )
  );
  const [inboundNotice, setInboundNotice] = useState(null);

  useEffect(() => {
    const unsub = webhookService.subscribe(({ config, logs }) => {
      setConfig(config);
      setLogs(logs);
    });
    return unsub;
  }, []);

  if (!isOpen) return null;

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSaveApiKey = () => {
    leadApiService.setApiKey(leadApiKey);
    setLeadApiResult({ success: true, message: 'API Key saved successfully! Step 1 submissions will use this key.' });
    setTimeout(() => setLeadApiResult(null), 3000);
  };

  const handleTestMachadaloLead = async () => {
    setLeadApiSending(true);
    setLeadApiResult(null);

    const dealer = DEALERS.find((d) => d.code === leadData.dealer_code) || DEALERS[0];
    const res = await leadApiService.submitLeadRecord(leadData, selectedVehicle, dealer);
    setLeadApiSending(false);

    if (res.success) {
      setLeadApiResult({
        success: true,
        message: `HTTP ${res.httpCode}: Lead created successfully on Machadalo API!`,
        data: res.data
      });
    } else {
      setLeadApiResult({
        success: false,
        message: `HTTP ${res.httpCode || 0}: ${res.error || 'Check that X-API-Key is authorized for this endpoint.'}`,
        data: res.data
      });
    }
  };

  // Load Live Data from Machadalo for PUT
  const handleLoadLeadForPut = async (targetId) => {
    const idToLoad = String(targetId || putLeadId || leadApiService.getLastLeadId()).trim();
    if (!idToLoad) return;
    setPutLoadingLead(true);
    setPutLeadNotice(null);
    const res = await leadApiService.getLeadRecord(idToLoad);
    setPutLoadingLead(false);

    if (res.success && res.data && typeof res.data === 'object') {
      const merged = { ...initialPutFields, ...res.data };
      setPutFields(merged);
      setPutJsonText(JSON.stringify(merged, null, 2));
      setPutJsonError(null);
      setPutLeadNotice({ success: true, message: `Loaded live data for ${idToLoad} from Machadalo!` });
      setTimeout(() => setPutLeadNotice(null), 3500);
    } else {
      setPutLeadNotice({ success: false, message: `Could not load ${idToLoad} from devapi (HTTP ${res.httpCode || 0})` });
      setTimeout(() => setPutLeadNotice(null), 4000);
    }
  };

  const updatePutField = (key, val) => {
    const updated = { ...putFields, [key]: val };
    setPutFields(updated);
    setPutJsonText(JSON.stringify(updated, null, 2));
    setPutJsonError(null);
  };

  const handlePutJsonChange = (text) => {
    setPutJsonText(text);
    try {
      const parsed = JSON.parse(text);
      setPutFields(parsed);
      setPutJsonError(null);
    } catch (e) {
      setPutJsonError(e.message);
    }
  };

  const handleTestMachadaloPut = async () => {
    setPutSending(true);
    setPutResult(null);

    let payloadToSend = putFields;
    if (putEditorTab === 'json') {
      try {
        payloadToSend = JSON.parse(putJsonText);
      } catch (e) {
        setPutSending(false);
        setPutResult({ success: false, message: `Invalid JSON Syntax: ${e.message}` });
        return;
      }
    }

    const cleanId = String(putLeadId || leadApiService.getLastLeadId()).trim();
    const res = await leadApiService.updateLeadRecord(cleanId, payloadToSend);
    setPutSending(false);

    if (res.success) {
      setPutResult({
        success: true,
        message: `HTTP ${res.httpCode}: Lead ${cleanId} updated successfully on Machadalo API!`,
        data: res.data
      });
    } else {
      setPutResult({
        success: false,
        message: `HTTP ${res.httpCode || 0}: ${res.data?.error?.message || res.data?.message || res.data?.detail || res.error || 'Update request failed.'}`,
        data: res.data
      });
    }
  };

  const sampleLeadPayload = leadApiService.formatPayload(
    leadData,
    selectedVehicle,
    DEALERS.find((d) => d.code === leadData.dealer_code) || DEALERS[0]
  );
  const sampleCurl = leadApiService.generateCurl(leadApiService.getApiUrl(), leadApiKey, sampleLeadPayload, 'POST');

  const activePutPayload = putEditorTab === 'json'
    ? (() => { try { return JSON.parse(putJsonText); } catch { return putFields; } })()
    : putFields;
  const samplePutUrl = `${leadApiService.getApiUrl()}${putLeadId || '{lead_id}'}/`;
  const samplePutCurl = leadApiService.generateCurl(samplePutUrl, leadApiKey, activePutPayload, 'PUT');

  // GET List Handler
  const handleFetchLeadRecords = async () => {
    setListLoading(true);
    setListResult(null);
    const res = await leadApiService.fetchLeadRecords(listPage, listPageSize);
    setListLoading(false);
    setListResult(res);
  };

  const sampleGetListUrl = `${leadApiService.getApiUrl()}?page=${listPage}&page_size=${listPageSize}`;
  const sampleGetListCurl = leadApiService.generateGetCurl(sampleGetListUrl, leadApiKey);

  // GET Single Lead Detail Handler
  const handleFetchSingleLead = async () => {
    setDetailLoading(true);
    setDetailResult(null);
    const cleanId = String(detailLeadId || leadApiService.getLastLeadId()).trim();
    const res = await leadApiService.getLeadRecord(cleanId);
    setDetailLoading(false);
    setDetailResult(res);
  };

  const sampleGetDetailUrl = `${leadApiService.getApiUrl()}${detailLeadId || '{lead_id}'}/`;
  const sampleGetDetailCurl = leadApiService.generateGetCurl(sampleGetDetailUrl, leadApiKey);

  const handleSaveOutbound = (e) => {
    e.preventDefault();
    webhookService.saveConfig(config);
    setTestResult({ success: true, message: 'Outbound settings saved successfully!' });
    setTimeout(() => setTestResult(null), 2500);
  };

  const toggleEvent = (eventName) => {
    const current = config.subscribedEvents || [];
    const updated = current.includes(eventName)
      ? current.filter((e) => e !== eventName)
      : [...current, eventName];
    setConfig({ ...config, subscribedEvents: updated });
  };

  const handleSendTestPing = async () => {
    setTestSending(true);
    setTestResult(null);

    const testPayload = {
      __forceTest: true,
      event_type: 'TEST_WEBHOOK_PING',
      ping_id: `ping_${Date.now()}`,
      message: 'Hello from Test Finance! Webhook connection verified successfully.'
    };

    const res = await webhookService.dispatchEvent('platform.test.ping', testPayload, 'APP-2026-000123');
    setTestSending(false);

    if (res.success) {
      setTestResult({
        success: true,
        message: `HTTP ${res.status}: Delivered successfully (${res.latencyMs}ms)!`
      });
    } else {
      setTestResult({
        success: false,
        message: `Delivery failed (${res.error || 'HTTP ' + res.status}).`
      });
    }
  };

  const handleSelectPreset = (presetKey) => {
    setInboundPreset(presetKey);
    let sample = {};

    if (presetKey === 'sanction_approval') {
      sample = {
        event_name: 'finance.sanction.issued',
        application_id: 'APP-2026-000123',
        decision_status: 'APPROVED',
        sanctioned_amount: 6000000,
        interest_rate: 8.25,
        tenure_months: 60,
        monthly_emi: 122420
      };
    } else if (presetKey === 'kyc_completed') {
      sample = {
        event_name: 'finance.kyc.status',
        application_id: 'APP-2026-000123',
        kyc_status: 'COMPLETED',
        biometric_score: '99.2%'
      };
    } else if (presetKey === 'downpayment_success') {
      sample = {
        event_name: 'finance.downpayment.status',
        application_id: 'APP-2026-000123',
        payment_status: 'SUCCESS',
        amount_paid: 1590000
      };
    } else if (presetKey === 'loan_disbursed') {
      sample = {
        event_name: 'finance.disbursement.status',
        application_id: 'APP-2026-000123',
        disbursement_status: 'COMPLETED',
        loan_account_number: 'LN-TF-2026-000123'
      };
    }

    setInboundJson(JSON.stringify(sample, null, 2));
    setInboundNotice(null);
  };

  const handleApplyInbound = () => {
    try {
      const parsed = JSON.parse(inboundJson);

      webhookService.processInboundWebhook(parsed, (data) => {
        if (data.decision_status === 'APPROVED' || data.event_name === 'finance.sanction.issued') {
          setSanctionData((prev) => ({
            ...prev,
            decision_status: 'APPROVED',
            sanctioned_amount: data.sanctioned_amount || prev.sanctioned_amount
          }));
          setCurrentStep(7);
        } else if (data.kyc_status === 'COMPLETED') {
          completeKYC();
          setCurrentStep(6);
        } else if (data.payment_status === 'SUCCESS') {
          completeDownPayment();
          setCurrentStep(10);
        } else if (data.disbursement_status === 'COMPLETED') {
          executeDisbursement();
          setCurrentStep(11);
        }
      });

      setInboundNotice({
        success: true,
        message: `Inbound payload applied! Website updated successfully.`
      });
    } catch (err) {
      setInboundNotice({ success: false, message: `Invalid JSON payload: ${err.message}` });
    }
  };

  const availableEvents = [
    { key: 'lead.created', label: '01. Lead & Contact Captured' },
    { key: 'finance.quote.calculated', label: '02. Loan Quote & EMI Calculated' },
    { key: 'finance.application.created', label: '03. Application & Profile Submitted' },
    { key: 'finance.document.status', label: '04. Documents Uploaded / Verified' },
    { key: 'finance.kyc.completed', label: '05. Digital Video KYC Completed' },
    { key: 'finance.credit.approved', label: '06. Credit Underwriting Cleared' },
    { key: 'finance.sanction.accepted', label: '07. Sanction Letter Accepted' },
    { key: 'finance.mandate.registered', label: '08. e-NACH Mandate & Agreement Signed' },
    { key: 'finance.downpayment.completed', label: '09. Down Payment Completed' },
    { key: 'finance.disbursement.completed', label: '10. Loan Disbursed & DO Issued' },
    { key: 'finance.emi.paid', label: '11. EMI Repayment Received' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-[#0b0f19] border border-gray-800 rounded-2xl w-full max-w-5xl h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-gray-800 bg-[#0e1422] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Developer Webhook & Synergytop API Console</h2>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-semibold">
                  Synergytop Cloud
                </span>
              </div>
              <p className="text-xs text-gray-400">
                Connected to <strong className="text-emerald-400">https://testapi.synergytop.com</strong> across 16 Business Services.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 px-5 py-2.5 bg-[#090d16] border-b border-gray-800 text-xs overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('machadalo_lead')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold transition-all shrink-0 ${
              activeTab === 'machadalo_lead'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Machadalo Lead API</span>
          </button>

          <button
            onClick={() => setActiveTab('outbound')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold transition-all shrink-0 ${
              activeTab === 'outbound'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Custom Outbound Webhook</span>
          </button>

          <button
            onClick={() => setActiveTab('inbound')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold transition-all shrink-0 ${
              activeTab === 'inbound'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>Inbound Webhook Listener</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold transition-all shrink-0 ${
              activeTab === 'logs'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Activity Logs ({logs.length})</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-[#090d16]">
          {/* TAB 0: MACHADALO LEAD API */}
          {activeTab === 'machadalo_lead' && (
            <div className="max-w-4xl space-y-6">
              {/* Mode Toggle: POST vs PUT vs GET List vs GET Detail */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-1.5 rounded-xl bg-black/60 border border-gray-800">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMachadaloMode('create')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      machadaloMode === 'create'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span>POST: Create Lead</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMachadaloMode('update')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      machadaloMode === 'update'
                        ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-sm'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                    <span>PUT: Update Lead</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMachadaloMode('get_list')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      machadaloMode === 'get_list'
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40 shadow-sm'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                    <span>GET: Records List</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMachadaloMode('get_detail')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      machadaloMode === 'get_detail'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span>GET: Single Lead</span>
                  </button>
                </div>
                <span className="text-[10px] font-mono text-gray-500 pr-2">
                  Machadalo Public Records API
                </span>
              </div>

              {/* API Key Configuration */}
              <div className="bg-[#0e1422] p-5 rounded-2xl border border-gray-800 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-gray-200 flex items-center gap-1.5">
                    <Key className="w-4 h-4 text-emerald-400" />
                    <span>X-API-Key Header Configuration</span>
                  </label>
                  <span className="text-[10px] text-gray-400">
                    Configured via <code className="text-emerald-300">.env (VITE_MACHADALO_API_KEY)</code> or updated below:
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={leadApiKey}
                    onChange={(e) => setLeadApiKey(e.target.value)}
                    placeholder="Enter your X-API-Key here..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-black border border-gray-700 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleSaveApiKey}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shrink-0 transition-colors"
                  >
                    Save API Key
                  </button>
                </div>
              </div>

              {/* POST MODE: CREATE LEAD */}
              {machadaloMode === 'create' && (
                <>
                  {/* Header Box */}
                  <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/40 via-teal-950/20 to-black border border-emerald-800/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white flex items-center gap-2">
                        <Globe className="w-4 h-4 text-emerald-400" />
                        POST Endpoint: Create Lead Record
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-300 border border-emerald-700">
                        POST • 201 CREATED
                      </span>
                    </div>
                    <p className="text-xs text-gray-300">
                      Whenever a customer submits their vehicle enquiry in Step 1, this exact API payload with 21 data fields is automatically dispatched with your <code className="text-emerald-300">X-API-Key</code>.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <code className="px-3 py-1.5 rounded-lg bg-black text-xs font-mono text-cyan-300 flex-1 border border-gray-800 truncate">
                        https://devapi.machadalo.com/v0/ui/form-api/v1/customer-enquiry-management/customer-enquiry-form/records/
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy('https://devapi.machadalo.com/v0/ui/form-api/v1/customer-enquiry-management/customer-enquiry-form/records/', 'lead_url')}
                        className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 flex items-center gap-1.5"
                      >
                        {copiedKey === 'lead_url' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy URL</span>
                      </button>
                    </div>
                  </div>

                  {/* Exact Payload Preview (All 21 fields requested) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-gray-300">
                      <span className="font-semibold flex items-center gap-1.5">
                        <Code2 className="w-4 h-4 text-cyan-400" />
                        Exact 21-Field JSON Request Payload (POST):
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(sampleCurl, 'curl_lead')}
                          className="text-xs text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1"
                        >
                          {copiedKey === 'curl_lead' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>Copy cURL</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(JSON.stringify(sampleLeadPayload, null, 2), 'json_lead')}
                          className="text-xs text-emerald-400 hover:text-emerald-300 font-mono flex items-center gap-1"
                        >
                          {copiedKey === 'json_lead' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>Copy JSON</span>
                        </button>
                      </div>
                    </div>

                    <pre className="p-4 rounded-xl bg-black border border-gray-800 text-[11px] font-mono text-cyan-300 max-h-56 overflow-y-auto leading-relaxed shadow-inner">
                      {JSON.stringify(sampleLeadPayload, null, 2)}
                    </pre>
                  </div>

                  {/* Live Test Call Feedback */}
                  {leadApiResult && (
                    <div
                      className={`p-4 rounded-xl border text-xs space-y-2 ${
                        leadApiResult.success
                          ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                          : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold">
                        {leadApiResult.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        <span>{leadApiResult.message}</span>
                      </div>
                      {leadApiResult.data && (
                        <pre className="p-2.5 rounded bg-black/60 text-[10px] font-mono text-gray-300 overflow-x-auto">
                          {JSON.stringify(leadApiResult.data, null, 2)}
                        </pre>
                      )}
                    </div>
                  )}

                  {/* Test Action Button */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-800">
                    <span className="text-xs text-gray-400">
                      Test dispatching this record directly from the website to Machadalo API:
                    </span>
                    <button
                      type="button"
                      disabled={leadApiSending}
                      onClick={handleTestMachadaloLead}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-xs shadow-lg transition-all disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{leadApiSending ? 'Dispatching to devapi.machadalo.com...' : 'Test Send Lead Record (POST)'}</span>
                    </button>
                  </div>
                </>
              )}

              {/* PUT MODE: UPDATE LEAD */}
              {machadaloMode === 'update' && (
                <>
                  {/* Header Box */}
                  <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/40 via-blue-950/20 to-black border border-cyan-800/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white flex items-center gap-2">
                        <Globe className="w-4 h-4 text-cyan-400" />
                        PUT Endpoint: Update Existing Lead Record
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-900/60 text-cyan-300 border border-cyan-700">
                        PUT • RECORDS / {'{lead_id}'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300">
                      Updates an existing lead record on Machadalo by providing the <code className="text-cyan-300">{'{lead_id}'}</code> in the URL path.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <code className="px-3 py-1.5 rounded-lg bg-black text-xs font-mono text-cyan-300 flex-1 border border-gray-800 truncate">
                        {samplePutUrl}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(samplePutUrl, 'put_url')}
                        className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 flex items-center gap-1.5"
                      >
                        {copiedKey === 'put_url' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy URL</span>
                      </button>
                    </div>
                  </div>

                  {/* Target Lead ID & Live Data Loader */}
                  <div className="bg-[#0e1422] p-5 rounded-2xl border border-gray-800 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-200 flex items-center gap-1.5">
                          <span>Target Lead ID ({'{lead_id}'}) to Update:</span>
                        </label>
                        <span className="text-[10px] text-gray-400 block">
                          Enter target lead ID or fetch its current data from Machadalo:
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={putLoadingLead || !putLeadId}
                        onClick={() => handleLoadLeadForPut(putLeadId)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-700/80 text-purple-300 font-semibold text-xs shadow-sm transition-all disabled:opacity-50 self-start sm:self-auto"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${putLoadingLead ? 'animate-spin' : ''}`} />
                        <span>{putLoadingLead ? 'Loading from Machadalo...' : 'Load Live Data from devapi'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={putLeadId}
                        onChange={(e) => setPutLeadId(e.target.value)}
                        placeholder="e.g. MBFMAR4119_21"
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-black border border-gray-700 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    {putLeadNotice && (
                      <div
                        className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                          putLeadNotice.success
                            ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-800'
                            : 'bg-amber-950/50 text-amber-300 border border-amber-800'
                        }`}
                      >
                        {putLeadNotice.success ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        <span>{putLeadNotice.message}</span>
                      </div>
                    )}
                  </div>

                  {/* Editor Mode Tabs: Interactive Form vs Raw JSON */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPutEditorTab('form')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            putEditorTab === 'form'
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                              : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          Interactive Form Fields
                        </button>
                        <button
                          type="button"
                          onClick={() => setPutEditorTab('json')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            putEditorTab === 'json'
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                              : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          Raw JSON Code Editor
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(samplePutCurl, 'curl_put')}
                          className="text-xs text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1"
                        >
                          {copiedKey === 'curl_put' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>Copy PUT cURL</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(JSON.stringify(activePutPayload, null, 2), 'json_put')}
                          className="text-xs text-emerald-400 hover:text-emerald-300 font-mono flex items-center gap-1"
                        >
                          {copiedKey === 'json_put' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>Copy JSON</span>
                        </button>
                      </div>
                    </div>

                    {/* 1. INTERACTIVE FORM VIEW */}
                    {putEditorTab === 'form' && (
                      <div className="bg-[#0e1422] p-5 rounded-2xl border border-gray-800 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                          {/* Phone Number */}
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-gray-400">Phone Number (10 digits)</label>
                            <input
                              type="text"
                              value={putFields['phone-number'] || ''}
                              onChange={(e) => updatePutField('phone-number', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
                            />
                          </div>

                          {/* Vehicle Model */}
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-gray-400">Model Name</label>
                            <input
                              type="text"
                              value={putFields['model'] || ''}
                              onChange={(e) => updatePutField('model', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:border-cyan-500 text-xs"
                            />
                          </div>

                          {/* Variant */}
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-gray-400">Variant</label>
                            <input
                              type="text"
                              value={putFields['variant'] || ''}
                              onChange={(e) => updatePutField('variant', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:border-cyan-500 text-xs"
                            />
                          </div>

                          {/* Ex-Showroom Price */}
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-gray-400">Ex-Showroom Price (₹)</label>
                            <input
                              type="text"
                              value={putFields['ex-showroom-price'] || ''}
                              onChange={(e) => updatePutField('ex-showroom-price', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
                            />
                          </div>

                          {/* City */}
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-gray-400">City</label>
                            <input
                              type="text"
                              value={putFields['city'] || ''}
                              onChange={(e) => updatePutField('city', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:border-cyan-500 text-xs"
                            />
                          </div>

                          {/* Pincode */}
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-gray-400">Pincode</label>
                            <input
                              type="text"
                              value={putFields['pincode'] || ''}
                              onChange={(e) => updatePutField('pincode', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
                            />
                          </div>

                          {/* Finance Required */}
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-gray-400">Finance Required</label>
                            <select
                              value={putFields['finance-required'] || 'YES'}
                              onChange={(e) => updatePutField('finance-required', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:border-cyan-500 text-xs"
                            >
                              <option value="YES">YES</option>
                              <option value="NO">NO</option>
                            </select>
                          </div>

                          {/* Fuel Type */}
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-gray-400">Fuel Type</label>
                            <input
                              type="text"
                              value={putFields['fuel-type'] || ''}
                              onChange={(e) => updatePutField('fuel-type', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:border-cyan-500 text-xs"
                            />
                          </div>

                          {/* Transmission */}
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-gray-400">Transmission</label>
                            <input
                              type="text"
                              value={putFields['transmission'] || ''}
                              onChange={(e) => updatePutField('transmission', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:border-cyan-500 text-xs"
                            />
                          </div>

                          {/* Last Comment / Stage */}
                          <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                            <label className="text-[11px] font-medium text-cyan-300">
                              Last Machadalo Comment (Stage / Status Update)
                            </label>
                            <input
                              type="text"
                              value={putFields['last-machadalo-comment-comment'] || ''}
                              onChange={(e) => updatePutField('last-machadalo-comment-comment', e.target.value)}
                              placeholder="e.g. Stage: Loan Sanction Approved - ₹60,00,000"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-cyan-800/80 text-white focus:outline-none focus:border-cyan-400 text-xs"
                            />
                          </div>

                          {/* AI Chat / Notes */}
                          <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                            <label className="text-[11px] font-medium text-gray-400">AI Chat / Customer Summary</label>
                            <input
                              type="text"
                              value={putFields['aichat'] || ''}
                              onChange={(e) => updatePutField('aichat', e.target.value)}
                              placeholder="e.g. Customer selected 60 months tenure at 8.25%"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:border-cyan-500 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 2. RAW JSON EDITOR VIEW */}
                    {putEditorTab === 'json' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400">Directly edit or paste any customized 21-field JSON:</span>
                          {putJsonError ? (
                            <span className="text-red-400 font-mono text-[11px]">⚠️ Syntax Error: {putJsonError}</span>
                          ) : (
                            <span className="text-emerald-400 font-mono text-[11px]">✓ Valid JSON Syntax</span>
                          )}
                        </div>

                        <textarea
                          rows={14}
                          value={putJsonText}
                          onChange={(e) => handlePutJsonChange(e.target.value)}
                          className="w-full p-4 rounded-xl bg-black border border-gray-800 text-[11px] font-mono text-cyan-300 focus:outline-none focus:border-cyan-500 leading-relaxed shadow-inner"
                        />
                      </div>
                    )}
                  </div>

                  {/* Live PUT Test Feedback */}
                  {putResult && (
                    <div
                      className={`p-4 rounded-xl border text-xs space-y-2 ${
                        putResult.success
                          ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-300'
                          : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold">
                        {putResult.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        <span>{putResult.message}</span>
                      </div>
                      {putResult.data && (
                        <pre className="p-2.5 rounded bg-black/60 text-[10px] font-mono text-gray-300 overflow-x-auto">
                          {JSON.stringify(putResult.data, null, 2)}
                        </pre>
                      )}
                    </div>
                  )}

                  {/* PUT Test Action Button */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-800">
                    <span className="text-xs text-gray-400">
                      Dispatches the above customized JSON payload to Machadalo PUT endpoint:
                    </span>
                    <button
                      type="button"
                      disabled={putSending || Boolean(putJsonError)}
                      onClick={handleTestMachadaloPut}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-bold text-xs shadow-lg transition-all disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{putSending ? 'Sending PUT update...' : `Send PUT Update (${putLeadId || '{lead_id}'})`}</span>
                    </button>
                  </div>
                </>
              )}

              {/* GET LIST MODE: FETCH LEADS LIST */}
              {machadaloMode === 'get_list' && (
                <>
                  {/* Header Box */}
                  <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/40 via-indigo-950/20 to-black border border-purple-800/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white flex items-center gap-2">
                        <Globe className="w-4 h-4 text-purple-400" />
                        GET Endpoint: Fetch Lead Records List
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-900/60 text-purple-300 border border-purple-700">
                        GET • ?page=1&page_size=20
                      </span>
                    </div>
                    <p className="text-xs text-gray-300">
                      Retrieves paginated customer enquiry form submissions directly from Machadalo devapi.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <code className="px-3 py-1.5 rounded-lg bg-black text-xs font-mono text-purple-300 flex-1 border border-gray-800 truncate">
                        {sampleGetListUrl}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(sampleGetListUrl, 'get_list_url')}
                        className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 flex items-center gap-1.5"
                      >
                        {copiedKey === 'get_list_url' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy URL</span>
                      </button>
                    </div>
                  </div>

                  {/* Pagination Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0e1422] p-4 rounded-2xl border border-gray-800">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-gray-300 font-medium">Page:</label>
                        <input
                          type="number"
                          min={1}
                          value={listPage}
                          onChange={(e) => setListPage(Number(e.target.value) || 1)}
                          className="w-16 px-2.5 py-1.5 rounded-lg bg-black border border-gray-700 text-xs text-white text-center focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-gray-300 font-medium">Page Size:</label>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={listPageSize}
                          onChange={(e) => setListPageSize(Number(e.target.value) || 20)}
                          className="w-20 px-2.5 py-1.5 rounded-lg bg-black border border-gray-700 text-xs text-white text-center focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(sampleGetListCurl, 'curl_get_list')}
                        className="px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs text-cyan-300 font-mono flex items-center gap-1.5"
                      >
                        {copiedKey === 'curl_get_list' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy cURL</span>
                      </button>
                      <button
                        type="button"
                        disabled={listLoading}
                        onClick={handleFetchLeadRecords}
                        className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white font-bold text-xs shadow-lg transition-all disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${listLoading ? 'animate-spin' : ''}`} />
                        <span>{listLoading ? 'Fetching records...' : 'Fetch Lead Records'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Results List */}
                  {listResult && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span>
                          HTTP {listResult.httpCode} • {listResult.records?.length || 0} Records Found on Machadalo
                        </span>
                        {listResult.records?.length > 0 && (
                          <span className="text-emerald-400 font-semibold">Active Leads Loaded</span>
                        )}
                      </div>

                      {listResult.records?.length === 0 ? (
                        <div className="p-8 text-center text-xs text-gray-500 bg-black/40 rounded-xl border border-gray-800">
                          No records returned for page {listPage}.
                        </div>
                      ) : (
                        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                          {listResult.records?.map((rec, idx) => (
                            <div
                              key={rec.lead_id || idx}
                              className="p-3.5 rounded-xl bg-[#0e1422] border border-gray-800 hover:border-purple-500/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-purple-300 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-800/60">
                                    {rec.lead_id}
                                  </span>
                                  <span className="text-white font-semibold">
                                    {rec.variant || rec.model || 'Vehicle'}
                                  </span>
                                  <span className="text-gray-400 text-[11px]">• 📞 {rec['phone-number']}</span>
                                </div>
                                <p className="text-gray-400 text-[11px] line-clamp-1">
                                  💬 {rec['last-machadalo-comment-comment'] || 'No comment'}
                                </p>
                                <span className="text-[10px] text-gray-500 font-mono">
                                  Created: {rec['created-at']} • City: {rec.city}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDetailLeadId(rec.lead_id);
                                    setMachadaloMode('get_detail');
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-[11px] font-medium transition-colors"
                                >
                                  Inspect Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPutLeadId(rec.lead_id);
                                    handleLoadLeadForPut(rec.lead_id);
                                    setMachadaloMode('update');
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-800 text-[11px] font-medium transition-colors"
                                >
                                  Update (PUT)
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* GET SINGLE LEAD DETAIL MODE */}
              {machadaloMode === 'get_detail' && (
                <>
                  {/* Header Box */}
                  <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/40 via-orange-950/20 to-black border border-amber-800/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white flex items-center gap-2">
                        <Globe className="w-4 h-4 text-amber-400" />
                        GET Endpoint: Single Lead Record Detail
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-900/60 text-amber-300 border border-amber-700">
                        GET • RECORDS / {'{lead_id}'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300">
                      Fetches complete 21-field data of a specific lead using its unique <code className="text-amber-300">{'{lead_id}'}</code>.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <code className="px-3 py-1.5 rounded-lg bg-black text-xs font-mono text-amber-300 flex-1 border border-gray-800 truncate">
                        {sampleGetDetailUrl}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(sampleGetDetailUrl, 'get_detail_url')}
                        className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 flex items-center gap-1.5"
                      >
                        {copiedKey === 'get_detail_url' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy URL</span>
                      </button>
                    </div>
                  </div>

                  {/* Target Lead ID Input & Actions */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-[#0e1422] p-4 rounded-2xl border border-gray-800">
                    <div className="flex-1 space-y-1">
                      <label className="text-xs font-semibold text-gray-200">Target Lead ID ({'{lead_id}'}):</label>
                      <input
                        type="text"
                        value={detailLeadId}
                        onChange={(e) => setDetailLeadId(e.target.value)}
                        placeholder="e.g. MBFMAR4119_21"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-gray-700 text-xs font-mono text-amber-300 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex items-end gap-2 pt-2 sm:pt-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(sampleGetDetailCurl, 'curl_get_detail')}
                        className="px-3 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs text-cyan-300 font-mono flex items-center gap-1.5 shrink-0"
                      >
                        {copiedKey === 'curl_get_detail' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy cURL</span>
                      </button>
                      <button
                        type="button"
                        disabled={detailLoading}
                        onClick={handleFetchSingleLead}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold text-xs shadow-lg transition-all disabled:opacity-50 shrink-0"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${detailLoading ? 'animate-spin' : ''}`} />
                        <span>{detailLoading ? 'Fetching...' : 'Fetch Lead Detail'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Single Lead Detail Display */}
                  {detailResult && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span className="font-semibold text-white">
                          Status: HTTP {detailResult.httpCode} {detailResult.success ? '(Found)' : '(Not Found)'}
                        </span>
                        {detailResult.data?.lead_id && (
                          <span className="font-mono text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">
                            {detailResult.data.lead_id}
                          </span>
                        )}
                      </div>

                      {detailResult.success && detailResult.data ? (
                        <div className="bg-[#0e1422] p-5 rounded-2xl border border-gray-800 space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                            {Object.entries(detailResult.data).map(([key, val]) => (
                              <div key={key} className="p-2.5 rounded-xl bg-black/60 border border-gray-800 space-y-0.5">
                                <span className="text-[10px] text-gray-500 font-mono block uppercase truncate">
                                  {key}
                                </span>
                                <span className="text-white font-medium break-words">
                                  {typeof val === 'object' ? JSON.stringify(val) : String(val || '-')}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="pt-2 border-t border-gray-800 flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                setPutLeadId(detailResult.data.lead_id);
                                handleLoadLeadForPut(detailResult.data.lead_id);
                                setMachadaloMode('update');
                              }}
                              className="px-4 py-2 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                            >
                              <span>Update This Lead via PUT</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <pre className="p-4 rounded-xl bg-black border border-gray-800 text-xs font-mono text-amber-300">
                          {JSON.stringify(detailResult.data || detailResult.error, null, 2)}
                        </pre>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB 1: OUTBOUND WEBHOOK */}
          {activeTab === 'outbound' && (
            <form onSubmit={handleSaveOutbound} className="max-w-4xl space-y-6">
              <div className="flex items-center justify-between p-4 rounded-xl bg-purple-950/30 border border-purple-800/40">
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-purple-400" />
                    Automatic Outbound Event Webhook Dispatcher
                  </span>
                  <p className="text-xs text-gray-300">
                    When enabled, every step completed by customer will immediately dispatch JSON to your target URL.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.outboundEnabled}
                    onChange={(e) => setConfig({ ...config, outboundEnabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600" />
                </label>
              </div>

              {/* Webhook URL Input */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-semibold text-gray-300 flex items-center justify-between">
                    <span>Target Webhook URL (External Platform / CRM / Backend)</span>
                    <span className="text-[10px] text-gray-500 font-mono">e.g. https://api.yourdomain.com/webhooks/vehicle-leads</span>
                  </label>
                  <input
                    type="url"
                    required
                    value={config.targetWebhookUrl}
                    onChange={(e) => setConfig({ ...config, targetWebhookUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-gray-700 text-xs font-mono text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* Authorization Header */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-gray-400" />
                    <span>Authorization Header (Bearer Token / API Key)</span>
                  </label>
                  <input
                    type="text"
                    value={config.authToken}
                    onChange={(e) => setConfig({ ...config, authToken: e.target.value })}
                    placeholder="Bearer eyJhbGciOi..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-gray-700 text-xs font-mono text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* Custom Header */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-300 flex items-center justify-between">
                    <span>Custom Signature Header Key & Value</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={config.customHeaderName}
                      onChange={(e) => setConfig({ ...config, customHeaderName: e.target.value })}
                      placeholder="Header Name"
                      className="px-3 py-2 rounded-xl bg-black border border-gray-700 text-xs font-mono text-white"
                    />
                    <input
                      type="text"
                      value={config.customHeaderValue}
                      onChange={(e) => setConfig({ ...config, customHeaderValue: e.target.value })}
                      placeholder="Header Value"
                      className="px-3 py-2 rounded-xl bg-black border border-gray-700 text-xs font-mono text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Event Subscription Checkboxes */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300">
                  Select Lifecycle Events to Send to External Platform:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#0e1422] p-4 rounded-xl border border-gray-800">
                  {availableEvents.map((ev) => {
                    const isChecked = (config.subscribedEvents || []).includes(ev.key);
                    return (
                      <label
                        key={ev.key}
                        className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer text-xs transition-colors ${
                          isChecked ? 'bg-purple-950/40 text-white' : 'text-gray-400 hover:text-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleEvent(ev.key)}
                          className="w-4 h-4 rounded text-purple-600 bg-gray-900 border-gray-700 focus:ring-purple-500"
                        />
                        <span className="font-mono">{ev.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Test Result Message */}
              {testResult && (
                <div
                  className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                    testResult.success
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                      : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                  }`}
                >
                  {testResult.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{testResult.message}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-gray-800">
                <button
                  type="button"
                  disabled={testSending}
                  onClick={handleSendTestPing}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-purple-300 border border-gray-700 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{testSending ? 'Sending Ping...' : 'Send Test Webhook Ping to Target'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg transition-all"
                  >
                    <span>Save Outbound Settings</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB 2: INBOUND WEBHOOK */}
          {activeTab === 'inbound' && (
            <div className="max-w-4xl space-y-6">
              <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-800/40 space-y-2">
                <span className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  Your Website's Inbound Webhook Listener
                </span>
                <p className="text-xs text-gray-300 leading-relaxed">
                  External platforms can push real-time status updates into your website to automatically advance or update customer journey steps.
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <code className="px-3 py-1.5 rounded-lg bg-black text-xs font-mono text-blue-400 flex-1 border border-gray-800 truncate">
                    http://localhost:5173/api/webhooks/inbound-receiver
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy('http://localhost:5173/api/webhooks/inbound-receiver', 'inbound_url')}
                    className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 flex items-center gap-1.5"
                  >
                    {copiedKey === 'inbound_url' ? <Check className="w-3.5 h-3.5 text-blue-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>Copy URL</span>
                  </button>
                </div>
              </div>

              {/* Inbound Simulator / Field Mapper */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-gray-300">
                    Select Incoming Event Scenario to Test:
                  </label>
                  <span className="text-[11px] text-gray-500">Website updates in real-time</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'sanction_approval', label: '1. Sanction Approval' },
                    { id: 'kyc_completed', label: '2. KYC Verified' },
                    { id: 'downpayment_success', label: '3. Payment Success' },
                    { id: 'loan_disbursed', label: '4. Loan Disbursed' }
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPreset(p.id)}
                      className={`p-2.5 rounded-xl text-left border text-xs transition-all ${
                        inboundPreset === p.id
                          ? 'bg-blue-950/60 border-blue-500 text-white font-semibold'
                          : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {/* JSON Editor */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Incoming JSON Payload (You can edit fields directly):</span>
                    <span className="font-mono text-[10px] text-blue-400">Target: Live Journey Sync</span>
                  </div>
                  <textarea
                    rows={8}
                    value={inboundJson}
                    onChange={(e) => setInboundJson(e.target.value)}
                    className="w-full p-4 rounded-xl bg-black border border-gray-800 font-mono text-xs text-blue-300 focus:outline-none focus:border-blue-500 leading-relaxed"
                  />
                </div>

                {inboundNotice && (
                  <div
                    className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                      inboundNotice.success
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                        : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{inboundNotice.message}</span>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleApplyInbound}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Receive & Apply Inbound Webhook</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ACTIVITY LOGS */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                <span className="text-xs text-gray-400">
                  Real-time log of all Machadalo API calls, Outbound dispatches, and Inbound webhook receipts.
                </span>
                <button
                  type="button"
                  onClick={() => webhookService.clearLogs()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-gray-400 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Logs</span>
                </button>
              </div>

              {logs.length === 0 ? (
                <div className="text-center py-12 text-xs text-gray-500">
                  No activity recorded yet. Submit Step 1 or send a test ping to see live logs.
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map((log) => {
                    const isOutbound = log.direction === 'OUTBOUND';
                    const isSuccess = log.httpCode >= 200 && log.httpCode < 300;

                    return (
                      <div
                        key={log.id}
                        className="p-4 rounded-xl bg-black/60 border border-gray-800 text-xs space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                log.eventName.includes('machadalo')
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                                  : isOutbound
                                  ? 'bg-purple-950 text-purple-300 border border-purple-800'
                                  : 'bg-blue-950 text-blue-300 border border-blue-800'
                              }`}
                            >
                              {log.eventName.includes('machadalo') ? 'MACHADALO API' : log.direction}
                            </span>
                            <span className="font-mono font-bold text-white">{log.eventName}</span>
                            <span className="text-[11px] text-gray-500">({log.latencyMs}ms)</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                                isSuccess
                                  ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800'
                                  : 'bg-amber-950/80 text-amber-400 border border-amber-800'
                              }`}
                            >
                              {log.status}
                            </span>
                            <span className="text-[10px] text-gray-500">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>

                        <div className="text-[11px] text-gray-400 truncate">
                          Target / Endpoint: <span className="text-gray-300 font-mono">{log.targetUrl}</span>
                        </div>

                        {/* Collapsible Payload Snippet */}
                        <div className="p-3 rounded-lg bg-gray-900/80 border border-gray-800/80 font-mono text-[10px] text-gray-300 max-h-36 overflow-y-auto">
                          <pre>{JSON.stringify(log.payload, null, 2)}</pre>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
