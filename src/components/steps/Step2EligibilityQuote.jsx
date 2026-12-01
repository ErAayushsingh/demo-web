import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Calculator, ArrowRight, ArrowLeft, Sparkles, Shield, ChevronDown, CheckCircle2 } from 'lucide-react';

export default function Step2EligibilityQuote() {
  const { selectedVehicle, quoteData, financeProduct, setFinanceProduct, requestEligibility, setCurrentStep } = useFinance();

  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [tenure, setTenure] = useState(quoteData.tenure_months || 60);
  const [includeOnRoad, setIncludeOnRoad] = useState(true);

  const interestRate = financeProduct === 'AGILITY' ? 7.99 : 8.25;

  const exShowroom = selectedVehicle.ex_showroom_price;
  const onRoadAddons = selectedVehicle.rto_charges + selectedVehicle.insurance_charges + selectedVehicle.tcs_charges + selectedVehicle.registration_fastag;
  const totalBasePrice = includeOnRoad ? exShowroom + onRoadAddons : exShowroom;

  const downPaymentAmount = Math.round((totalBasePrice * downPaymentPercent) / 100);
  const totalLoanAmount = totalBasePrice - downPaymentAmount;

  // Agility Balloon Calculation (MBFS style: 35% Guaranteed Future Value at end of 3-5 years)
  const gfvPercent = financeProduct === 'AGILITY' ? 0.35 : 0;
  const gfvAmount = Math.round(totalBasePrice * gfvPercent);
  const amortizedLoan = totalLoanAmount - gfvAmount;

  // Monthly EMI calculation
  const monthlyRate = interestRate / 12 / 100;
  let emi = 0;
  if (financeProduct === 'AGILITY') {
    // Interest on full loan + amortization on non-balloon principal
    const emiAmortized = (amortizedLoan * monthlyRate * Math.pow(1 + monthlyRate, tenure)) / (Math.pow(1 + monthlyRate, tenure) - 1);
    const emiBalloonInterest = gfvAmount * monthlyRate;
    emi = Math.round(emiAmortized + emiBalloonInterest);
  } else {
    emi = Math.round(
      (totalLoanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenure)) / (Math.pow(1 + monthlyRate, tenure) - 1)
    );
  }

  const totalRepayment = (emi * tenure) + gfvAmount;
  const totalInterest = totalRepayment - totalLoanAmount;

  const handleProceed = async () => {
    await requestEligibility({
      vehicle_price: exShowroom,
      on_road_price: totalBasePrice,
      down_payment: downPaymentAmount,
      requested_loan_amount: totalLoanAmount,
      tenure_months: tenure,
      interest_rate: interestRate,
      indicative_emi: emi,
      gfv_balloon_amount: gfvAmount
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Step 2 of 11 • Finance Product & Quote Customization
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">Vehicle Finance Product & EMI Calculator</h1>
          <p className="text-sm text-gray-400 mt-1">
            Choose between Standard Loan or Agility Balloon Finance with Guaranteed Future Value (GFV).
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-gray-400">Selected Vehicle</span>
          <div className="text-lg font-bold text-white">{selectedVehicle.model}</div>
          <div className="text-xs text-emerald-400 font-medium">₹{(exShowroom / 100000).toFixed(2)} Lakhs (Ex-Showroom)</div>
        </div>
      </div>

      {/* Finance Product Selector (Standard vs Agility) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          onClick={() => setFinanceProduct('STANDARD')}
          className={`p-5 rounded-2xl border cursor-pointer transition-all ${
            financeProduct === 'STANDARD'
              ? 'bg-gradient-to-b from-gray-900 to-gray-800/80 border-emerald-500 shadow-xl shadow-emerald-950/40 ring-1 ring-emerald-500'
              : 'bg-gray-900/50 border-gray-800 hover:border-gray-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Standard Term Loan</h3>
            <span className="text-xs font-bold text-emerald-400">8.25% p.a.</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Equal monthly repayments amortizing 100% of the loan. Full ownership upon completion.
          </p>
        </div>

        <div
          onClick={() => setFinanceProduct('AGILITY')}
          className={`p-5 rounded-2xl border cursor-pointer transition-all relative overflow-hidden ${
            financeProduct === 'AGILITY'
              ? 'bg-gradient-to-b from-purple-950/40 to-gray-900 border-purple-500 shadow-xl shadow-purple-950/40 ring-1 ring-purple-500'
              : 'bg-gray-900/50 border-gray-800 hover:border-gray-700'
          }`}
        >
          <span className="absolute top-2 right-2 text-[9px] uppercase px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold border border-purple-500/40">
            Popular Agility
          </span>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Agility Balloon Finance (GFV)</h3>
            <span className="text-xs font-bold text-purple-400">7.99% p.a.</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Up to 35% lower monthly EMIs. Retain, upgrade, or return the vehicle at end of tenure with Guaranteed Future Value.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls Column */}
        <div className="lg:col-span-7 bg-gray-900/70 p-6 md:p-8 rounded-2xl border border-gray-800 space-y-7">
          <h2 className="text-base font-bold text-white flex items-center justify-between border-b border-gray-800 pb-3">
            <span className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-400" />
              Configure Margin Money & Tenure
            </span>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-normal text-gray-300">
              <input
                type="checkbox"
                checked={includeOnRoad}
                onChange={(e) => setIncludeOnRoad(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-500 bg-gray-900 border-gray-700"
              />
              <span>Include On-Road Package</span>
            </label>
          </h2>

          {/* On-Road Breakdown Expandable Card */}
          {includeOnRoad && (
            <div className="p-4 rounded-xl bg-black/40 border border-gray-800 space-y-2 text-xs">
              <div className="text-gray-300 font-semibold flex justify-between">
                <span>On-Road Package Components:</span>
                <span className="text-emerald-400 font-bold">₹{totalBasePrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-400 pt-1 border-t border-gray-800/80">
                <div>• RTO & Road Tax: ₹{selectedVehicle.rto_charges.toLocaleString('en-IN')}</div>
                <div>• Zero-Dep Insurance: ₹{selectedVehicle.insurance_charges.toLocaleString('en-IN')}</div>
                <div>• TCS (1% Govt Tax): ₹{selectedVehicle.tcs_charges.toLocaleString('en-IN')}</div>
                <div>• Registration & Fastag: ₹{selectedVehicle.registration_fastag.toLocaleString('en-IN')}</div>
              </div>
            </div>
          )}

          {/* Down Payment Slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-gray-200">Down Payment (Margin Money)</label>
              <div className="text-right">
                <span className="text-sm font-bold text-emerald-400">
                  ₹{downPaymentAmount.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-gray-400 ml-1.5">({downPaymentPercent}%)</span>
              </div>
            </div>
            <input
              type="range"
              min="10"
              max="60"
              step="5"
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
              className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
            />
            <div className="flex justify-between text-[11px] text-gray-500">
              <span>Min 10% (₹{Math.round(totalBasePrice * 0.1).toLocaleString('en-IN')})</span>
              <span>Max 60% (₹{Math.round(totalBasePrice * 0.6).toLocaleString('en-IN')})</span>
            </div>
          </div>

          {/* Tenure Buttons */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-gray-200">Loan Tenure</label>
              <div className="text-right">
                <span className="text-sm font-bold text-emerald-400">{tenure} Months</span>
                <span className="text-xs text-gray-400 ml-1.5">({(tenure / 12).toFixed(1)} Years)</span>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[24, 36, 48, 60, 84].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTenure(t)}
                  className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                    tenure === t
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-md'
                      : 'bg-gray-800/80 border-gray-700 text-gray-400 hover:border-gray-600 hover:text-white'
                  }`}
                >
                  {t} M
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Calculation Summary Card */}
        <div className="lg:col-span-5 bg-gradient-to-b from-gray-900 to-black p-6 md:p-8 rounded-2xl border border-emerald-500/30 flex flex-col justify-between shadow-2xl relative overflow-hidden">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <span className="text-xs uppercase text-gray-400 font-semibold tracking-wider">Estimated Quotation</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                {financeProduct === 'AGILITY' ? 'AGILITY GFV PLAN' : 'STANDARD LOAN'}
              </span>
            </div>

            {/* Big EMI Highlight */}
            <div className="text-center py-4 bg-gray-800/40 rounded-2xl border border-gray-800">
              <span className="text-xs uppercase tracking-wider text-gray-400">Monthly EMI</span>
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 mt-1">
                ₹{emi.toLocaleString('en-IN')}
                <span className="text-xs text-gray-400 font-normal ml-1">/ month</span>
              </div>
              {financeProduct === 'AGILITY' && (
                <span className="text-[11px] text-purple-400 mt-1 block font-medium">
                  Includes Guaranteed Future Value (GFV) option
                </span>
              )}
            </div>

            {/* Key Figures */}
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-gray-800/80">
                <span className="text-gray-400">Financed Amount</span>
                <span className="font-semibold text-white">₹{totalLoanAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-800/80">
                <span className="text-gray-400">Annual Interest Rate</span>
                <span className="font-semibold text-emerald-400">{interestRate}% p.a. Fixed</span>
              </div>
              {financeProduct === 'AGILITY' && (
                <div className="flex justify-between py-1 border-b border-gray-800/80">
                  <span className="text-gray-400">Guaranteed Future Value (GFV)</span>
                  <span className="font-semibold text-purple-300">₹{gfvAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between py-1 border-b border-gray-800/80">
                <span className="text-gray-400">Total Interest Payable</span>
                <span className="font-semibold text-white">₹{totalInterest.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="space-y-3 pt-6">
            <button
              onClick={handleProceed}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02]"
            >
              <span>Accept Quote & Fill Customer Profile</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="w-full py-2 text-xs text-gray-400 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Vehicle Selection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
