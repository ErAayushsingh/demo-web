import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { FileSignature, ShieldCheck, CheckCircle2, ArrowRight, ArrowLeft, Key, Lock, Landmark, Check } from 'lucide-react';

export default function Step8AgreementESign() {
  const { agreementData, mandateData, setMandateData, completeESign, setCurrentStep, applicationData, leadData, selectedVehicle, sanctionData } = useFinance();
  const [mandateRegistered, setMandateRegistered] = useState(true);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [signing, setSigning] = useState(false);

  const handleSendOtp = () => {
    setOtpSent(true);
    setOtp('584912');
  };

  const handleSignAgreement = async (e) => {
    e.preventDefault();
    setSigning(true);
    await completeESign();
    setSigning(false);
  };

  const isSigned = agreementData.agreement_status === 'SIGNED';

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Step 8 of 11 • e-NACH Mandate & Loan Contract
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">e-Mandate Setup & Digital Aadhaar eSign</h1>
          <p className="text-sm text-gray-400 mt-1">
            Automated NPCI e-NACH registration for monthly installments and paperless digital contract execution.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-3.5 py-1.5 rounded-full font-semibold border ${
              isSigned
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
            }`}
          >
            {isSigned ? '✓ Agreement & Mandate Executed' : 'Pending Signature'}
          </span>
        </div>
      </div>

      {/* Part 1: e-NACH / Auto-Debit Mandate Card */}
      <div className="bg-gray-900/70 rounded-2xl border border-gray-800 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div className="flex items-center gap-2">
            <Landmark className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">NPCI e-NACH Auto-Debit Mandate Registration</h3>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-800">
            Mandate Ref: {mandateData.mandate_id}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-black/40 p-4 rounded-xl border border-gray-800">
          <div>
            <span className="text-gray-400 block">Bank Name</span>
            <span className="font-semibold text-white">{applicationData.primary_bank_name}</span>
          </div>
          <div>
            <span className="text-gray-400 block">Account Number</span>
            <span className="font-mono text-white">{applicationData.bank_account_number}</span>
          </div>
          <div>
            <span className="text-gray-400 block">Auto-Debit Scheduled Date</span>
            <span className="font-semibold text-emerald-400">5th of every month</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 text-xs">
          <span className="text-gray-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            e-NACH Standing Instruction configured for monthly EMI of ₹{sanctionData.emi_amount.toLocaleString('en-IN')}.
          </span>
          <span className="text-xs font-semibold text-emerald-400">Verified & Active</span>
        </div>
      </div>

      {/* Part 2: Agreement Document Viewer */}
      <div className="bg-gray-900/70 rounded-2xl border border-gray-800 p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div className="flex items-center gap-2">
            <FileSignature className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Digital Master Financing & Hypothecation Agreement</h3>
          </div>
          <span className="text-xs font-mono text-gray-400">Contract Ref: {agreementData.agreement_id}</span>
        </div>

        {/* Scrollable Agreement Terms */}
        <div className="h-44 overflow-y-auto bg-black/50 p-4 rounded-xl border border-gray-800 font-serif text-xs text-gray-300 space-y-3 leading-relaxed">
          <p className="font-bold text-white text-center font-sans tracking-wide">
            MOTOR VEHICLE LOAN HYPOTHECATION & SECURITY CONTRACT
          </p>
          <p>
            This Vehicle Financing Agreement is entered on 25th November 2026 by and between <strong>Test Finance India Private Limited (Lender)</strong> and the Borrower <strong>{leadData.first_name} {leadData.last_name}</strong>.
          </p>
          <p>
            <strong>1. SANCTION & ADVANCE:</strong> The Lender agrees to advance a loan facility of ₹{sanctionData.sanctioned_amount.toLocaleString('en-IN')} for purchasing {selectedVehicle.variant}.
          </p>
          <p>
            <strong>2. VEHICLE HYPOTHECATION:</strong> The vehicle shall remain solely hypothecated to Test Finance until the loan and all attendant charges are discharged in full and No Objection Certificate (NOC) is issued.
          </p>
          <p>
            <strong>3. REPAYMENT & AUTO-DEBIT:</strong> The borrower undertakes to pay 60 consecutive monthly installments (EMIs) of ₹{sanctionData.emi_amount.toLocaleString('en-IN')} each through the registered e-NACH mandate.
          </p>
          <p>
            <strong>4. GOVERNING LAW:</strong> This contract is governed by the laws of India and registered electronic contract provisions under the Information Technology Act, 2000.
          </p>
        </div>

        {/* eSign Section */}
        {isSigned ? (
          <div className="p-5 rounded-xl bg-emerald-950/40 border border-emerald-600/40 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-white">Agreement Digitally Executed</h4>
                <p className="text-xs text-gray-400">
                  Signed by {leadData.first_name} {leadData.last_name} via Aadhaar eSign • Certificate ID: CERT-TF-99128
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-emerald-300 bg-emerald-900/40 px-3 py-1 rounded-full border border-emerald-800">
              LEGAL_VALIDITY_100%
            </span>
          </div>
        ) : (
          <div className="bg-[#0b101d] p-5 rounded-2xl border border-gray-800 space-y-4">
            <h4 className="text-xs uppercase tracking-wider text-gray-300 font-semibold flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-400" />
              Aadhaar Electronic Signature Authentication
            </h4>

            {!otpSent ? (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <p className="text-xs text-gray-400">
                  An OTP will be dispatched to your Aadhaar-linked mobile ({leadData.mobile.slice(0, 5)}*****).
                </p>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-medium text-xs border border-gray-700 transition-all shrink-0"
                >
                  <Key className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Request eSign OTP</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSignAgreement} className="flex flex-col sm:flex-row items-center gap-3">
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-Digit OTP"
                  className="w-full sm:w-48 px-3.5 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-sm text-center font-mono tracking-widest text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  disabled={signing || otp.length !== 6}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow-lg transition-all disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{signing ? 'Signing Contract...' : 'Verify OTP & Execute eSign'}</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Navigations */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
        <button
          type="button"
          onClick={() => setCurrentStep(7)}
          className="flex items-center gap-1.5 px-4 py-2.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Sanction Offer
        </button>
        <button
          type="button"
          disabled={!isSigned}
          onClick={() => setCurrentStep(9)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>Continue to Margin Down Payment</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
