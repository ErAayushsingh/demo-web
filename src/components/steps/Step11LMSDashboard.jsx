import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Calendar, CreditCard, CheckCircle2, Download, ShieldCheck, ArrowLeft, RefreshCw, FileText } from 'lucide-react';

export default function Step11LMSDashboard() {
  const { lmsData, payEMI, closeLoanAndGenerateNOC, setCurrentStep, selectedVehicle, sanctionData } = useFinance();
  const [payingInstallment, setPayingInstallment] = useState(null);
  const [closingLoan, setClosingLoan] = useState(false);

  const handlePay = async (installmentNum) => {
    setPayingInstallment(installmentNum);
    await payEMI(installmentNum);
    setPayingInstallment(null);
  };

  const handleForeclosure = async () => {
    setClosingLoan(true);
    await closeLoanAndGenerateNOC();
    setClosingLoan(false);
  };

  const isNocAvailable = lmsData.noc_status === 'AVAILABLE';

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Step 11 of 11 • Loan Management Portal
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">My Vehicle Loan & EMI Repayment Portal</h1>
          <p className="text-sm text-gray-400 mt-1">
            Track your repayment schedule, make instant online EMI payments, or request a foreclosure & NOC.
          </p>
        </div>
      </div>

      {/* Active Loan Account Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-gray-900/80 border border-gray-800 space-y-1">
          <span className="text-xs uppercase text-gray-400 font-medium">Loan Account Number</span>
          <div className="text-lg font-mono font-bold text-white">{lmsData.loan_account_number}</div>
          <span className="text-[11px] text-emerald-400 font-semibold">● Active & In-Good-Standing</span>
        </div>

        <div className="p-5 rounded-2xl bg-gray-900/80 border border-gray-800 space-y-1">
          <span className="text-xs uppercase text-gray-400 font-medium">Outstanding Principal</span>
          <div className="text-2xl font-bold text-emerald-400">
            ₹{lmsData.outstanding_principal.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-gray-400">Tenure: {lmsData.total_tenure} Months</span>
        </div>

        <div className="p-5 rounded-2xl bg-gray-900/80 border border-gray-800 space-y-1">
          <span className="text-xs uppercase text-gray-400 font-medium">Next Due Date</span>
          <div className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            {lmsData.next_due_date}
          </div>
          <span className="text-[11px] text-gray-400">Auto-debit via NACH / UPI</span>
        </div>

        <div className="p-5 rounded-2xl bg-gray-900/80 border border-gray-800 space-y-1">
          <span className="text-xs uppercase text-gray-400 font-medium">Monthly Installment</span>
          <div className="text-2xl font-bold text-white">
            ₹{lmsData.next_emi_amount.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-gray-400">Fixed Rate: {sanctionData.interest_rate}% p.a.</span>
        </div>
      </div>

      {/* EMI Repayment Schedule Table */}
      <div className="bg-gray-900/70 rounded-2xl border border-gray-800 p-6 md:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-400" />
            Equated Monthly Installment (EMI) Repayment Schedule
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 uppercase tracking-wider">
                <th className="py-3 px-3">Inst #</th>
                <th className="py-3 px-3">Due Date</th>
                <th className="py-3 px-3">EMI Amount</th>
                <th className="py-3 px-3">Principal</th>
                <th className="py-3 px-3">Interest</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60">
              {lmsData.schedule.map((item) => {
                const isPaid = item.status === 'PAID';
                const isDue = item.status === 'DUE';

                return (
                  <tr key={item.installment} className="hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 px-3 font-semibold text-white">#{item.installment}</td>
                    <td className="py-3 px-3 text-gray-300">{item.due_date}</td>
                    <td className="py-3 px-3 font-bold text-white">₹{item.emi.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-gray-400">₹{item.principal.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-gray-400">₹{item.interest.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          isPaid
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : isDue
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-gray-800 text-gray-400 border border-gray-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {isPaid ? (
                        <span className="text-[11px] text-emerald-400 flex items-center justify-end gap-1 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Paid & Cleared
                        </span>
                      ) : isDue ? (
                        <button
                          type="button"
                          disabled={payingInstallment === item.installment}
                          onClick={() => handlePay(item.installment)}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow-sm transition-all"
                        >
                          {payingInstallment === item.installment ? 'Processing...' : 'Pay EMI Now'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-gray-500">Scheduled</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Foreclosure & NOC Clearance */}
      <div className="bg-gradient-to-r from-gray-900 via-[#0e1626] to-gray-900 rounded-2xl border border-gray-800 p-6 md:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-400" />
              Full Foreclosure & No Objection Certificate (NOC)
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Early debt settlement and instant RTO hypothecation removal certificate.
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase text-gray-400">Foreclosure Amount</span>
            <div className="text-xl font-bold text-white">₹{lmsData.foreclosure_quote.toLocaleString('en-IN')}</div>
          </div>
        </div>

        {isNocAvailable ? (
          <div className="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" /> Loan Closed & Fully Settled
              </span>
              <p className="text-xs text-gray-300">
                All installments cleared. Official Form 35 and Digital No Objection Certificate (NOC) are ready.
              </p>
            </div>
            <a
              href="#noc-download"
              onClick={(e) => {
                e.preventDefault();
                alert(`Downloading official NOC for Vehicle ${selectedVehicle.variant}\nLoan Account: ${lmsData.loan_account_number}\nStatus: Hypothecation Removed`);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow-lg transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download Digital NOC</span>
            </a>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="text-xs text-gray-400 max-w-lg">
              Foreclosure quote valid until <strong className="text-white">{lmsData.quote_valid_until}</strong> with zero early redemption charges.
            </div>
            <button
              type="button"
              disabled={closingLoan}
              onClick={handleForeclosure}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg transition-all disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{closingLoan ? 'Closing Account...' : 'Close Loan & Generate NOC'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Navigations */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
        <button
          type="button"
          onClick={() => setCurrentStep(10)}
          className="flex items-center gap-1.5 px-4 py-2.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Disbursement
        </button>
        <button
          type="button"
          onClick={() => setCurrentStep(1)}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white text-xs font-semibold border border-gray-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
          <span>Start New Application</span>
        </button>
      </div>
    </div>
  );
}
