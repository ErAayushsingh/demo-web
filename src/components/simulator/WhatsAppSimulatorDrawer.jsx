import React, { useState, useRef, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { JOURNEY_STEPS, VEHICLE_MODELS } from '../../data/constants';
import { 
  X, 
  Send, 
  CheckCheck, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  Car, 
  FileText, 
  Video, 
  Activity, 
  CreditCard, 
  CheckCircle2, 
  Loader2 
} from 'lucide-react';

export default function WhatsAppSimulatorDrawer({ isOpen, onClose }) {
  const { 
    currentStep, 
    setCurrentStep, 
    selectedVehicle, 
    setSelectedVehicle,
    leadData, 
    setLeadData,
    quoteData, 
    applicationData, 
    documents, 
    kycData, 
    creditData, 
    sanctionData, 
    downpaymentData, 
    disbursementData, 
    lmsData, 
    whatsappMessages, 
    setWhatsappMessages, 
    submitLead, 
    requestEligibility, 
    submitApplication, 
    updateDocumentStatus, 
    completeKYC, 
    runCreditAssessment, 
    acceptSanction, 
    completeESign, 
    completeDownPayment, 
    executeDisbursement, 
    payEMI, 
    closeLoanAndGenerateNOC 
  } = useFinance();

  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto scroll to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [whatsappMessages, isTyping, isOpen]);

  if (!isOpen) return null;

  const addBotMessage = (text, actionCta = null, actionStep = null, options = null) => {
    const botMsg = {
      id: `bot_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sender: 'Test Finance',
      template_name: null,
      text: text,
      status: 'DELIVERED',
      isCustomer: false,
      actionCta,
      actionStep,
      options
    };
    setWhatsappMessages((prev) => [botMsg, ...prev]);
  };

  const addCustomerMessage = (text) => {
    const custName = (leadData.customer_name || 'Customer').trim();
    const custMsg = {
      id: `cust_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sender: custName,
      template_name: null,
      text: text,
      status: 'SENT',
      isCustomer: true
    };
    setWhatsappMessages((prev) => [custMsg, ...prev]);
  };

  // Handle vehicle selection from quick chips
  const handleSelectVehicleOption = (vehicle) => {
    if (setSelectedVehicle) {
      setSelectedVehicle(vehicle);
    }
    addCustomerMessage(`Selected ${vehicle.model} (${vehicle.variant})`);
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      addBotMessage(
        `Great choice! 🚗 ${vehicle.variant}\n• Ex-Showroom Price: ₹${(vehicle.ex_showroom_price / 100000).toFixed(2)} Lakh\n• Estimated EMI: ₹${Math.round((vehicle.ex_showroom_price * 0.8 * 0.0825) / 12 + (vehicle.ex_showroom_price * 0.8) / 60).toLocaleString('en-IN')}/month\n\nTap below to submit your enquiry and lock in your loan quotation.`,
        `Submit Lead for ${vehicle.model}`,
        1
      );
    }, 400);
  };

  // Execute Step Directly through Chatbot
  const handleChatbotAction = async (targetStep) => {
    setIsProcessing(true);
    setIsTyping(true);

    try {
      if (targetStep === 1) {
        await submitLead();
        setIsTyping(false);
        addBotMessage(
          `🚗 Enquiry recorded for ${selectedVehicle.variant}!\n\nYour lead is created and indicative quotation is calculated. Tap below to confirm your loan quote.`,
          'Confirm Loan Quote & Terms',
          2
        );
      } else if (targetStep === 2) {
        await requestEligibility();
        setIsTyping(false);
        addBotMessage(
          `📊 Loan Quotation Approved!\n• Loan Amount: ₹${(quoteData.requested_loan_amount).toLocaleString('en-IN')}\n• Tenure: ${quoteData.tenure_months} Months\n• Monthly EMI: ₹${(quoteData.indicative_emi).toLocaleString('en-IN')}\n\nTap below to submit your applicant profile.`,
          'Submit Full Application',
          3
        );
      } else if (targetStep === 3) {
        await submitApplication();
        setIsTyping(false);
        addBotMessage(
          `📝 Application ${applicationData.application_number} submitted to underwriting!\n\nNext, please verify your KYC documents (PAN, Aadhaar XML, Salary Slip).`,
          'Verify KYC Documents',
          4
        );
      } else if (targetStep === 4) {
        // Mark all documents as verified
        documents.forEach((d) => updateDocumentStatus(d.id, 'VERIFIED'));
        setIsTyping(false);
        addBotMessage(
          `📄 All 3 Documents Verified!\n1. PAN Card: Verified\n2. Aadhaar XML: Verified\n3. 6-Month Bank Statement: Verified\n\nYour Video KYC session is ready to begin.`,
          'Start Video KYC Session',
          5
        );
      } else if (targetStep === 5) {
        await completeKYC();
        setIsTyping(false);
        addBotMessage(
          `📹 Video KYC Verified Successfully!\n• Biometric Match: 99.4%\n• Geo-tagging: Confirmed\n\nProceeding to automated credit bureau underwriting.`,
          'Run Credit Assessment',
          6
        );
      } else if (targetStep === 6) {
        await runCreditAssessment();
        setIsTyping(false);
        addBotMessage(
          `⚡ Credit Assessment Approved!\n• Bureau CIBIL Score: 792 (Tier 1 Prime)\n• Decision: APPROVED\n\nYour official Sanction Offer of ₹60,00,000 is ready for acceptance.`,
          'Accept Sanction Offer',
          7
        );
      } else if (targetStep === 7) {
        await acceptSanction();
        setIsTyping(false);
        addBotMessage(
          `✍️ Sanction Offer Accepted!\nSanction Ref: ${sanctionData.sanction_letter_reference}\n\nYour loan agreement has been drafted for Aadhaar OTP e-signature.`,
          'Complete Aadhaar eSign',
          8
        );
      } else if (targetStep === 8) {
        await completeESign();
        setIsTyping(false);
        addBotMessage(
          `🔐 Loan Agreement eSigned & e-NACH Mandate Registered!\nAgreement Ref: ${applicationData.application_number}\n\nPlease proceed to pay your initial margin down payment.`,
          'Pay Margin Down Payment',
          9
        );
      } else if (targetStep === 9) {
        await completeDownPayment();
        setIsTyping(false);
        addBotMessage(
          `💳 Down Payment of ₹15,90,000 Received!\nPayment Mode: UPI AutoPay / RTGS Settlement\n\nDelivery Order issued to dealership. Ready for disbursement.`,
          'Disburse Loan & Allot VIN',
          10
        );
      } else if (targetStep === 10) {
        await executeDisbursement();
        setIsTyping(false);
        addBotMessage(
          `🎉 Congratulations! Loan Disbursed Successfully!\n• Disbursed Amount: ₹60,00,000\n• Allotted VIN: ${disbursementData.vin_chassis_allotted}\n• Dealer DO: Released\n\nYour loan is now active on the LMS repayment portal.`,
          'View Repayment & Pay EMI',
          11
        );
      } else if (targetStep === 11) {
        await payEMI(1);
        setIsTyping(false);
        addBotMessage(
          `💵 EMI Installment #1 Paid Successfully!\nAmount: ₹${(sanctionData.emi_amount).toLocaleString('en-IN')} via UPI AutoPay.\n\nNext installment due on ${lmsData.schedule[1]?.due_date || '2027-01-05'}.`,
          'Close Loan & Generate NOC',
          'noc'
        );
      } else if (targetStep === 'noc') {
        await closeLoanAndGenerateNOC();
        setIsTyping(false);
        addBotMessage(
          `📜 Loan Account Fully Repaid & Closed!\nYour official No Objection Certificate (NOC) and Hypothecation Removal Certificate are ready for instant download.`
        );
      }
    } catch (e) {
      console.warn('Error during chatbot step execution:', e);
      setIsTyping(false);
      addBotMessage(`Notice: Step updated on portal. Details recorded.`);
    } finally {
      setIsProcessing(false);
      setIsTyping(false);
    }
  };

  // Conversational Intent Matching for freeform user messages
  const handleSend = async (e) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text) return;

    setInputText('');
    addCustomerMessage(text);
    setIsTyping(true);

    const lower = text.toLowerCase();

    setTimeout(async () => {
      // 1. Vehicle Selection intent
      if (
        lower.includes('car') ||
        lower.includes('model') ||
        lower.includes('gaadi') ||
        lower.includes('gadi') ||
        lower.includes('vehicle') ||
        lower.includes('suv') ||
        lower.includes('sedan')
      ) {
        setIsTyping(false);
        addBotMessage(
          `Please select the vehicle model you want to finance:`,
          null,
          null,
          VEHICLE_MODELS.map((v) => ({
            label: `${v.model} (₹${(v.ex_showroom_price / 100000).toFixed(1)}L)`,
            vehicle: v
          }))
        );
        return;
      }

      // 2. Affirmative keywords to advance current step
      if (
        lower === 'yes' ||
        lower === 'proceed' ||
        lower === 'next' ||
        lower === 'apply' ||
        lower === 'continue' ||
        lower === 'submit' ||
        lower === 'kardo' ||
        lower === 'ha' ||
        lower === 'haan' ||
        lower === 'approve' ||
        lower === 'done' ||
        lower === 'ok' ||
        lower === 'sure' ||
        lower === 'aage badho'
      ) {
        setIsTyping(false);
        await handleChatbotAction(currentStep);
        return;
      }

      // 3. Specific domain keywords
      if (lower.includes('quote') || lower.includes('emi') || lower.includes('interest')) {
        setIsTyping(false);
        addBotMessage(
          `Your customized loan quote for ${selectedVehicle.model}:\n• Indicative EMI: ₹${(quoteData.indicative_emi).toLocaleString('en-IN')}/month\n• Tenure: ${quoteData.tenure_months} Months\n• Interest Rate: ${quoteData.interest_rate}%\n• Down Payment: ₹${(quoteData.down_payment).toLocaleString('en-IN')}\n\nWould you like to confirm this quote and proceed?`,
          'Confirm Quote & Terms',
          2
        );
        return;
      }

      if (lower.includes('doc') || lower.includes('document') || lower.includes('pan') || lower.includes('aadhaar')) {
        setIsTyping(false);
        addBotMessage(
          `Required documents for vehicle finance:\n1. PAN Card (Identity)\n2. Aadhaar Card / XML (Address Proof)\n3. 6-Month Bank Statement (Income)\n\nTap below to verify your documents.`,
          'Verify All Documents',
          4
        );
        return;
      }

      if (lower.includes('kyc') || lower.includes('video')) {
        setIsTyping(false);
        addBotMessage(
          `Our Digital Video KYC takes less than 2 minutes via your mobile/webcam.\n\nTap below to complete your video verification session.`,
          'Complete Video KYC',
          5
        );
        return;
      }

      if (lower.includes('sanction') || lower.includes('offer')) {
        setIsTyping(false);
        addBotMessage(
          `Sanction Terms Available:\n• Sanctioned Loan Amount: ₹${(sanctionData.sanctioned_amount).toLocaleString('en-IN')}\n• Rate of Interest: 8.25%\n• Valid for: 15 Days\n\nTap below to accept the offer terms.`,
          'Accept Sanction Offer',
          7
        );
        return;
      }

      if (lower.includes('sign') || lower.includes('agreement') || lower.includes('mandate')) {
        setIsTyping(false);
        addBotMessage(
          `Your Loan Agreement and e-NACH auto-debit mandate are ready for digital e-signing via Aadhaar OTP.\n\nTap below to eSign now.`,
          'eSign Loan Agreement',
          8
        );
        return;
      }

      if (lower.includes('downpayment') || lower.includes('down payment') || lower.includes('margin')) {
        setIsTyping(false);
        addBotMessage(
          `Down Payment Details:\n• Amount Due: ₹${(downpaymentData.amount_due).toLocaleString('en-IN')}\n• Dealer: ${downpaymentData.dealer_name || 'Authorized Dealership'}\n\nTap below to settle via UPI AutoPay or NetBanking.`,
          'Pay Down Payment',
          9
        );
        return;
      }

      if (lower.includes('status') || lower.includes('kahan pahucha') || lower.includes('track')) {
        setIsTyping(false);
        const stepInfo = JOURNEY_STEPS[currentStep - 1] || JOURNEY_STEPS[0];
        addBotMessage(
          `📍 Application Status: Step ${currentStep} of 11 • ${stepInfo.title}\nVehicle: ${selectedVehicle.variant}\nCustomer: ${leadData.customer_name || 'Rajesh Verma'}\n\nTap below to complete this step!`,
          `Proceed with ${stepInfo.title}`,
          currentStep
        );
        return;
      }

      // Default polite assistant reply
      setIsTyping(false);
      const stepInfo = JOURNEY_STEPS[currentStep - 1] || JOURNEY_STEPS[0];
      addBotMessage(
        `Hello ${leadData.customer_name || 'Customer'}! I am your Test Finance Virtual Assistant.\n\nYou can complete your entire vehicle finance journey right here in this chat! You are currently at Step ${currentStep}: ${stepInfo.title}.\n\nTap below to proceed.`,
        `Complete Step ${currentStep}: ${stepInfo.title}`,
        currentStep
      );
    }, 450);
  };

  // Dynamic Button Title and Action for the current step widget
  const getCurrentStepConfig = () => {
    switch (currentStep) {
      case 1:
        return {
          title: `Submit Enquiry for ${selectedVehicle.model}`,
          subtitle: `₹${(selectedVehicle.ex_showroom_price / 100000).toFixed(2)} Lakh • Instant Quote`,
          icon: Car,
          targetStep: 1
        };
      case 2:
        return {
          title: `Confirm Quote (₹${(quoteData.indicative_emi).toLocaleString('en-IN')}/mo)`,
          subtitle: `${quoteData.tenure_months} Months • 8.25% ROI`,
          icon: Sparkles,
          targetStep: 2
        };
      case 3:
        return {
          title: `Submit Loan Application Profile`,
          subtitle: `App: ${applicationData.application_number}`,
          icon: FileText,
          targetStep: 3
        };
      case 4:
        return {
          title: `Confirm & Verify All 3 Documents`,
          subtitle: `PAN Card, Aadhaar XML, Bank Statement`,
          icon: FileText,
          targetStep: 4
        };
      case 5:
        return {
          title: `Complete Online Video KYC Now`,
          subtitle: `Biometric & Geo-location Verification`,
          icon: Video,
          targetStep: 5
        };
      case 6:
        return {
          title: `Run Instant Credit Assessment`,
          subtitle: `CIBIL Score: 792 • Automated Decision`,
          icon: Activity,
          targetStep: 6
        };
      case 7:
        return {
          title: `Accept ₹60L Sanction Offer`,
          subtitle: `EMI: ₹${(sanctionData.emi_amount).toLocaleString('en-IN')}/mo`,
          icon: CheckCircle2,
          targetStep: 7
        };
      case 8:
        return {
          title: `eSign Agreement & Register Mandate`,
          subtitle: `Aadhaar OTP e-Signature`,
          icon: FileText,
          targetStep: 8
        };
      case 9:
        return {
          title: `Pay Margin Down Payment (₹15.9L)`,
          subtitle: `UPI AutoPay / RTGS Settlement`,
          icon: CreditCard,
          targetStep: 9
        };
      case 10:
        return {
          title: `Disburse Loan to Dealership`,
          subtitle: `VIN Allotment & Delivery Order`,
          icon: Car,
          targetStep: 10
        };
      case 11:
        return {
          title: `Pay 1st Monthly EMI (₹1,22,420)`,
          subtitle: `Active LMS Repayment Schedule`,
          icon: CreditCard,
          targetStep: 11
        };
      default:
        return {
          title: `Proceed with Step ${currentStep}`,
          subtitle: `Instant digital processing`,
          icon: ArrowRight,
          targetStep: currentStep
        };
    }
  };

  const stepConfig = getCurrentStepConfig();
  const IconComp = stepConfig.icon;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#0a101d] border-l border-gray-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
      {/* WhatsApp Green Top Header */}
      <div className="bg-[#075e54] text-white p-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-white text-base">
            TF
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-bold text-sm">
              <span>Test Finance</span>
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 text-[#075e54] flex items-center justify-center text-[9px] font-bold">
                ✓
              </span>
            </div>
            <div className="text-[11px] text-emerald-100 flex items-center gap-1.5">
              <span>Official Account • Online</span>
              <span>•</span>
              <span className="font-semibold text-emerald-200">Step {currentStep}/11</span>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded-lg text-emerald-100 hover:text-white hover:bg-black/20 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Security & Interactive Journey Pill */}
      <div className="bg-[#121b22] px-4 py-2 border-b border-gray-800 text-[10px] text-gray-400 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>End-to-end encrypted</span>
        </div>
        <span className="text-emerald-400 font-medium">Complete Journey in Chat</span>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0b141a]/95">
        {whatsappMessages.length === 0 ? (
          <div className="text-center text-xs text-gray-500 py-12">
            No updates yet. Tap below to start your vehicle finance journey!
          </div>
        ) : (
          [...whatsappMessages].reverse().map((msg) => {
            const isCustomer = msg.isCustomer;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl p-3.5 text-xs shadow-md space-y-2 relative ${
                    isCustomer
                      ? 'bg-[#005c4b] text-white rounded-br-none'
                      : 'bg-[#202c33] text-gray-100 rounded-bl-none border border-gray-700/50'
                  }`}
                >
                  {/* Clean message text without developer template keys */}
                  <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>

                  {/* Quick-choice options chips if provided on this message */}
                  {!isCustomer && Array.isArray(msg.options) && msg.options.length > 0 && (
                    <div className="pt-2 flex flex-wrap gap-1.5">
                      {msg.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleSelectVehicleOption(opt.vehicle)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] font-medium transition-all active:scale-95"
                        >
                          🚗 {opt.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Interactive Button if available on this message */}
                  {!isCustomer && msg.actionCta && (
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleChatbotAction(msg.actionStep || currentStep)}
                      className="w-full mt-2 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-black font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 disabled:opacity-50"
                    >
                      <span>{isProcessing ? 'Processing...' : msg.actionCta}</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>
                  )}

                  <div className="flex items-center justify-end gap-1 text-[10px] text-gray-400 pt-0.5">
                    <span>{msg.timestamp}</span>
                    <CheckCheck className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-emerald-400 p-2 bg-[#202c33] rounded-xl w-40 border border-gray-700/50">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Test Finance is typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Sticky Interactive Step Action Widget (Allows 1-Click Journey Completion) */}
      <div className="bg-[#182229] border-t border-gray-700/80 p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-gray-300 font-medium">
            Stage {currentStep}/11: <strong className="text-emerald-400">{JOURNEY_STEPS[currentStep - 1]?.title}</strong>
          </span>
          <span className="text-[10px] text-emerald-400/80 font-mono">1-Click Action</span>
        </div>

        <button
          type="button"
          disabled={isProcessing}
          onClick={() => handleChatbotAction(stepConfig.targetStep)}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-xs shadow-lg shadow-emerald-500/20 flex items-center justify-between transition-all hover:scale-[1.01] active:scale-98 disabled:opacity-50"
        >
          <div className="flex items-center gap-2 text-left">
            <IconComp className="w-4 h-4 shrink-0 stroke-[2.5]" />
            <div>
              <p className="font-extrabold leading-tight">{isProcessing ? 'Processing Step...' : stepConfig.title}</p>
              <p className="text-[10px] opacity-80 font-normal leading-tight">{stepConfig.subtitle}</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>

      {/* Bottom Customer Reply Input */}
      <form onSubmit={handleSend} className="p-3 bg-[#202c33] border-t border-gray-700/70 flex items-center gap-2">
        <input
          type="text"
          placeholder="Type 'yes' or ask anything about your loan..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#2a3942] text-xs text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
        <button
          type="submit"
          disabled={isProcessing || !inputText.trim()}
          className="p-2.5 rounded-xl bg-[#00a884] hover:bg-[#029071] text-white transition-colors disabled:opacity-40"
          title="Send"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}