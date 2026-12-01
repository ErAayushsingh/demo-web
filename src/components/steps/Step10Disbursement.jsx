import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Landmark, CheckCircle2, ShieldCheck, ArrowRight, ArrowLeft, Sparkles, FileCheck, Car } from 'lucide-react';

export default function Step10Disbursement() {
  const { disbursementData, executeDisbursement, setCurrentStep, selectedVehicle, sanctionData } = useFinance();
  const [executing, setExecuting] = useState(false);

  const isCompleted = disbursementData.disbursement_status === 'COMPLETED';

  const handleDisburse = async () => {
    setExecuting(true);
    await executeDisbursement();
    setExecuting(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Step 10 of 11 • Loan Disbursement & Delivery Order
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">Disbursement Release & Dealer Delivery Order (DO)</h1>
          <p className="text-sm text-gray-400 mt-1">
            Settlement of loan proceeds into Dealership Escrow and issuance of formal Delivery Order (DO).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-3.5 py-1.5 rounded-full font-semibold border ${
              isCompleted
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
            }`}
          >
            {isCompleted ? '✓ Disbursed & DO Issued' : 'Ready for Payout'}
          </span>
        </div>
      </div>

      {/* Main Disbursement Showcase Card */}
      <div className="bg-gradient-to-b from-gray-900 via-gray-900/90 to-black rounded-2xl border border-gray-800 p-6 md:p-8 space-y-7 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Dealership Escrow Settlement & Vehicle Allocation</h3>
              <p className="text-xs text-gray-400">
                Dealer: {disbursementData.beneficiary_dealer}
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase text-gray-400">Disbursed Amount</span>
            <div className="text-xl font-bold text-emerald-400">
              ₹{(disbursementData.disbursed_amount / 100000).toFixed(2)} Lakhs
            </div>
          </div>
        </div>

        {/* Verification Checkpoints */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-gray-800/50 border border-gray-800 space-y-1">
            <span className="text-gray-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Digital Agreement & e-NACH
            </span>
            <div className="font-semibold text-white">100% Executed via Aadhaar</div>
          </div>

          <div className="p-4 rounded-xl bg-gray-800/50 border border-gray-800 space-y-1">
            <span className="text-gray-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Customer Margin Money
            </span>
            <div className="font-semibold text-white">Verified in Dealer Escrow</div>
          </div>

          <div className="p-4 rounded-xl bg-gray-800/50 border border-gray-800 space-y-1">
            <span className="text-gray-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Vehicle Chassis Allotted
            </span>
            <div className="font-semibold text-white font-mono">{disbursementData.vin_chassis_allotted}</div>
          </div>
        </div>

        {/* Active Loan Account & Official Delivery Order Box */}
        {isCompleted ? (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-teal-950/40 border border-emerald-500/40 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Sparkles className="w-5 h-5" />
                <span>Loan Disbursed & Delivery Order (DO) Issued!</span>
              </div>
              <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-950/80 px-2.5 py-1 rounded border border-cyan-800">
                {disbursementData.delivery_order_number}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-black/40 p-3.5 rounded-xl border border-gray-800">
              <div>
                <span className="text-gray-400">Loan Account No:</span>
                <div className="text-sm font-mono font-bold text-white mt-0.5">
                  {disbursementData.loan_account_reference}
                </div>
              </div>
              <div>
                <span className="text-gray-400">Disbursement Date:</span>
                <div className="text-sm font-medium text-white mt-0.5">
                  {disbursementData.disbursement_date}
                </div>
              </div>
              <div>
                <span className="text-gray-400">Vehicle Release:</span>
                <div className="text-sm font-medium text-emerald-400 mt-0.5">
                  Authorized for Registration & Handover
                </div>
              </div>
            </div>

            <p className="text-[11px] text-gray-300 leading-relaxed">
              Official Delivery Order has been digitally dispatched to the authorized dealership. The vehicle is cleared for immediate delivery to the customer.
            </p>
          </div>
        ) : (
          <div className="text-center py-6 bg-black/40 rounded-2xl border border-gray-800 space-y-4">
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              Ready to release loan funds into dealer escrow and generate the official Delivery Order (DO).
            </p>
            <button
              type="button"
              disabled={executing}
              onClick={handleDisburse}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
              <span>{executing ? 'Authorizing Payout & DO...' : 'Authorize Disbursement & Issue Delivery Order'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Navigations */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
        <button
          type="button"
          onClick={() => setCurrentStep(9)}
          className="flex items-center gap-1.5 px-4 py-2.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Down Payment
        </button>
        <button
          type="button"
          disabled={!isCompleted}
          onClick={() => setCurrentStep(11)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>Open Loan Servicing LMS Portal</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
