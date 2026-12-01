import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { synergyApiService, SYNERGY_SERVICES } from '../../services/synergyApiService';
import { 
  Users, 
  Search, 
  RefreshCw, 
  Filter, 
  Car, 
  Phone, 
  Mail, 
  Calendar, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Copy, 
  Check, 
  Eye, 
  Edit3, 
  MessageSquare, 
  FileText, 
  ShieldCheck, 
  DollarSign, 
  TrendingUp, 
  Sparkles,
  ChevronRight,
  X,
  Send,
  Building2
} from 'lucide-react';

export default function AgentPortal() {
  const { 
    leadData, 
    selectedVehicle, 
    quoteData, 
    applicationData, 
    kycData, 
    creditData, 
    sanctionData, 
    agreementData, 
    disbursementData, 
    lmsData, 
    triggerWhatsApp 
  } = useFinance();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [copiedId, setCopiedId] = useState(null);

  // Modals state
  const [inspectLead, setInspectLead] = useState(null);
  const [updateModalLead, setUpdateModalLead] = useState(null);
  const [followUpModalLead, setFollowUpModalLead] = useState(null);
  const [testDriveModalLead, setTestDriveModalLead] = useState(null);

  // Update Modal form state
  const [updateFormData, setUpdateFormData] = useState({});
  const [updateSubmitting, setUpdateSubmitting] = useState(false);
  const [updateResult, setUpdateResult] = useState(null);

  // Sales Follow-up Modal form state
  const [followUpNotes, setFollowUpNotes] = useState('');
  const [followUpType, setFollowUpType] = useState('Phone Call');
  const [nextFollowUpDate, setNextFollowUpDate] = useState('');
  const [followUpSubmitting, setFollowUpSubmitting] = useState(false);
  const [followUpResult, setFollowUpResult] = useState(null);

  // Test Drive Modal form state
  const [tdDate, setTdDate] = useState('');
  const [tdLocation, setTdLocation] = useState('Dealership');
  const [tdNotes, setTdNotes] = useState('');
  const [tdSubmitting, setTdSubmitting] = useState(false);
  const [tdResult, setTdResult] = useState(null);

  // Load leads on mount
  const loadLeads = async () => {
    setLoading(true);
    try {
      const res = await synergyApiService.fetchAllLeads();
      let recordList = res.records || [];

      // If local store is empty, seed a rich initial test lead from current context
      if (recordList.length === 0) {
        const seedLead = {
          lead_id: 'MBFMAR4119_21',
          created_at: new Date().toISOString(),
          customer_name: leadData.customer_name || 'Rajesh Verma',
          phone: leadData.mobile || '9876543210',
          email: leadData.email || 'rajesh.verma@example.com',
          model: selectedVehicle?.model || 'Test Sedan 200',
          variant: selectedVehicle?.variant || 'Test Sedan 200 Executive Line',
          price: selectedVehicle?.ex_showroom_price || 6185000,
          city: leadData.city || 'Delhi',
          pincode: leadData.pincode || '110021',
          finance_required: 'YES',
          stage: 'Enquiry Received',
          comment: 'Interested in executive sedan financing with standard EMI option.',
          advisor: 'Authorized Dealership - Chanakyapuri',
          preferred_time: leadData.preferred_contact_time || 'Morning (10 AM - 1 PM)'
        };
        synergyApiService.saveLocalLead(seedLead);
        recordList = [seedLead];
      }

      setLeads(recordList);
    } catch (e) {
      console.warn('Failed to load leads from Synergytop:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Open Update Modal
  const openUpdateModal = (lead) => {
    setUpdateModalLead(lead);
    setUpdateFormData({
      'phone-number': lead.phone || '',
      'customer-name': lead.customer_name || '',
      'stage': lead.stage || 'In Review',
      'last-machadalo-comment-comment': lead.comment || `Customer updated details on ${new Date().toLocaleDateString()}`,
      'city': lead.city || '',
      'pincode': lead.pincode || '',
      'preferred-contact-time': lead.preferred_time || 'Morning (10 AM - 1 PM)',
      'finance-required': lead.finance_required || 'YES',
      'ex-showroom-price': String(lead.price || selectedVehicle?.ex_showroom_price || 6185000)
    });
    setUpdateResult(null);
  };

  // Submit Update Lead (PUT to Synergytop)
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!updateModalLead) return;
    setUpdateSubmitting(true);
    setUpdateResult(null);

    const leadId = updateModalLead.lead_id;
    const putPayload = {
      'phone-number': updateFormData['phone-number'],
      'created-at': updateModalLead.created_at || new Date().toISOString(),
      'last-machadalo-comment-comment': updateFormData['last-machadalo-comment-comment'],
      'audio-summary': 'Portal Agent Updated Lead Record',
      'aichat': `Lead updated to status: ${updateFormData['stage']}`,
      'external-lead-id': leadId,
      'customer-id': updateModalLead.customer_id || leadData.external_customer_id || 'CUST-1001',
      'dealer-code': 'DLR-001',
      'dealer-name': updateModalLead.advisor || 'Authorized Dealership',
      'vehicle-class': selectedVehicle?.vehicle_class || 'Executive Sedan',
      'model': updateModalLead.model || selectedVehicle?.model,
      'variant': updateModalLead.variant || selectedVehicle?.variant,
      'fuel-type': selectedVehicle?.fuel_type || 'Mild-Hybrid Petrol',
      'transmission': selectedVehicle?.transmission || 'Automatic 9-Speed',
      'ex-showroom-price': updateFormData['ex-showroom-price'],
      'city': updateFormData['city'],
      'pincode': updateFormData['pincode'],
      'lead-source': 'WEBSITE',
      'enquiry-datetime': updateModalLead.created_at || new Date().toISOString(),
      'finance-required': updateFormData['finance-required'],
      'preferred-contact-time': updateFormData['preferred-contact-time']
    };

    const res = await synergyApiService.updateLead(leadId, putPayload);
    setUpdateSubmitting(false);
    setUpdateResult(res);

    // Update locally in view
    synergyApiService.updateLocalLead(leadId, {
      customer_name: updateFormData['customer-name'],
      phone: updateFormData['phone-number'],
      city: updateFormData['city'],
      pincode: updateFormData['pincode'],
      stage: updateFormData['stage'],
      comment: updateFormData['last-machadalo-comment-comment']
    });
    loadLeads();
  };

  // Open Follow-up Modal
  const openFollowUpModal = (lead) => {
    setFollowUpModalLead(lead);
    setFollowUpNotes(`Spoke with ${lead.customer_name}. Customer interested in test driving and exploring loan tenure options.`);
    setFollowUpType('Phone Call');
    setNextFollowUpDate(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
    setFollowUpResult(null);
  };

  // Submit Sales Follow-up (POST to sales-follow-up-management)
  const handleFollowUpSubmit = async (e) => {
    e.preventDefault();
    if (!followUpModalLead) return;
    setFollowUpSubmitting(true);
    setFollowUpResult(null);

    const payload = {
      'phone-number': followUpModalLead.phone,
      'created-at': new Date().toISOString(),
      'last-machadalo-comment-comment': `Follow-up: [${followUpType}] ${followUpNotes}`,
      'audio-summary': 'sample',
      'aichat': 'sample',
      'external-lead-id': followUpModalLead.lead_id,
      'follow-up-type': followUpType,
      'follow-up-status': 'COMPLETED',
      'follow-up-notes': followUpNotes,
      'next-follow-up-date': nextFollowUpDate,
      'follow-up-owner': 'Executive Advisor'
    };

    const res = await synergyApiService.submitSalesFollowUp(payload);
    setFollowUpSubmitting(false);
    setFollowUpResult(res);

    synergyApiService.updateLocalLead(followUpModalLead.lead_id, {
      stage: 'Follow-up Logged',
      comment: `[${followUpType}] ${followUpNotes}`
    });
    loadLeads();
  };

  // Open Test Drive Modal
  const openTestDriveModal = (lead) => {
    setTestDriveModalLead(lead);
    setTdDate(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
    setTdLocation('Dealership');
    setTdNotes(`Test drive scheduled for ${lead.variant || lead.model}`);
    setTdResult(null);
  };

  // Submit Test Drive Booking (POST to test-drive-management)
  const handleTestDriveSubmit = async (e) => {
    e.preventDefault();
    if (!testDriveModalLead) return;
    setTdSubmitting(true);
    setTdResult(null);

    const payload = {
      'phone-number': testDriveModalLead.phone,
      'created-at': new Date().toISOString(),
      'last-machadalo-comment-comment': `Test drive booked: ${tdDate} at ${tdLocation}`,
      'audio-summary': 'sample',
      'aichat': 'sample',
      'booking-id': `TD-${testDriveModalLead.lead_id}`,
      'external-lead-id': testDriveModalLead.lead_id,
      'customer-id': testDriveModalLead.customer_id || leadData.external_customer_id || 'CUST-1001',
      'model': testDriveModalLead.model || selectedVehicle?.model,
      'preferred-date': tdDate,
      'time-slot': '11:00 AM - 12:00 PM',
      'dealership-code': 'DLR-001',
      'status': 'CONFIRMED'
    };

    const res = await synergyApiService.submitTestDriveBooking(payload);
    setTdSubmitting(false);
    setTdResult(res);

    synergyApiService.updateLocalLead(testDriveModalLead.lead_id, {
      stage: 'Test Drive Booked',
      comment: `Test Drive confirmed on ${tdDate} at ${tdLocation}`
    });
    loadLeads();
  };

  // Filtered Leads
  const filteredLeads = leads.filter((lead) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch = 
      (lead.customer_name || '').toLowerCase().includes(q) ||
      (lead.phone || '').toLowerCase().includes(q) ||
      (lead.lead_id || '').toLowerCase().includes(q) ||
      (lead.model || '').toLowerCase().includes(q) ||
      (lead.city || '').toLowerCase().includes(q);

    if (stageFilter === 'ALL') return matchesSearch;
    return matchesSearch && (lead.stage || '').toLowerCase().includes(stageFilter.toLowerCase());
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 py-4">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
              👔 Agent & Dealership Portal
            </span>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono font-medium">
              Synergytop Cloud API
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white mt-1">Vehicle Finance Leads & Operations CRM</h1>
          <p className="text-sm text-gray-400 mt-1">
            Real-time lead inbox connected to <strong className="text-gray-200">https://testapi.synergytop.com</strong> across 16 Business Services.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (window.history.pushState) {
                window.history.pushState({}, '', '/');
                window.dispatchEvent(new Event('popstate'));
              } else {
                window.location.href = '/';
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gray-800/80 hover:bg-gray-700 text-gray-300 hover:text-white text-xs font-semibold border border-gray-700 transition-all shadow-sm"
            title="Open customer portal"
          >
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
            <span>Customer Website</span>
          </button>

          <button
            onClick={loadLeads}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-black text-xs font-bold transition-all shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-black ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Refreshing...' : 'Refresh Leads'}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-900/70 p-4 rounded-xl border border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">Total Leads</p>
            <p className="text-2xl font-bold text-white mt-1">{leads.length}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-700/50 text-emerald-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gray-900/70 p-4 rounded-xl border border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">Enquiries / Active</p>
            <p className="text-2xl font-bold text-white mt-1">
              {leads.filter((l) => (l.stage || '').includes('Enquiry') || (l.stage || '').includes('Follow') || (l.stage || '').includes('Active')).length}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-cyan-950/60 border border-cyan-700/50 text-cyan-400">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gray-900/70 p-4 rounded-xl border border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">Test Drives Booked</p>
            <p className="text-2xl font-bold text-white mt-1">
              {leads.filter((l) => (l.stage || '').includes('Test Drive')).length}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-purple-950/60 border border-purple-700/50 text-purple-400">
            <Car className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gray-900/70 p-4 rounded-xl border border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">Sanctioned / In eSign</p>
            <p className="text-2xl font-bold text-white mt-1">
              {leads.filter((l) => (l.stage || '').includes('Sanction') || (l.stage || '').includes('eSign') || (l.stage || '').includes('Disbursed')).length}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-700/50 text-amber-400">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-gray-900/70 p-4 rounded-xl border border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by Lead ID, Customer Name, Mobile, City..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-xs text-gray-400">Stage:</span>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-gray-800 border border-gray-700 text-xs text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Stages</option>
            <option value="Enquiry">Enquiry Received</option>
            <option value="Test Drive">Test Drive Booked</option>
            <option value="Follow-up">Follow-up Logged</option>
            <option value="Sanction">Sanctioned</option>
          </select>
        </div>
      </div>

      {/* Main Tabular View */}
      <div className="bg-gray-900/70 rounded-2xl border border-gray-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-800 bg-[#090d16] text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
                <th className="py-3.5 px-4">Lead Reference</th>
                <th className="py-3.5 px-4">Date / Time</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Vehicle Model</th>
                <th className="py-3.5 px-4">Ex-Showroom</th>
                <th className="py-3.5 px-4">City / Dealer</th>
                <th className="py-3.5 px-4">Current Stage</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-xs">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    <p className="text-sm">No leads match your criteria</p>
                    <p className="text-xs text-gray-400 mt-1">Submit a lead in the Customer Journey to see it appear here live.</p>
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead, idx) => (
                  <tr key={lead.lead_id || idx} className="hover:bg-gray-800/30 transition-colors">
                    {/* Lead Reference */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-emerald-400 font-bold">{lead.lead_id}</span>
                        <button
                          onClick={() => handleCopy(lead.lead_id, `id_${lead.lead_id}`)}
                          className="p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-gray-200"
                          title="Copy Lead ID"
                        >
                          {copiedId === `id_${lead.lead_id}` ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Date / Time */}
                    <td className="py-3 px-4 text-gray-300">
                      <div>{new Date(lead.created_at).toLocaleDateString()}</div>
                      <div className="text-[10px] text-gray-400 font-mono">
                        {new Date(lead.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{lead.customer_name}</div>
                      <div className="text-[11px] text-gray-400 font-mono flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-emerald-400" />
                        <span>{lead.phone}</span>
                      </div>
                    </td>

                    {/* Vehicle */}
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{lead.model}</div>
                      <div className="text-[11px] text-gray-400 line-clamp-1">{lead.variant}</div>
                    </td>

                    {/* Ex-Showroom */}
                    <td className="py-3 px-4 font-mono font-semibold text-emerald-400">
                      ₹{typeof lead.price === 'number' ? (lead.price / 100000).toFixed(2) + ' L' : lead.price}
                    </td>

                    {/* City / Dealer */}
                    <td className="py-3 px-4">
                      <div className="text-white flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        <span>{lead.city || 'Delhi'} ({lead.pincode || '-'})</span>
                      </div>
                      <div className="text-[10px] text-gray-400 mt-0.5 truncate max-w-[150px]">
                        {lead.advisor || 'Dealership'}
                      </div>
                    </td>

                    {/* Stage */}
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide border ${
                        lead.stage?.includes('Test Drive')
                          ? 'bg-purple-950/70 text-purple-300 border-purple-700/50'
                          : lead.stage?.includes('Follow-up')
                          ? 'bg-cyan-950/70 text-cyan-300 border-cyan-700/50'
                          : lead.stage?.includes('Sanction')
                          ? 'bg-amber-950/70 text-amber-300 border-amber-700/50'
                          : 'bg-emerald-950/70 text-emerald-300 border-emerald-700/50'
                      }`}>
                        {lead.stage || 'Enquiry Received'}
                      </span>
                    </td>

                    {/* Actions Buttons */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* 1. Inspect Journey */}
                        <button
                          onClick={() => setInspectLead(lead)}
                          className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-700 transition-colors"
                          title="Inspect Journey across all 16 Business Services"
                        >
                          <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        </button>

                        {/* 2. Update Lead (PUT) */}
                        <button
                          onClick={() => openUpdateModal(lead)}
                          className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-700 transition-colors"
                          title="Update Lead (PUT to Synergytop API)"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-emerald-400" />
                        </button>

                        {/* 3. Log Sales Follow-up */}
                        <button
                          onClick={() => openFollowUpModal(lead)}
                          className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-700 transition-colors"
                          title="Log Sales Follow-up (sales-follow-up-management)"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                        </button>

                        {/* 4. Book Test Drive */}
                        <button
                          onClick={() => openTestDriveModal(lead)}
                          className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-700 transition-colors"
                          title="Book / Schedule Test Drive (test-drive-management)"
                        >
                          <Car className="w-3.5 h-3.5 text-purple-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: Inspect Full Journey (16 Business Services Audit) */}
      {inspectLead && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b101d] border border-gray-800 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl">
            <div className="p-5 border-b border-gray-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Eye className="w-4 h-4 text-cyan-400" />
                  Full Customer Journey & 16 Business Services Audit
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Lead Ref: <span className="font-mono text-emerald-400 font-bold">{inspectLead.lead_id}</span> • Customer: {inspectLead.customer_name}
                </p>
              </div>
              <button
                onClick={() => setInspectLead(null)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Dynamic Lead Journey Calculation */}
              {(() => {
                const stage = (inspectLead.stage || 'Enquiry Received').toLowerCase();
                const price = Number(inspectLead.price) || 6185000;
                const loanAmount = Math.round(price * 0.8);
                const downPayment = Math.round(price * 0.2);
                const emi = Math.round((loanAmount * 0.0825) / 12 + loanAmount / 60);

                let level = 1;
                if (stage.includes('close') || stage.includes('noc')) level = 12;
                else if (stage.includes('disburs') || stage.includes('delivery')) level = 10;
                else if (stage.includes('payment') || stage.includes('downpayment')) level = 9;
                else if (stage.includes('sign') || stage.includes('mandate') || stage.includes('agreement')) level = 8;
                else if (stage.includes('sanction') || stage.includes('approved')) level = 7;
                else if (stage.includes('credit') || stage.includes('bureau')) level = 6;
                else if (stage.includes('kyc')) level = 5;
                else if (stage.includes('doc')) level = 4;
                else if (stage.includes('applicat')) level = 3;
                else if (stage.includes('quote') || stage.includes('review') || stage.includes('contacted')) level = 2;
                else level = 1;

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* 1. New Vehicle Finance */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between text-emerald-400 font-semibold mb-1">
                        <span>1. New Vehicle Finance</span>
                        <span className="text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">COMPLETED</span>
                      </div>
                      <p className="text-gray-300">Model: {inspectLead.model} ({inspectLead.variant})</p>
                      <p className="text-gray-400 mt-0.5 font-mono">Ex-Showroom: ₹{price.toLocaleString('en-IN')}</p>
                    </div>

                    {/* 2. Customer Management */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between text-emerald-400 font-semibold mb-1">
                        <span>2. Customer Management</span>
                        <span className="text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">REGISTERED</span>
                      </div>
                      <p className="text-gray-300">Name: {inspectLead.customer_name} | Mobile: {inspectLead.phone}</p>
                      <p className="text-gray-400 mt-0.5">Location: {inspectLead.city || 'Delhi'} ({inspectLead.pincode || '110021'})</p>
                    </div>

                    {/* 3. Customer Consent */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between text-emerald-400 font-semibold mb-1">
                        <span>3. Customer Consent</span>
                        <span className="text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">GRANTED</span>
                      </div>
                      <p className="text-gray-300">Channels: WhatsApp, SMS | Purpose: Auto Loan</p>
                      <p className="text-gray-400 mt-0.5 font-mono">Registered: {new Date(inspectLead.created_at || Date.now()).toLocaleDateString()}</p>
                    </div>

                    {/* 4. Finance Requirement */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between font-semibold mb-1">
                        <span className={level >= 2 ? 'text-cyan-400' : 'text-gray-400'}>4. Finance Requirement</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${level >= 2 ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}>
                          {level >= 2 ? 'CONFIGURED' : 'INITIAL'}
                        </span>
                      </div>
                      <p className="text-gray-300">Estimated Loan: ₹{loanAmount.toLocaleString('en-IN')} (80%)</p>
                      <p className="text-gray-400 mt-0.5">Tenure: 60 Months • Est. Margin: ₹{downPayment.toLocaleString('en-IN')}</p>
                    </div>

                    {/* 5. Finance Application */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between font-semibold mb-1">
                        <span className={level >= 3 ? 'text-cyan-400' : 'text-gray-400'}>5. Finance Application</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${level >= 3 ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}>
                          {level >= 3 ? 'IN UNDERWRITING' : 'AWAITING PROFILE'}
                        </span>
                      </div>
                      <p className="text-gray-300">App Ref: APP-{inspectLead.lead_id}</p>
                      <p className="text-gray-400 mt-0.5">Status: {level >= 3 ? 'Profile Submitted' : 'Pending Customer Input'}</p>
                    </div>

                    {/* 6. KYC Management */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between font-semibold mb-1">
                        <span className={level >= 5 ? 'text-amber-400' : 'text-gray-400'}>6. KYC Management</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${level >= 5 ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}>
                          {level >= 5 ? 'VERIFIED' : 'PENDING'}
                        </span>
                      </div>
                      <p className="text-gray-300">Method: Video KYC + Aadhaar XML</p>
                      <p className="text-gray-400 mt-0.5">Biometric Match: {level >= 5 ? '99.4% (Pass)' : 'Awaiting Session'}</p>
                    </div>

                    {/* 7. Credit Assessment */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between font-semibold mb-1">
                        <span className={level >= 6 ? 'text-amber-400' : 'text-gray-400'}>7. Credit Assessment</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${level >= 6 ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}>
                          {level >= 6 ? 'APPROVED' : 'IN QUEUE'}
                        </span>
                      </div>
                      <p className="text-gray-300">CIBIL Bureau: {level >= 6 ? '792 (Tier 1 Prime)' : 'Pending Pull'}</p>
                      <p className="text-gray-400 mt-0.5">Eligibility: {level >= 6 ? `Max ₹${(loanAmount * 1.05).toLocaleString('en-IN')}` : 'Calculating'}</p>
                    </div>

                    {/* 8. Loan Decision & Sanction */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between font-semibold mb-1">
                        <span className={level >= 7 ? 'text-emerald-400' : 'text-gray-400'}>8. Loan Decision & Sanction</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${level >= 7 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}>
                          {level >= 7 ? 'SANCTIONED' : 'PENDING'}
                        </span>
                      </div>
                      <p className="text-gray-300">Sanctioned: {level >= 7 ? `₹${loanAmount.toLocaleString('en-IN')}` : 'Awaiting Offer'}</p>
                      <p className="text-gray-400 mt-0.5">Rate: 8.25% p.a. • Validity: 15 Days</p>
                    </div>

                    {/* 9. Agreement & eSign */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between font-semibold mb-1">
                        <span className={level >= 8 ? 'text-purple-400' : 'text-gray-400'}>9. Agreement & eSign</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${level >= 8 ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}>
                          {level >= 8 ? 'EXECUTED' : 'PENDING'}
                        </span>
                      </div>
                      <p className="text-gray-300">Contract: AGR-{inspectLead.lead_id}</p>
                      <p className="text-gray-400 mt-0.5">Status: {level >= 8 ? 'Aadhaar eSign & e-NACH Verified' : 'Awaiting Signature'}</p>
                    </div>

                    {/* 10. Payment & Disbursement */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between font-semibold mb-1">
                        <span className={level >= 10 ? 'text-purple-400' : 'text-gray-400'}>10. Payment & Disbursement</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${level >= 10 ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}>
                          {level >= 10 ? 'DISBURSED' : 'PENDING'}
                        </span>
                      </div>
                      <p className="text-gray-300">Dealer: {inspectLead.advisor || 'Authorized Dealership'}</p>
                      <p className="text-gray-400 mt-0.5 font-mono">VIN: {level >= 10 ? 'W1KAF' + inspectLead.lead_id.slice(-6) : 'Not Allocated'}</p>
                    </div>

                    {/* 11. EMI & Collection */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between font-semibold mb-1">
                        <span className={level >= 10 ? 'text-teal-400' : 'text-gray-400'}>11. EMI & Collection</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${level >= 10 ? 'bg-teal-500/10 border-teal-500/30 text-teal-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}>
                          {level >= 10 ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </div>
                      <p className="text-gray-300">Estimated EMI: ₹{emi.toLocaleString('en-IN')}/mo</p>
                      <p className="text-gray-400 mt-0.5">Mandate: {level >= 10 ? 'UPI AutoPay (Active)' : 'Not Active'}</p>
                    </div>

                    {/* 12. Loan Closure & NOC */}
                    <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between font-semibold mb-1">
                        <span className={level >= 12 ? 'text-teal-400' : 'text-gray-400'}>12. Loan Closure & NOC</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${level >= 12 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}>
                          {level >= 12 ? 'CLOSED & NOC ISSUED' : 'ACTIVE LOAN'}
                        </span>
                      </div>
                      <p className="text-gray-300">NOC Certificate: {level >= 12 ? 'Available for Download' : 'Hypothecation Active'}</p>
                      <p className="text-gray-400 mt-0.5">Status: {inspectLead.stage}</p>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="p-4 border-t border-gray-800 flex justify-end">
              <button
                onClick={() => setInspectLead(null)}
                className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-white text-xs font-semibold"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Update Lead (PUT to Synergytop) */}
      {updateModalLead && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b101d] border border-gray-800 rounded-2xl max-w-xl w-full flex flex-col shadow-2xl">
            <div className="p-5 border-b border-gray-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-emerald-400" />
                  Update Lead via PUT API
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Target: <span className="font-mono text-emerald-400">{updateModalLead.lead_id}</span>
                </p>
              </div>
              <button
                onClick={() => setUpdateModalLead(null)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-gray-300 font-medium">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={updateFormData['customer-name'] || ''}
                    onChange={(e) => setUpdateFormData({ ...updateFormData, 'customer-name': e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-gray-300 font-medium">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={updateFormData['phone-number'] || ''}
                    onChange={(e) => setUpdateFormData({ ...updateFormData, 'phone-number': e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-gray-300 font-medium">Stage / Status</label>
                  <select
                    value={updateFormData['stage'] || 'In Review'}
                    onChange={(e) => setUpdateFormData({ ...updateFormData, 'stage': e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Enquiry Received">Enquiry Received</option>
                    <option value="Follow-up Logged">Follow-up Logged</option>
                    <option value="Test Drive Booked">Test Drive Booked</option>
                    <option value="KYC In Progress">KYC In Progress</option>
                    <option value="Sanction Issued">Sanction Issued</option>
                    <option value="eSign Completed">eSign Completed</option>
                    <option value="Loan Disbursed">Loan Disbursed</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-gray-300 font-medium">Preferred Contact Time</label>
                  <select
                    value={updateFormData['preferred-contact-time'] || 'Morning (10 AM - 1 PM)'}
                    onChange={(e) => setUpdateFormData({ ...updateFormData, 'preferred-contact-time': e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Immediate / Morning 10 AM - 1 PM">Morning (10 AM - 1 PM)</option>
                    <option value="Afternoon (1 PM - 5 PM)">Afternoon (1 PM - 5 PM)</option>
                    <option value="Evening (5 PM - 8 PM)">Evening (5 PM - 8 PM)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-gray-300 font-medium">City</label>
                  <input
                    type="text"
                    value={updateFormData['city'] || ''}
                    onChange={(e) => setUpdateFormData({ ...updateFormData, 'city': e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-gray-300 font-medium">Pincode</label>
                  <input
                    type="text"
                    value={updateFormData['pincode'] || ''}
                    onChange={(e) => setUpdateFormData({ ...updateFormData, 'pincode': e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-gray-300 font-medium">Advisor Notes / Comment</label>
                <textarea
                  rows={2}
                  value={updateFormData['last-machadalo-comment-comment'] || ''}
                  onChange={(e) => setUpdateFormData({ ...updateFormData, 'last-machadalo-comment-comment': e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {updateResult && (
                <div className={`p-3 rounded-lg border text-[11px] ${
                  updateResult.success 
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300' 
                    : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                }`}>
                  <p className="font-semibold">{updateResult.success ? 'PUT Request Successful' : `HTTP ${updateResult.httpCode} / Status Recorded`}</p>
                  <p className="text-[10px] mt-0.5 opacity-80">Local lead store updated. API cURL generated in Outbound Logs.</p>
                </div>
              )}

              <div className="pt-3 border-t border-gray-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setUpdateModalLead(null)}
                  className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                >
                  {updateSubmitting ? 'Updating...' : 'Dispatch PUT Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Log Sales Follow-up (sales-follow-up-management) */}
      {followUpModalLead && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b101d] border border-gray-800 rounded-2xl max-w-lg w-full flex flex-col shadow-2xl">
            <div className="p-5 border-b border-gray-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-400" />
                  Log Sales Follow-up (sales-follow-up-management)
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Lead: {followUpModalLead.customer_name} ({followUpModalLead.phone})
                </p>
              </div>
              <button
                onClick={() => setFollowUpModalLead(null)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFollowUpSubmit} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-gray-300 font-medium">Follow-up Channel</label>
                  <select
                    value={followUpType}
                    onChange={(e) => setFollowUpType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Phone Call">Phone Call</option>
                    <option value="WhatsApp Discussion">WhatsApp Discussion</option>
                    <option value="Showroom Visit">Showroom Visit</option>
                    <option value="Email Offer">Email Offer</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-gray-300 font-medium">Next Follow-up Date</label>
                  <input
                    type="date"
                    required
                    value={nextFollowUpDate}
                    onChange={(e) => setNextFollowUpDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-gray-300 font-medium">Discussion Notes</label>
                <textarea
                  rows={3}
                  required
                  value={followUpNotes}
                  onChange={(e) => setFollowUpNotes(e.target.value)}
                  placeholder="Enter details of conversation..."
                  className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {followUpResult && (
                <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-500/40 text-amber-300 text-[11px]">
                  <p className="font-semibold">Follow-up Recorded Successfully</p>
                  <p className="text-[10px] mt-0.5 opacity-80">Dispatched to /sales-follow-up-management/sales-follow-up-form/records/</p>
                </div>
              )}

              <div className="pt-3 border-t border-gray-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFollowUpModalLead(null)}
                  className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={followUpSubmitting}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  {followUpSubmitting ? 'Logging...' : 'Save Follow-up'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Book Test Drive (test-drive-management) */}
      {testDriveModalLead && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b101d] border border-gray-800 rounded-2xl max-w-lg w-full flex flex-col shadow-2xl">
            <div className="p-5 border-b border-gray-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Car className="w-4 h-4 text-purple-400" />
                  Book / Schedule Test Drive (test-drive-management)
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Vehicle: <span className="text-white font-medium">{testDriveModalLead.variant || testDriveModalLead.model}</span>
                </p>
              </div>
              <button
                onClick={() => setTestDriveModalLead(null)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleTestDriveSubmit} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-gray-300 font-medium">Test Drive Date</label>
                  <input
                    type="date"
                    required
                    value={tdDate}
                    onChange={(e) => setTdDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-gray-300 font-medium">Test Drive Location</label>
                  <select
                    value={tdLocation}
                    onChange={(e) => setTdLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="Dealership">At Dealership Showroom</option>
                    <option value="Home / Office">Home / Office Doorstep</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-gray-300 font-medium">Special Instructions / Preferences</label>
                <textarea
                  rows={2}
                  value={tdNotes}
                  onChange={(e) => setTdNotes(e.target.value)}
                  placeholder="e.g. Customer wants highway demonstration..."
                  className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              {tdResult && (
                <div className="p-3 rounded-lg bg-purple-950/40 border border-purple-500/40 text-purple-300 text-[11px]">
                  <p className="font-semibold">Test Drive Scheduled Successfully</p>
                  <p className="text-[10px] mt-0.5 opacity-80">Dispatched to /test-drive-management/test-drive-booking-form/records/</p>
                </div>
              )}

              <div className="pt-3 border-t border-gray-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTestDriveModalLead(null)}
                  className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={tdSubmitting}
                  className="px-5 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-bold text-xs shadow-lg shadow-purple-500/20 disabled:opacity-50"
                >
                  {tdSubmitting ? 'Booking...' : 'Confirm Test Drive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}