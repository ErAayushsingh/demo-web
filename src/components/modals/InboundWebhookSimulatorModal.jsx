import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { apiService } from '../../services/apiService';
import { X, Sparkles, Send, CheckCircle2 } from 'lucide-react';

const PRESET_WEBHOOKS = [
  {
    name: 'KYC Completed Event',
    eventName: 'finance.kyc.status',
    source: 'TF_LOS',
    data: {
      application_id: 'APP-2026-000123',
      kyc_reference_id: 'KYC-77881',
      kyc_status: 'COMPLETED',
      completed_at: '2026-11-25T12:10:00+05:30'
    }
  },
  {
    name: 'Sanction Approval Issued',
    eventName: 'finance.decision',
    source: 'TF_LOS',
    data: {
      application_id: 'APP-2026-000123',
      decision_status: 'APPROVED',
      sanctioned_amount: 6000000,
      tenure_months: 60,
      emi_amount: 122420,
      sanction_valid_until: '2026-12-30T23:59:59+05:30',
      decision_at: '2026-11-25T13:00:00+05:30'
    }
  },
  {
    name: 'Disbursement Completed',
    eventName: 'finance.disbursement.status',
    source: 'TF_LOS',
    data: {
      application_id: 'APP-2026-000123',
      loan_account_reference: 'LN-TF-2026-000123',
      disbursement_status: 'COMPLETED',
      disbursed_amount: 6000000,
      disbursement_date: '2026-11-25'
    }
  }
];

export default function InboundWebhookSimulatorModal({ isOpen, onClose }) {
  const { completeKYC } = useFinance();
  const [selectedPreset, setSelectedPreset] = useState(PRESET_WEBHOOKS[0]);
  const [customJson, setCustomJson] = useState(JSON.stringify(PRESET_WEBHOOKS[0].data, null, 2));
  const [dispatched, setDispatched] = useState(false);

  if (!isOpen) return null;

  const handleSelectPreset = (preset) => {
    setSelectedPreset(preset);
    setCustomJson(JSON.stringify(preset.data, null, 2));
    setDispatched(false);
  };

  const handleDispatch = () => {
    try {
      const parsedData = JSON.parse(customJson);
      apiService.receiveInboundEvent(
        selectedPreset.eventName,
        parsedData,
        selectedPreset.source,
        'APP-2026-000123'
      );

      if (selectedPreset.eventName === 'finance.kyc.status' && parsedData.kyc_status === 'COMPLETED') {
        completeKYC();
      }

      setDispatched(true);
      setTimeout(() => setDispatched(false), 2000);
    } catch (err) {
      alert('Invalid JSON: ' + err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#0f1422] border border-gray-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-6 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white">Webhook Simulator</h2>
          </div>
          <p className="text-xs text-gray-400">
            Simulate backend events into Test Finance.
          </p>
        </div>

        <div className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {PRESET_WEBHOOKS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectPreset(p)}
                className={`p-2.5 rounded-xl text-left border text-xs transition-all ${
                  selectedPreset.name === p.name
                    ? 'bg-purple-950/50 border-purple-500 text-purple-200'
                    : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                <div className="font-semibold">{p.name}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <textarea
            rows={6}
            value={customJson}
            onChange={(e) => setCustomJson(e.target.value)}
            className="w-full p-3.5 rounded-xl bg-black border border-gray-800 font-mono text-xs text-purple-300 focus:outline-none"
          />
        </div>

        {dispatched && (
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Event dispatched successfully!</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs text-gray-400 hover:text-white"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDispatch}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Dispatch Event</span>
          </button>
        </div>
      </div>
    </div>
  );
}
