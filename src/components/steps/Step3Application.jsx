import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { FileText, UserPlus, Building, CreditCard, ArrowRight, ArrowLeft, Shield, Home, Landmark, Briefcase } from 'lucide-react';

export default function Step3Application() {
  const { applicationData, setApplicationData, submitApplication, setCurrentStep } = useFinance();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await submitApplication();
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Step 3 of 11 • Detailed Application & Underwriting Profile
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">Customer Identity, Residence & Financial Profile</h1>
          <p className="text-sm text-gray-400 mt-1">
            Provide identity, residential stability, and banking details required for instant automated credit sanction.
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-gray-300 font-mono self-start md:self-auto">
          Application Ref: {applicationData.application_number}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-gray-900/70 p-6 md:p-8 rounded-2xl border border-gray-800 space-y-8">
        {/* Section 1: Applicant Classification & Identity */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-gray-800 pb-2.5 uppercase tracking-wide">
            <FileText className="w-4 h-4 text-emerald-400" />
            1. Applicant Identity & Tax Classification
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Applicant Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Applicant Entity Type</label>
              <select
                value={applicationData.applicant_type}
                onChange={(e) => setApplicationData({ ...applicationData, applicant_type: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="INDIVIDUAL">Individual Borrower</option>
                <option value="CORPORATE_ENTITY">Corporate / Business Entity</option>
              </select>
            </div>

            {/* PAN Number */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-gray-400" /> Permanent Account Number (PAN)
              </label>
              <input
                type="text"
                required
                maxLength={10}
                value={applicationData.pan}
                onChange={(e) => setApplicationData({ ...applicationData, pan: e.target.value.toUpperCase() })}
                placeholder="ABCDE1234F"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white font-mono uppercase focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Date of Birth */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Date of Birth</label>
              <input
                type="date"
                required
                value={applicationData.date_of_birth}
                onChange={(e) => setApplicationData({ ...applicationData, date_of_birth: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Residential Stability */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-gray-800 pb-2.5 uppercase tracking-wide">
            <Home className="w-4 h-4 text-emerald-400" />
            2. Residential Address & Stability
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Residence Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Current Residence Ownership</label>
              <select
                value={applicationData.residence_type}
                onChange={(e) => setApplicationData({ ...applicationData, residence_type: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="OWNED_SELF">Owned by Self / Spouse</option>
                <option value="OWNED_PARENTS">Owned by Parents</option>
                <option value="RENTED">Rented / Leased</option>
                <option value="COMPANY_PROVIDED">Company Provided Accommodation</option>
              </select>
            </div>

            {/* Residence Vintage */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Years at Current Residence</label>
              <select
                value={applicationData.residence_vintage}
                onChange={(e) => setApplicationData({ ...applicationData, residence_vintage: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Less than 1 Year">&lt; 1 Year</option>
                <option value="1 to 3 Years">1 to 3 Years</option>
                <option value="3 to 5 Years">3 to 5 Years</option>
                <option value="4+ Years">More than 5 Years</option>
              </select>
            </div>

            {/* Current Address Full Line */}
            <div className="space-y-1.5 md:col-span-3">
              <label className="text-xs font-medium text-gray-300">Current Residential Address</label>
              <input
                type="text"
                required
                value={applicationData.current_address}
                onChange={(e) => setApplicationData({ ...applicationData, current_address: e.target.value })}
                placeholder="House / Flat No., Building Name, Street, Area"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Professional & Employment Details */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-gray-800 pb-2.5 uppercase tracking-wide">
            <Briefcase className="w-4 h-4 text-emerald-400" />
            3. Employment & Income Credentials
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Employment Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Employment Category</label>
              <select
                value={applicationData.employment_type}
                onChange={(e) => setApplicationData({ ...applicationData, employment_type: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="SALARIED">Salaried (Corporate / MNC)</option>
                <option value="SELF_EMPLOYED_PROFESSIONAL">Self-Employed Professional (Doctor/CA/Lawyer)</option>
                <option value="BUSINESS_OWNER">Business Owner / Director</option>
              </select>
            </div>

            {/* Employer Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-gray-400" /> Company / Organization Name
              </label>
              <input
                type="text"
                required
                value={applicationData.employer_name}
                onChange={(e) => setApplicationData({ ...applicationData, employer_name: e.target.value })}
                placeholder="e.g. Acme Technologies Ltd"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Designation */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Current Designation</label>
              <input
                type="text"
                required
                value={applicationData.designation}
                onChange={(e) => setApplicationData({ ...applicationData, designation: e.target.value })}
                placeholder="e.g. Senior Manager / Director"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Official Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Official Work Email</label>
              <input
                type="email"
                required
                value={applicationData.work_email}
                onChange={(e) => setApplicationData({ ...applicationData, work_email: e.target.value })}
                placeholder="name@company.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Monthly Net Take-Home Salary */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Monthly Net Income Band</label>
              <select
                value={applicationData.monthly_income_band}
                onChange={(e) => setApplicationData({ ...applicationData, monthly_income_band: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="₹1,50,000 - ₹2,50,000">₹1,50,000 - ₹2,50,000</option>
                <option value="₹2,50,000 - ₹5,00,000">₹2,50,000 - ₹5,00,000</option>
                <option value="₹5,00,000 - ₹10,00,000">₹5,00,000 - ₹10,00,000</option>
                <option value="Above ₹10,00,000">Above ₹10,00,000</option>
              </select>
            </div>

            {/* Existing Obligations */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Existing Monthly Loan EMIs</label>
              <input
                type="number"
                value={applicationData.existing_loan_emis}
                onChange={(e) => setApplicationData({ ...applicationData, existing_loan_emis: Number(e.target.value) })}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Primary Bank Account (for e-NACH Auto-Debit Setup) */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-gray-800 pb-2.5 uppercase tracking-wide">
            <Landmark className="w-4 h-4 text-emerald-400" />
            4. Primary Bank Account (For EMI Servicing & e-Mandate)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Bank Name</label>
              <input
                type="text"
                required
                value={applicationData.primary_bank_name}
                onChange={(e) => setApplicationData({ ...applicationData, primary_bank_name: e.target.value })}
                placeholder="e.g. HDFC Bank / ICICI Bank"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Bank Account Number</label>
              <input
                type="text"
                required
                value={applicationData.bank_account_number}
                onChange={(e) => setApplicationData({ ...applicationData, bank_account_number: e.target.value })}
                placeholder="Enter 12-16 digit account number"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">IFSC Code</label>
              <input
                type="text"
                required
                maxLength={11}
                value={applicationData.bank_ifsc}
                onChange={(e) => setApplicationData({ ...applicationData, bank_ifsc: e.target.value.toUpperCase() })}
                placeholder="e.g. HDFC0000123"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-xs font-mono uppercase text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Co-Applicant Option */}
        <div className="bg-[#0b101d] p-5 rounded-2xl border border-gray-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                id="coApplicantToggle"
                type="checkbox"
                checked={applicationData.has_co_applicant}
                onChange={(e) => setApplicationData({ ...applicationData, has_co_applicant: e.target.checked })}
                className="w-4 h-4 rounded text-emerald-500 bg-gray-900 border-gray-700 focus:ring-emerald-500"
              />
              <label htmlFor="coApplicantToggle" className="text-xs font-semibold text-white cursor-pointer flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-emerald-400" />
                Add Co-Applicant (Spouse / Business Partner)
              </label>
            </div>
            <span className="text-[11px] text-gray-400">Optional</span>
          </div>

          {applicationData.has_co_applicant && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-gray-800">
              <div className="space-y-1">
                <label className="text-xs text-gray-400">Co-Applicant Name</label>
                <input
                  type="text"
                  value={applicationData.co_applicant.full_name}
                  onChange={(e) =>
                    setApplicationData({
                      ...applicationData,
                      co_applicant: { ...applicationData.co_applicant, full_name: e.target.value }
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-gray-800 border border-gray-700 text-xs text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400">Relationship</label>
                <select
                  value={applicationData.co_applicant.relationship}
                  onChange={(e) =>
                    setApplicationData({
                      ...applicationData,
                      co_applicant: { ...applicationData.co_applicant, relationship: e.target.value }
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-gray-800 border border-gray-700 text-xs text-white"
                >
                  <option value="SPOUSE">Spouse</option>
                  <option value="PARENT">Parent</option>
                  <option value="SIBLING">Sibling</option>
                  <option value="BUSINESS_PARTNER">Business Partner</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400">Co-Applicant PAN</label>
                <input
                  type="text"
                  maxLength={10}
                  value={applicationData.co_applicant.pan}
                  onChange={(e) =>
                    setApplicationData({
                      ...applicationData,
                      co_applicant: { ...applicationData.co_applicant, pan: e.target.value.toUpperCase() }
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-gray-800 border border-gray-700 text-xs text-white font-mono uppercase"
                />
              </div>
            </div>
          )}
        </div>

        {/* Security Notice */}
        <div className="flex items-center gap-3 text-xs text-gray-400 bg-gray-800/40 p-3.5 rounded-xl border border-gray-800">
          <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>
            Underwriting credentials are encrypted with 256-bit bank-grade encryption. Test Finance strictly adheres to Fair Lending practices.
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-800">
          <button
            type="button"
            onClick={() => setCurrentStep(2)}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Quote
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            <span>{loading ? 'Submitting Application...' : 'Continue to Document Verification'}</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </form>
    </div>
  );
}
