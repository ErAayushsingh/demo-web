import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { ShieldCheck, TrendingUp, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function Step6CreditAssessment() {
  const { creditData, runCreditAssessment, setCurrentStep } = useFinance();
  const [loading, setLoading] = useState(false);

  const handleRunAssessment = async () => {
    setLoading(true);
    await runCreditAssessment();
    setLoading(false);
  };

  const isApproved = creditData.credit_status === 'APPROVED';

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Step 6 of 11 • Credit Assessment
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">Instant Bureau & Credit Assessment</h1>
          <p className="text-sm text-gray-400 mt-1">
            Automated credit bureau score query and instant loan limit evaluation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-3.5 py-1.5 rounded-full font-semibold border ${
              isApproved
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
            }`}
          >
            {isApproved ? '✓ Credit Approved' : 'Review In Progress'}
          </span>
        </div>
      </div>

      {/* Credit Bureau Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Score Gauge Card */}
        <div className="bg-gray-900/70 p-6 rounded-2xl border border-gray-800 flex flex-col items-center justify-center text-center space-y-2">
          <span className="text-xs uppercase text-gray-400 font-semibold">Credit Bureau Score</span>
          <div className="text-5xl font-black text-emerald-400 tracking-tight">
            {creditData.cibil_score}
          </div>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium">
            Excellent • Super Prime
          </span>
          <p className="text-[11px] text-gray-500 pt-1">TransUnion CIBIL India Verified</p>
        </div>

        {/* Debt-To-Income Card */}
        <div className="bg-gray-900/70 p-6 rounded-2xl border border-gray-800 space-y-4">
          <span className="text-xs uppercase text-gray-400 font-semibold flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Debt-Burden Ratio (FOIR)
          </span>
          <div className="text-3xl font-bold text-white">28.4%</div>
          <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
            <div className="bg-emerald-400 h-full rounded-full" style={{ width: '28.4%' }} />
          </div>
          <p className="text-[11px] text-gray-400">
            Comfortable debt capacity with strong income surplus.
          </p>
        </div>

        {/* Underwriting Assessment */}
        <div className="bg-gray-900/70 p-6 rounded-2xl border border-gray-800 space-y-3">
          <span className="text-xs uppercase text-gray-400 font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Pre-Approved Loan Limit
          </span>
          <div className="text-3xl font-bold text-emerald-400">
            ₹{(creditData.max_eligible_limit / 100000).toFixed(2)} Lakhs
          </div>
          <ul className="text-xs text-gray-300 space-y-1 pt-1">
            <li>• Zero defaults or write-off history</li>
            <li>• 100% on-time repayment history</li>
            <li>• Strong corporate employment stability</li>
          </ul>
        </div>
      </div>

      {/* Decision Summary */}
      <div className="bg-gray-900/70 p-6 rounded-2xl border border-gray-800 space-y-4">
        <h3 className="text-sm font-bold text-white">Credit Evaluation Result</h3>
        <p className="text-xs text-gray-300 bg-black/40 p-3.5 rounded-xl border border-gray-800 leading-relaxed">
          {creditData.underwriter_notes}
        </p>

        <div className="flex items-center justify-end pt-2">
          {!isApproved && (
            <button
              type="button"
              disabled={loading}
              onClick={handleRunAssessment}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow-md transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? 'Evaluating...' : 'Confirm Credit Approval'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigations */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
        <button
          type="button"
          onClick={() => setCurrentStep(5)}
          className="flex items-center gap-1.5 px-4 py-2.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to KYC
        </button>
        <button
          type="button"
          disabled={!isApproved}
          onClick={() => setCurrentStep(7)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>View Formal Sanction Letter</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
