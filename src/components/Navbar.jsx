import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { 
  PhoneCall, 
  MessageSquare,
  FileText,
  Settings
} from 'lucide-react';

export default function Navbar({ onToggleWhatsApp, onOpenWebhookSettings }) {
  const { currentStep, applicationData, whatsappMessages } = useFinance();
  const totalMsgs = whatsappMessages.length;

  return (
    <header className="sticky top-0 z-40 bg-[#090d16]/95 backdrop-blur-md border-b border-gray-800/80 px-4 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 flex items-center justify-center shadow-lg shadow-emerald-500/20 font-extrabold text-black text-xl">
            TF
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-white font-extrabold tracking-wide text-lg">Test Finance</span>
              <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold tracking-wider">
                Vehicle Loans
              </span>
            </div>
            <p className="text-xs text-gray-400 hidden sm:block">
              100% Digital • Instant Sanction • Paperless Process
            </p>
          </div>
        </div>

        {/* Right: Customer Assistance, WhatsApp Updates & Developer Setting Icon */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Toll Free Helpline */}
          <div className="hidden lg:flex items-center gap-2 text-xs text-gray-400 bg-gray-900/80 px-3 py-1.5 rounded-xl border border-gray-800">
            <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
            <span>Toll-Free: <strong className="text-gray-200">1800-200-8899</strong></span>
          </div>

          {/* Customer Application Reference */}
          {currentStep > 1 && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-800/60 border border-gray-700/80 text-xs text-gray-300">
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span>App: <strong className="text-white font-mono">{applicationData.application_number}</strong></span>
            </div>
          )}

          {/* WhatsApp Alerts Drawer Button */}
          <button
            onClick={onToggleWhatsApp}
            className="relative flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/70 text-emerald-300 border border-emerald-700/60 text-xs font-semibold transition-all shadow-sm"
            title="View WhatsApp updates for your loan"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
            <span>Updates</span>
            {totalMsgs > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                {totalMsgs}
              </span>
            )}
          </button>

          {/* Developer / Admin Webhook Setting Icon on the right side of updates */}
          <button
            onClick={onOpenWebhookSettings}
            className="p-2 rounded-xl bg-gray-800/80 hover:bg-purple-950/60 text-gray-300 hover:text-purple-300 border border-gray-700/80 hover:border-purple-600/50 transition-all shadow-sm group"
            title="Developer Settings: Outbound & Inbound Webhooks"
          >
            <Settings className="w-4 h-4 group-hover:rotate-45 transition-transform" />
          </button>
        </div>
      </div>
    </header>
  );
}
