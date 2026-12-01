import React, { useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import confetti from 'canvas-confetti';
import { Award, ArrowRight, ArrowLeft, Download, ShieldCheck, Calendar } from 'lucide-react';

export default function Step7SanctionOffer() {
  const { sanctionData, acceptSanction, setCurrentStep, selectedVehicle, leadData, applicationData } = useFinance();

  useEffect(() => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // ignore
    }
  }, []);

  const handleAccept = async () => {
    await acceptSanction();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Step 7 of 11 • Sanction Letter
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">Official Loan Sanction Letter</h1>
          <p className="text-sm text-gray-400 mt-1">
            Congratulations! Your vehicle finance facility has been approved by Test Finance.
          </p>
        </div>
      </div>

      {/* Official Sanction Certificate Card */}
      <div className="bg-gradient-to-b from-[#101726] to-[#090d16] rounded-2xl border border-emerald-500/40 p-6 md:p-8 space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none">
          <Award className="w-80 h-80 text-white" />
        </div>

        {/* Top Letterhead */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-800 pb-5">
          <div>
            <div className="text-lg font-bold text-white tracking-wide">
              Test Finance India Private Limited
            </div>
            <div className="text-xs text-gray-400">
              Sanction Ref: SANCTION-{applicationData.application_number} • Date: {sanctionData.decision_at}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-800">
            <ShieldCheck className="w-4 h-4" /> Credit Sanction Approved
          </div>
        </div>

        {/* Recipient Overview */}
        <div className="text-xs text-gray-300 leading-relaxed bg-black/40 p-4 rounded-xl border border-gray-800">
          Dear <strong className="text-white">{leadData.first_name} {leadData.last_name}</strong>, we are pleased to issue the in-principle credit approval for financing your <strong className="text-emerald-300">{selectedVehicle.variant}</strong> under the following sanctioned terms:
        </div>

        {/* Sanction Terms Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 space-y-1">
            <span className="text-[11px] uppercase text-gray-400">Sanctioned Amount</span>
            <div className="text-xl font-bold text-emerald-400">
              ₹{(sanctionData.sanctioned_amount / 100000).toFixed(2)} Lakhs
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 space-y-1">
            <span className="text-[11px] uppercase text-gray-400">Interest Rate</span>
            <div className="text-xl font-bold text-white">
              {sanctionData.interest_rate}% <span className="text-xs font-normal text-gray-400">p.a.</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 space-y-1">
            <span className="text-[11px] uppercase text-gray-400">Tenure</span>
            <div className="text-xl font-bold text-white">
              {sanctionData.tenure_months} <span className="text-xs font-normal text-gray-400">Months</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 space-y-1">
            <span className="text-[11px] uppercase text-gray-400">Monthly EMI</span>
            <div className="text-xl font-bold text-emerald-400">
              ₹{sanctionData.emi_amount.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Validity & Fees */}
        <div className="flex flex-col sm:flex-row justify-between text-xs text-gray-400 pt-2 border-t border-gray-800 gap-2">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-gray-500" />
            <span>Offer Validity: <strong className="text-gray-200">{sanctionData.sanction_valid_until}</strong></span>
          </div>
          <div>
            <span>Processing Fee: <strong className="text-gray-200">₹{sanctionData.processing_fee.toLocaleString('en-IN')} + GST</strong></span>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => alert('Downloading official Sanction Letter PDF for ' + leadData.first_name + ' ' + leadData.last_name)}
            className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" /> Download Sanction Letter PDF
          </button>

          <button
            type="button"
            onClick={handleAccept}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02]"
          >
            <span>Accept Offer & Proceed to eSign</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Navigations */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
        <button
          type="button"
          onClick={() => setCurrentStep(6)}
          className="flex items-center gap-1.5 px-4 py-2.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Credit Review
        </button>
      </div>
    </div>
  );
}
