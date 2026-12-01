import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { VEHICLE_MODELS, DEALERS } from '../../data/constants';
import { 
  Car, 
  Building2, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle, 
  ArrowRight, 
  Calendar, 
  Clock, 
  Languages, 
  ShieldCheck, 
  Sparkles 
} from 'lucide-react';

export default function Step1VehicleLead() {
  const { selectedVehicle, setSelectedVehicle, leadData, setLeadData, submitLead } = useFinance();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await submitLead();
    setLoading(false);
  };

  const handleAutoFill = () => {
    setLeadData({
      ...leadData,
      customer_name: 'Rajesh Verma',
      first_name: 'Rajesh',
      last_name: 'Verma',
      mobile: '9876543210',
      email: 'rajesh.verma@example.com',
      preferred_language: 'English',
      preferred_contact_time: 'Morning (10 AM - 1 PM)',
      dealer_code: 'DLR-001',
      city: 'Delhi',
      pincode: '110021',
      finance_required: true,
      communication_consent: true,
      consent_channels: ['WHATSAPP', 'SMS'],
      consent_purpose: 'Vehicle Finance Underwriting & Servicing',
      book_test_drive: true,
      test_drive_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      test_drive_location: 'Dealership'
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-black p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Step 1 of 11 • Test Vehicle Selection & Contact
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">Select Test Car & Enter Customer Details</h1>
          <p className="text-sm text-gray-400 mt-1">
            Choose your preferred test vehicle model and enter customer details to get instant customized loan options.
          </p>
        </div>
      </div>

      {/* Vehicle Model Selector Cards with Test Car Images */}
      <div className="space-y-3">
        <label className="text-sm font-semibold text-gray-200 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Car className="w-4 h-4 text-emerald-400" />
            Select Test Vehicle Model (Test Images)
          </span>
          <span className="text-xs text-gray-400">Click to preview loan options</span>
        </label>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {VEHICLE_MODELS.map((car) => {
            const isSelected = selectedVehicle.id === car.id;
            return (
              <div
                key={car.id}
                onClick={() => setSelectedVehicle(car)}
                className={`group cursor-pointer rounded-2xl overflow-hidden border transition-all duration-200 flex flex-col ${
                  isSelected
                    ? 'bg-gradient-to-b from-gray-800 to-gray-900 border-emerald-500 shadow-xl shadow-emerald-950/60 ring-2 ring-emerald-500/50'
                    : 'bg-gray-900/60 border-gray-800 hover:border-gray-700 hover:bg-gray-800/50'
                }`}
              >
                {/* Test Car SVG Graphic */}
                <div className="h-36 overflow-hidden relative bg-black/80 flex items-center justify-center p-2">
                  <img
                    src={car.image}
                    alt={car.variant}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2 right-2 text-[9px] px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md text-emerald-300 font-mono font-semibold border border-emerald-500/30">
                    {car.vehicle_class}
                  </span>
                </div>

                <div className="p-3.5 flex flex-col justify-between flex-1">
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-1">
                      {car.model}
                    </h3>
                    <p className="text-[11px] text-gray-400 mt-0.5">{car.fuel_type}</p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-gray-800 flex items-baseline justify-between">
                    <span className="text-[10px] uppercase text-gray-400 font-medium">Ex-Showroom</span>
                    <span className="text-xs font-bold text-emerald-400">
                      ₹{(car.ex_showroom_price / 100000).toFixed(2)} L
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lead Form */}
      <form onSubmit={handleSubmit} className="bg-gray-900/70 p-6 md:p-8 rounded-2xl border border-gray-800 space-y-6">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-400" />
            Customer Information
          </h2>
          <button
            type="button"
            onClick={handleAutoFill}
            className="flex items-center gap-1.5 text-[11px] text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 hover:border-emerald-500/60 bg-emerald-950/30 px-3 py-1.5 rounded-lg transition-colors font-medium"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Auto-fill Sample Data
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Customer Name */}
          <div className="space-y-1.5 lg:col-span-2">
            <label className="text-xs font-medium text-gray-300">Customer Name (Full Name)</label>
            <input
              type="text"
              required
              placeholder="e.g. Rajesh Verma"
              value={leadData.customer_name || ''}
              onChange={(e) => {
                const val = e.target.value;
                const parts = val.trim().split(' ');
                setLeadData({
                  ...leadData,
                  customer_name: val,
                  first_name: parts[0] || '',
                  last_name: parts.slice(1).join(' ') || ''
                });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Mobile Phone */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-gray-400" /> Mobile Number (for Updates)
            </label>
            <input
              type="tel"
              required
              placeholder="e.g. 9876543210"
              value={leadData.mobile}
              onChange={(e) => setLeadData({ ...leadData, mobile: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gray-400" /> Email Address
            </label>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={leadData.email}
              onChange={(e) => setLeadData({ ...leadData, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Preferred Language */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300 flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-gray-400" /> Preferred Language
            </label>
            <select
              value={leadData.preferred_language || 'English'}
              onChange={(e) => setLeadData({ ...leadData, preferred_language: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi (हिंदी)</option>
              <option value="Punjabi">Punjabi (ਪੰਜਾਬੀ)</option>
              <option value="Marathi">Marathi (मराठी)</option>
              <option value="Gujarati">Gujarati (ગુજરાતી)</option>
              <option value="Tamil">Tamil (தமிழ்)</option>
              <option value="Telugu">Telugu (తెలుగు)</option>
              <option value="Bengali">Bengali (বাংলা)</option>
            </select>
          </div>

          {/* Preferred Contact Time */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gray-400" /> Preferred Contact Time
            </label>
            <select
              value={leadData.preferred_contact_time || 'Morning (10 AM - 1 PM)'}
              onChange={(e) => setLeadData({ ...leadData, preferred_contact_time: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
            >
              <option value="Immediate / Morning 10 AM - 1 PM">Immediate / Morning (10 AM - 1 PM)</option>
              <option value="Afternoon (1 PM - 5 PM)">Afternoon (1 PM - 5 PM)</option>
              <option value="Evening (5 PM - 8 PM)">Evening (5 PM - 8 PM)</option>
              <option value="Anytime">Anytime during Business Hours</option>
            </select>
          </div>

          {/* Dealership */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-gray-400" /> Authorized Dealership
            </label>
            <select
              value={leadData.dealer_code}
              onChange={(e) => setLeadData({ ...leadData, dealer_code: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
            >
              {DEALERS.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.name} ({d.city})
                </option>
              ))}
            </select>
          </div>

          {/* City & Pincode */}
          <div className="space-y-1.5 lg:col-span-2">
            <label className="text-xs font-medium text-gray-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-gray-400" /> City & Delivery Pincode
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={leadData.city}
                onChange={(e) => setLeadData({ ...leadData, city: e.target.value })}
                placeholder="Enter city"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                required
                value={leadData.pincode}
                onChange={(e) => setLeadData({ ...leadData, pincode: e.target.value })}
                placeholder="6-digit pincode"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Optional Test Drive Booking Section */}
        <div className="bg-[#0b101d] p-4 rounded-xl border border-gray-800 space-y-3">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2.5 cursor-pointer text-sm font-semibold text-white">
              <input
                type="checkbox"
                checked={leadData.book_test_drive || false}
                onChange={(e) => setLeadData({ ...leadData, book_test_drive: e.target.checked })}
                className="w-4 h-4 rounded text-emerald-500 bg-gray-900 border-gray-700 focus:ring-emerald-500"
              />
              <span className="flex items-center gap-2">
                <Car className="w-4 h-4 text-emerald-400" />
                Schedule an Executive Test Drive (Optional)
              </span>
            </label>
            <span className="text-[11px] text-emerald-400 font-medium">Complimentary</span>
          </div>

          {leadData.book_test_drive && (
            <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-800/80">
              <div className="space-y-1.5">
                <label className="text-xs text-gray-300 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" /> Preferred Date
                </label>
                <input
                  type="date"
                  value={leadData.test_drive_date || ''}
                  onChange={(e) => setLeadData({ ...leadData, test_drive_date: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-800/80 border border-gray-700 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-gray-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" /> Test Drive Location
                </label>
                <select
                  value={leadData.test_drive_location || 'Dealership'}
                  onChange={(e) => setLeadData({ ...leadData, test_drive_location: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-800/80 border border-gray-700 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="Dealership">At Dealership Showroom</option>
                  <option value="Home / Office">Home / Office Doorstep</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Consent Section (customer-consent-management) */}
        <div className="bg-[#0b101d] p-4 rounded-xl border border-gray-800 space-y-3">
          <div className="flex items-start gap-3">
            <input
              id="consent"
              type="checkbox"
              required
              checked={leadData.communication_consent}
              onChange={(e) => setLeadData({ ...leadData, communication_consent: e.target.checked })}
              className="mt-1 w-4 h-4 rounded text-emerald-500 bg-gray-900 border-gray-700 focus:ring-emerald-500"
            />
            <label htmlFor="consent" className="text-xs text-gray-300 leading-relaxed cursor-pointer">
              <strong className="text-white">Customer Authorization & Consent:</strong> I agree to receive transactional notifications, loan sanction terms, KYC links, and repayment updates via WhatsApp & SMS from Test Finance.
            </label>
          </div>
          <div className="flex items-center gap-3 pl-7 text-[11px] text-gray-400">
            <span className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              WhatsApp & SMS Opt-in
            </span>
            <span>•</span>
            <span>256-Bit SSL Encrypted</span>
            <span>•</span>
            <span>100% Digital Process</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-800">
          <div className="text-xs text-gray-400 flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Fast, paperless & digital processing</span>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            <span>{loading ? 'Processing...' : 'Configure Loan Quote & Product'}</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </form>
    </div>
  );
}
