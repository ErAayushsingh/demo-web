import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { CreditCard, CheckCircle2, ShieldCheck, ArrowRight, ArrowLeft, Building2, Smartphone, QrCode } from 'lucide-react';

export default function Step9DownPayment() {
  const { downpaymentData, completeDownPayment, setCurrentStep, selectedVehicle, sanctionData } = useFinance();
  const [paymentMode, setPaymentMode] = useState('NET_BANKING');
  const [processing, setProcessing] = useState(false);

  const isSuccess = downpaymentData.payment_status === 'SUCCESS';

  const handlePay = async () => {
    setProcessing(true);
    await completeDownPayment();
    setProcessing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Step 9 of 11 • Down Payment
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">Down Payment & Margin Money Settlement</h1>
          <p className="text-sm text-gray-400 mt-1">
            Deposit your margin money to confirm vehicle allocation and trigger immediate dealer loan disbursement.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-3.5 py-1.5 rounded-full font-semibold border ${
              isSuccess
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
            }`}
          >
            {isSuccess ? '✓ Payment Received' : 'Payment Due'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Payment Summary */}
        <div className="md:col-span-7 bg-gray-900/70 p-6 md:p-8 rounded-2xl border border-gray-800 space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-gray-800 pb-3">
            <CreditCard className="w-5 h-5 text-emerald-400" />
            Select Payment Method
          </h2>

          {/* Mode Selector */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'NET_BANKING', label: 'Net Banking', icon: Building2 },
              { id: 'UPI', label: 'UPI / QR', icon: QrCode },
              { id: 'RTGS', label: 'RTGS / NEFT', icon: Smartphone }
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMode(m.id)}
                  className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-2 transition-all ${
                    paymentMode === m.id
                      ? 'bg-emerald-500/10 border-emerald-500 text-white'
                      : 'bg-gray-800/60 border-gray-700 text-gray-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 text-emerald-400" />
                  <span className="text-xs font-semibold">{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Mode Details */}
          <div className="bg-[#0b101d] p-4 rounded-xl border border-gray-800 space-y-3">
            <div className="text-xs font-semibold text-gray-300">Supported Banks:</div>
            <div className="flex flex-wrap gap-2 text-xs text-gray-400">
              <span className="px-2.5 py-1 rounded bg-gray-800 border border-gray-700">HDFC Bank</span>
              <span className="px-2.5 py-1 rounded bg-gray-800 border border-gray-700">ICICI Bank</span>
              <span className="px-2.5 py-1 rounded bg-gray-800 border border-gray-700">State Bank of India</span>
              <span className="px-2.5 py-1 rounded bg-gray-800 border border-gray-700">Axis Bank</span>
              <span className="px-2.5 py-1 rounded bg-gray-800 border border-gray-700">Kotak Mahindra</span>
            </div>
            <p className="text-[11px] text-gray-500 pt-1">
              Escrow Account: Test Finance Official Escrow A/c • Zero payment gateway surcharge
            </p>
          </div>

          {isSuccess ? (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-600/40 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <div className="text-xs">
                <span className="font-bold text-white">Payment Received Successfully</span>
                <p className="text-emerald-300 font-mono mt-0.5">Reference: {downpaymentData.transaction_id}</p>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={processing}
              onClick={handlePay}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{processing ? 'Processing Payment...' : `Pay Down Payment of ₹${downpaymentData.amount_due.toLocaleString('en-IN')}`}</span>
            </button>
          )}
        </div>

        {/* Invoice Breakdown */}
        <div className="md:col-span-5 bg-gradient-to-b from-gray-900 to-black p-6 rounded-2xl border border-gray-800 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="text-xs uppercase text-gray-400 font-bold tracking-wider border-b border-gray-800 pb-2">
              Payment Summary
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-gray-400">
                <span>Vehicle Ex-Showroom</span>
                <span className="text-white">₹{selectedVehicle.ex_showroom_price.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Sanctioned Loan</span>
                <span className="text-emerald-400">- ₹{sanctionData.sanctioned_amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Registration & Processing</span>
                <span className="text-white">Included</span>
              </div>
              <div className="border-t border-gray-800 pt-3 flex justify-between font-bold text-sm">
                <span className="text-white">Net Margin Payable</span>
                <span className="text-emerald-400">₹{downpaymentData.amount_due.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-gray-500 bg-gray-800/40 p-3 rounded-xl">
            Upon payment verification, the loan contract will automatically transition to Disbursement & Dealer Allocation.
          </div>
        </div>
      </div>

      {/* Navigations */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
        <button
          type="button"
          onClick={() => setCurrentStep(8)}
          className="flex items-center gap-1.5 px-4 py-2.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Agreement
        </button>
        <button
          type="button"
          disabled={!isSuccess}
          onClick={() => setCurrentStep(10)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>Proceed to Loan Disbursement</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
